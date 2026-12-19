---
id: postgresql_change_data_capture
description: Learn how Postgres change data capture works with WAL and logical decoding. Follow a PostgreSQL CDC setup example, monitor replication slots, and compare methods and tools.
title: "Postgres Change Data Capture (CDC): WAL, Setup, and Tools"
date: 2026-07-02
authors: mumu
tags:
  - data_insights
image: /img/blog/data_insights/postgresql_change_data_capture.png
---

Postgres change data capture (CDC) sends committed inserts, updates, and deletes from a PostgreSQL database to downstream systems. A typical log-based pipeline reads the write-ahead log (WAL) through logical decoding, so it does not need to scan entire tables for every update.

For example, when an order changes from `pending` to `paid`, PostgreSQL CDC can deliver that change to another database, warehouse, or message queue without waiting for a nightly batch job.

Native logical replication works when both the source and target are PostgreSQL. Kafka, warehouses, and other destinations need a [CDC connector](./what_are_data_connectors.md) that consumes the change stream.

## How PostgreSQL CDC Works

At a high level, [change data capture](./change_data_capture_cdc.md) has three stages:

- Capture committed row changes from PostgreSQL.
- Represent them as insert, update, and delete events.
- Apply or publish those events to a downstream system.

PostgreSQL records changes in the WAL. Logical decoding turns relevant WAL records into a stream that a replication slot lets a consumer read from a tracked position. Native logical replication sends that stream to another PostgreSQL database; CDC connectors can deliver it to other targets. See the [PostgreSQL logical replication overview](https://www.postgresql.org/docs/current/logical-replication.html) for the native publish-and-subscribe model.

Unlike a scheduled batch job, a log-based CDC consumer can receive changes soon after they commit. Query-based and trigger-based approaches are also possible, but they have different source-load and delete-handling trade-offs.

## Set Up Postgres CDC with Native Logical Replication

This example replicates one `orders` table between two separate PostgreSQL instances. It demonstrates the WAL-based capture path without requiring Kafka or a third-party tool. It does **not** configure a non-PostgreSQL target.

### 1. Prepare the Publisher and Subscriber

Use a source (publisher) and a separate target (subscriber) instance that can connect over the network. On the publisher, run `SHOW wal_level;`. If it is not `logical`, set `wal_level = logical` in PostgreSQL configuration or your managed service's parameter settings, then restart the instance. Check that `max_replication_slots` and `max_wal_senders` have capacity for another subscription. The publisher must allow the subscriber's connection in `pg_hba.conf` or its managed-service equivalent. These requirements follow PostgreSQL's [logical replication quick setup](https://www.postgresql.org/docs/current/logical-replication-quick-setup.html).

Create the same table in the `appdb` database on **both** instances:

```sql
CREATE TABLE public.orders (
  id bigint PRIMARY KEY,
  status text NOT NULL
);
```

The primary key identifies rows for replicated updates and deletes. PostgreSQL does not copy table definitions through logical replication, so the subscriber table must already exist. If a table has no suitable key, review [replica identity](https://www.postgresql.org/docs/current/logical-replication-publication.html#LOGICAL-REPLICATION-PUBLICATION-REPLICA-IDENTITY) before publishing updates or deletes; `REPLICA IDENTITY FULL` can add WAL and apply cost.

### 2. Publish Changes on the Source

Run this on the publisher as a user allowed to create roles and publications. Replace the sample password, and grant `SELECT` on the published table. A role with the `REPLICATION` attribute is highly privileged, so use a dedicated account:

```sql
CREATE ROLE cdc_reader WITH LOGIN REPLICATION PASSWORD 'REPLACE_WITH_SECRET';
GRANT SELECT ON public.orders TO cdc_reader;
CREATE PUBLICATION orders_pub FOR TABLE public.orders;
```

### 3. Subscribe from the Target

Run this as a standalone statement on the subscriber with privileges to create subscriptions; it cannot run inside a transaction block when it creates the source slot. Replace `SOURCE_HOST` and the password with your source connection details:

```sql
CREATE SUBSCRIPTION orders_sub
  CONNECTION 'host=SOURCE_HOST port=5432 dbname=appdb user=cdc_reader password=REPLACE_WITH_SECRET'
  PUBLICATION orders_pub
  WITH (copy_data = true);
```

The subscription creates a logical replication slot named `orders_sub` on the publisher, copies existing rows, and then applies later changes. It is a **PostgreSQL-to-PostgreSQL** workflow; a connector such as Debezium or BladePipe consumes changes for other target systems. See [CREATE SUBSCRIPTION](https://www.postgresql.org/docs/current/sql-createsubscription.html) for privileges and connection options.

### 4. Verify Changes and Check the Slot

On the publisher, test an insert, update, and delete:

```sql
INSERT INTO public.orders (id, status)
VALUES (1001, 'pending'), (1002, 'cancelled');
UPDATE public.orders SET status = 'paid' WHERE id = 1001;
DELETE FROM public.orders WHERE id = 1002;
```

After the subscriber catches up, `SELECT id, status FROM public.orders ORDER BY id;` should return only `1001 | paid` on the target. On the publisher, check whether its logical slot is active and how far its oldest required WAL position is behind the current position:

```sql
SELECT slot_name, active,
       pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) AS wal_distance_bytes
FROM pg_replication_slots
WHERE slot_name = 'orders_sub';
```

If `active` is false or the WAL distance keeps growing, inspect the subscriber connection and apply process before the source runs low on disk. The [replication slot view](https://www.postgresql.org/docs/current/view-pg-replication-slots.html) explains `active` and `restart_lsn`. For a temporary test, `DROP SUBSCRIPTION orders_sub;` on the subscriber normally removes its source slot; remove the publication separately when it is no longer needed.

## Choose a CDC Method for PostgreSQL

There are three common ways to implement PostgreSQL CDC: **query-based CDC**, **trigger-based CDC**, and **log-based CDC**.

### Query-Based CDC

Query-based CDC usually relies on a timestamp column, such as `updated_at` or `modified_at`. A sync job periodically queries the source table and fetches rows that changed after the last run. 

For example:

```sql
SELECT * FROM orders
WHERE updated_at > '2026-07-01 10:00:00';
```

**Pros**:

- Easy to understand and implement
- Does not require complex PostgreSQL configuration
- Works for small tables and simple reporting workloads
- Can be enough when near real-time sync is not required

**Cons**:

- Batch-based, not truly real time
- May miss deletes unless soft deletes are used
- Depends on reliable timestamp columns
- Can add query load to the source database
- Becomes less efficient as tables grow

Query-based CDC can be a good starting point, but it is rarely the best option for production-grade real-time replication.

### Trigger-Based CDC

Trigger-based CDC uses database triggers to record changes when they happen. When a row is inserted, updated, or deleted, a trigger can write the change into an audit table or changelog table.

A downstream process then reads from that changelog and applies the changes to the target system.

**Pros**:

- Can capture inserts, updates, and deletes
- Provides a clear changelog inside the database
- Useful for audit scenarios or controlled workloads

**Cons**:

- Adds overhead to the source database write path
- Requires triggers to be created and maintained
- Can become hard to manage across many tables
- Schema changes may require trigger updates
- May affect production write performance

Trigger-based CDC gives more change visibility than query-based CDC, but the maintenance cost can grow quickly in large systems.

### Log-Based CDC
Log-based CDC reads changes from the database transaction log. In PostgreSQL, this usually means reading from the Write-Ahead Log, or WAL.

PostgreSQL writes changes to the WAL before applying them to data files. With logical decoding, these WAL changes can be decoded into row-level change events and consumed through replication slots.

**Pros**:

- Captures inserts, updates, and deletes reliably
- Does not require custom triggers on source tables
- Avoids repeated scans on large tables
- Better suited for low-latency replication
- Works well for high-volume production pipelines

**Cons**:

- Requires logical replication or logical decoding setup
- Needs replication slot and WAL retention monitoring
- Can cause WAL buildup if the consumer falls behind
- Requires careful handling of schema changes
- Usually needs a dedicated CDC tool or platform

Log-based CDC is usually preferred for production use. It is less intrusive than triggers, more reliable than timestamp polling, and better suited for low-latency replication.

[![Try BladePipe for real-time PostgreSQL replication](../assets/blog/data_insights/postgresql_change_data_capture/bladepipe_pg_cta.png)](https://www.bladepipe.com/register/)

### PostgreSQL CDC Methods Compared

| Dimension            | Query-Based CDC          | Trigger-Based CDC           | Log-Based CDC          |
| ---------------------- | --------------- | ------------------- | ---------------- |
| Latency                | Medium to high       | Low to medium        | Low                |
| Source impact          | Read load from polling queries     | Write overhead from triggers   | Lower table-level impact  |
| Delete capture         | Difficult          | Supported                | Supported                   |
| Setup complexity       | Low             | Medium           | Medium to high                   |
| Scalability            | Limited                | Medium                   | High           |
| Schema change handling | Manual          | Trigger maintenance needed         | Tool-dependent          |
| Best for               | Simple reporting or low-frequency sync | Audit logs or controlled workloads | Real-time production replication |

## Production Challenges

PostgreSQL CDC sounds simple, but production pipelines need to handle several challenges.

### Replication Slot Lag and WAL Buildup

Replication slots retain WAL needed by a consumer. If that consumer stops, `restart_lsn` can stay behind while WAL usage grows. Use the slot query in the setup example to check `active` and the WAL distance; alert on persistent growth rather than waiting for the source disk to fill. A limit such as `max_slot_wal_keep_size` bounds retention but can invalidate a lagging slot, requiring the consumer to resnapshot. See the [PostgreSQL replication settings](https://www.postgresql.org/docs/current/runtime-config-replication.html) for the trade-off.

Also monitor the target's apply process: a healthy source slot does not guarantee that target writes are keeping up.

### Schema Changes

Native PostgreSQL logical replication copies rows, **not DDL**. A new column or renamed table may require a matching subscriber schema change before replication can continue. Non-PostgreSQL CDC tools vary in how they propagate schema changes.

Test schema changes against the target before applying them to a production source.

### Initial Load and Incremental Sync

Most CDC projects need both full load and incremental sync. The full load copies existing data, while CDC captures new changes.

The handoff between these two stages must be handled carefully. If the pipeline switches too early or too late, it may miss changes or write duplicate records.

This is why a complete CDC solution should support both full load and incremental replication in a coordinated workflow.

### Large Transactions

Large transactions can increase CDC latency. They may also create pressure on the source database, CDC tool, and target system.

For high-volume environments, teams should test CDC behavior under bulk updates, peak traffic, and long-running transactions.

### Data Consistency

CDC is only useful if the target data is trustworthy. If updates are applied incorrectly, deletes are missed, or retries create duplicates, downstream users may lose confidence in the system.

This is why data validation and repair matter. Without them, teams may need to manually compare tables, reload data, or rebuild pipelines.

## Tools for PostgreSQL CDC

Different tools solve PostgreSQL CDC in different ways. Here are three common options.

### BladePipe

[BladePipe](https://www.bladepipe.com/) is a real-time data replication platform that supports PostgreSQL CDC as part of a complete workflow. It combines schema migration, full load, incremental CDC, monitoring, and data validation in one platform.

This is useful for teams that want PostgreSQL CDC without building and maintaining a full Kafka-based stack. Instead of assembling multiple tools, teams can create and manage the pipeline in BladePipe.

With BladePipe, [PostgreSQL](https://www.bladepipe.com/connector/postgresql/) changes can be replicated to different types of targets, including:

- Data warehouses
- Analytical databases
- Message queues
- Lakehouse systems
- Other operational databases

For step-by-step guidance to move data from PostgreSQL to a target system, read:

- [PostgreSQL to Snowflake](https://www.bladepipe.com/blog/tech_share/sync_postgresql_to_snowflake/)
- [PostgreSQL to StarRocks](https://www.bladepipe.com/blog/tech_share/sync_postgresql_to_starrocks/)
- [PostgreSQL to OceanBase](../tech_share/sync_postgresql_to_oceanbase.md)
- [PostgreSQL to PostgreSQL](https://www.bladepipe.com/blog/tech_share/pg_pg_sync/)

### Debezium

[Debezium](https://www.bladepipe.com/blog/data_insights/debezium_alternatives/) is a popular open-source CDC platform. Its PostgreSQL connector reads changes from the WAL through logical decoding and replication slots, then usually streams those changes into Kafka.

It is a strong choice for teams that already use Kafka and want a flexible CDC foundation. It fits well into event-driven architectures and gives engineers a high level of control.

The trade-off is operational complexity. Teams usually need to manage Kafka Connect, connectors, topics, schema handling, monitoring, and failure recovery. For engineering-heavy teams, this may be fine. For teams that want a simpler replication workflow, it may be too much to maintain.

### AWS DMS

AWS Database Migration Service, or AWS DMS, is commonly used for database migration and replication in AWS environments. It supports PostgreSQL as a source and can run full-load and CDC tasks.

[AWS DMS](https://www.bladepipe.com/blog/data_insights/aws_dms_vs_bladepipe/) is useful when your data stack is mainly on AWS. It can help teams move PostgreSQL data to AWS targets and keep the target updated during migration.

However, for more complex real-time pipelines, teams may need more flexibility around schema evolution, transformation, target support, or multi-cloud deployment. AWS DMS is often a practical migration tool, but it may not cover every long-term CDC pipeline requirement.

## How to Choose a CDC Tool

Choosing a PostgreSQL CDC tool is not only about whether it can read changes from Postgres. In production, teams also need to consider how the whole pipeline is created, monitored, and maintained.

A good PostgreSQL CDC tool should support:

- Full load and incremental CDC in one workflow
- Low-latency replication
- Schema migration and schema evolution
- Reliable handling of inserts, updates, and deletes
- Replication lag monitoring
- Error handling and retry
- Data validation and repair
- [Flexible deployment options](https://www.bladepipe.com/pricing/), such as SaaS, BYOC, or private deployment

This is where BladePipe can be useful. Instead of treating PostgreSQL CDC as just a connector, BladePipe manages it as an end-to-end data replication workflow. Teams can use it to move existing data, capture ongoing changes, monitor pipeline health, and validate consistency between source and target.

For teams that do not want to build and maintain a full Kafka Connect or Debezium stack, this can make PostgreSQL CDC easier to operate in real production environments.

## Which Postgres CDC Approach Should You Use?

Use native logical replication when both ends are PostgreSQL and table-level replication fits. Use a log-based connector when you need Kafka, a warehouse, or another non-PostgreSQL target. Timestamp queries can serve small, low-frequency jobs; triggers may help when log access is unavailable but add work to source writes.

For a managed workflow that combines initial load, ongoing CDC, schema handling, monitoring, and validation, BladePipe is one option alongside the other tools above. Whichever route you choose, test updates and deletes, the initial-copy handoff, slot recovery, and target consistency before relying on the pipeline in production.

Ready to see PostgreSQL CDC in action? [Try BladePipe for free now](https://www.bladepipe.com/register/).

Read more:
- [Oracle CDC](https://www.bladepipe.com/blog/data_insights/oracle_change_data_capture/)
- [MySQL CDC vs PostgreSQL CDC](https://www.bladepipe.com/blog/data_insights/mysql_cdc_vs_postgres_cdc/)
- [SQL Server CDC](https://www.bladepipe.com/blog/data_insights/sql_server_change_data_capture/)

## FAQ

### What is PostgreSQL change data capture?

Change Data Capture, or CDC, captures inserts, updates, and deletes from a database and sends them to downstream systems. With PostgreSQL, CDC is often used for real-time analytics, database migration, event-driven applications, and data warehouse or lakehouse replication.

### Does PostgreSQL CDC require Kafka?

No. Kafka is commonly used with tools like Debezium, but it is not required. Tools like BladePipe can replicate PostgreSQL changes to downstream systems without requiring teams to manage Kafka infrastructure.

### How do I set up real-time data replication from PostgreSQL?

A minimal PostgreSQL-to-PostgreSQL setup enables logical WAL, creates a publication on the source and a subscription on the target, then verifies an insert and update. For non-PostgreSQL targets, use a CDC connector that reads a logical replication slot.

### What if a published table has no primary key?

Updates and deletes need a replica identity so the subscriber can find the affected row. A suitable unique index may work; `REPLICA IDENTITY FULL` is a fallback, but it can increase WAL volume and target apply cost.

### How do I know whether Postgres CDC is falling behind?

On the source, inspect `pg_replication_slots` for inactive slots and growing WAL distance from `restart_lsn`. Check the subscriber or connector's apply lag as well; a slot can be active while the target still falls behind.
