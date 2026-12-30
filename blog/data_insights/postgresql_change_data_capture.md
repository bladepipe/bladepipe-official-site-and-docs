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

Postgres change data capture (CDC) delivers committed inserts, updates, and deletes to downstream systems. When an order moves from `pending` to `paid`, your warehouse can pick up the change without waiting for the next batch.

For PostgreSQL-to-PostgreSQL replication, I'd start with native logical replication. You can test it with two PostgreSQL instances and a single table. For Kafka or a warehouse, use a [CDC connector](./what_are_data_connectors.md).

## How PostgreSQL CDC Works

Follow one order through a log-based [change data capture](./change_data_capture_cdc.md) pipeline.

1. **PostgreSQL records the update** in its write-ahead log (WAL).
2. **Logical decoding** turns WAL records into row changes. In native logical replication, a publication selects the tables and operations to share.
3. **The subscriber applies the change** to its own `orders` table. A logical replication slot on the publisher tracks the consumer's progress and retains the WAL it still needs.

Once the initial copy finishes, [native logical replication](https://www.postgresql.org/docs/current/logical-replication.html) can deliver the next status change without polling the source table.

## Set Up Postgres CDC with Native Logical Replication

This Postgres change data capture lab walks you through the initial copy, live updates, and recovery after a pause. Use two disposable PostgreSQL 17 instances. The example below was tested on PostgreSQL 17.12.

### Example Environment

| Setup | Publisher (source) | Subscriber (target) |
| --- | --- | --- |
| Server | PostgreSQL 17.x | A separate PostgreSQL 17.x instance |
| Database | Empty `appdb` | Empty `appdb` |
| Setup account | Can create roles and publications and owns the source table | Can create subscriptions and apply changes to the target table |
| Network | Accepts connections from the subscriber | Can reach `SOURCE_HOST:5432` |

Create `appdb` on each server. Open two `psql` sessions, connect both to `appdb`, and label them **publisher** and **subscriber**. Run `SELECT version();` in each to confirm the server version. Use the default autocommit mode so each change commits separately.

### 1. Prepare the Publisher and Subscriber

On the **publisher**, run `SHOW wal_level;`. If the result isn't `logical`, set `wal_level = logical` in the server configuration and restart the publisher. Check the value again.

Before creating the subscription, check the [replication settings](https://www.postgresql.org/docs/17/logical-replication-config.html) on both servers.

- **Publisher:** Leave room in `max_replication_slots` and `max_wal_senders` for the subscription and initial table sync. Allow the subscriber to connect to `appdb` as `cdc_reader` in `pg_hba.conf`.
- **Subscriber:** Check capacity in `max_replication_slots`, `max_logical_replication_workers`, and `max_worker_processes`.

As the [PostgreSQL quick setup](https://www.postgresql.org/docs/17/logical-replication-quick-setup.html) explains, you need matching tables on both sides. Run this statement on **both servers**.

```sql
CREATE TABLE public.orders (
  id bigint PRIMARY KEY,
  status text NOT NULL
);
```

The primary key tells the subscriber which row to update or delete. For tables without a primary key, check the [replica identity rules](https://www.postgresql.org/docs/17/logical-replication-publication.html).

On the **publisher only**, insert one order for the initial copy. Leave the subscriber table empty.

```sql
INSERT INTO public.orders (id, status) VALUES (1001, 'pending');
```

### 2. Publish Changes on the Source

On the **publisher**, run the following as the table owner with permission to create roles and publications. Replace `REPLACE_WITH_SECRET` with a unique lab password. Keep `cdc_reader` dedicated to replication because `REPLICATION` grants broad access. The initial copy also needs `SELECT` on `orders`. See [logical replication privileges](https://www.postgresql.org/docs/17/logical-replication-security.html).

```sql
CREATE ROLE cdc_reader WITH LOGIN REPLICATION PASSWORD 'REPLACE_WITH_SECRET';
GRANT CONNECT ON DATABASE appdb TO cdc_reader;
GRANT USAGE ON SCHEMA public TO cdc_reader;
GRANT SELECT ON public.orders TO cdc_reader;
CREATE PUBLICATION orders_pub FOR TABLE public.orders;
```

### 3. Subscribe from the Target

On the **subscriber**, replace `SOURCE_HOST` and `REPLACE_WITH_SECRET` with the publisher's address and the reader's password. Run [CREATE SUBSCRIPTION](https://www.postgresql.org/docs/17/sql-createsubscription.html) outside a transaction block because it creates a replication slot on the publisher.

```sql
CREATE SUBSCRIPTION orders_sub
  CONNECTION 'host=SOURCE_HOST port=5432 dbname=appdb user=cdc_reader password=REPLACE_WITH_SECRET'
  PUBLICATION orders_pub
  WITH (copy_data = true);
```

The subscription uses the `pgoutput` plugin and a slot named `orders_sub`. With `copy_data = true`, the subscriber first copies existing rows and then catches up on changes.

Run both queries on the **subscriber**. Wait for [`srsubstate`](https://www.postgresql.org/docs/17/catalog-pg-subscription-rel.html) to reach `r` (ready) and confirm that order `1001` is `pending`.

```sql
SELECT r.srsubstate
FROM pg_subscription_rel AS r
JOIN pg_subscription AS s ON s.oid = r.srsubid
WHERE s.subname = 'orders_sub'
  AND r.srrelid = 'public.orders'::regclass;

SELECT id, status FROM public.orders ORDER BY id;
```

### 4. Verify Changes and Check the Slot

Run the statements below **one at a time on the publisher**. After each one, repeat the `SELECT id, status` query on the **subscriber**. Wait for the expected rows before moving on.

```sql
INSERT INTO public.orders (id, status) VALUES (1002, 'cancelled');
UPDATE public.orders SET status = 'paid' WHERE id = 1001;
DELETE FROM public.orders WHERE id = 1002;
```

| After | Order 1001 | Order 1002 |
| --- | --- | --- |
| Insert | `pending` | `cancelled` |
| Update | `paid` | `cancelled` |
| Delete | `paid` | No row |

Here's the expected final result on the **subscriber**.

```text
  id  | status
------+--------
 1001 | paid
(1 row)
```

Now check the slot on the **publisher**.

```sql
SELECT slot_name, active, wal_status,
       pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) AS wal_distance_bytes
FROM pg_replication_slots
WHERE slot_name = 'orders_sub';
```

In [`pg_replication_slots`](https://www.postgresql.org/docs/17/view-pg-replication-slots.html), `active` tells you whether a consumer is using the slot. `wal_distance_bytes` measures the distance back to `restart_lsn`, the oldest WAL position the slot might still need. It doesn't tell you how long an order took to arrive.

On the **subscriber**, check the apply worker.

```sql
SELECT subname, pid, received_lsn,
       last_msg_receipt_time, latest_end_lsn
FROM pg_stat_subscription
WHERE subname = 'orders_sub';
```

A PID tells you the worker is running. To verify PostgreSQL CDC end to end, watch order `1002` appear and then disappear on the subscriber.

## Troubleshoot PostgreSQL CDC

### Common Errors and What to Check

| Symptom or error | Check first | How to fix it | How to confirm recovery |
| --- | --- | --- | --- |
| `wal_level` isn't `logical` | Effective setting on the publisher | Set `wal_level = logical` and restart the publisher | `SHOW wal_level;` returns `logical` |
| Connection refused or authentication failed | Host, port, `pg_hba.conf`, and credentials | Allow the subscriber's address and correct the connection details | The worker connects and the slot becomes active |
| Permission denied during the initial copy | Reader privileges on the database, schema, and table | Grant the missing `CONNECT`, `USAGE`, or `SELECT` privilege | The subscriber copies the existing row |
| Update or delete fails without a replica identity | Published table's key | Set a primary key or use an eligible unique index. Use `REPLICA IDENTITY FULL` as a fallback. | Repeat the write and compare both tables |
| Apply worker reports a missing column | Column definitions on both sides | Add the missing column on the subscriber | The new value appears on the target |
| Slot stays inactive or WAL distance grows | Subscriber logs, target locks, long transactions, and free disk space | Fix the connection or apply error and restore consumption | The target catches up and WAL retention stabilizes |
| `wal_status = 'lost'` | Publisher logs and available WAL | Rebuild from a synchronized copy with a new slot. A new slot alone cannot restore missing changes. | Compare the rebuilt target with the source before cutover |

### Check Recovery After a Short Interruption

After the initial sync, pause the **test subscription** on the **subscriber**.

```sql
ALTER SUBSCRIPTION orders_sub DISABLE;
```

Wait for the publisher's slot query to show `active = false`. Then insert a row on the **publisher**.

```sql
INSERT INTO public.orders (id, status) VALUES (1003, 'pending');
```

On the **subscriber**, run `SELECT * FROM public.orders WHERE id = 1003;`. Expect no rows. Keep the pause short because the publisher retains WAL while the worker is offline. Resume on the **subscriber**.

```sql
ALTER SUBSCRIPTION orders_sub ENABLE;
```

After it catches up, run this query on **both instances**:

```sql
SELECT id, status FROM public.orders WHERE id = 1003;
```

Both servers should return `1003 | pending`. That row confirms recovery even if `wal_distance_bytes` hasn't dropped to zero. Use a fresh ID for each repeat.

### Fix a Table Schema Mismatch

**Disposable lab only.** To reproduce a schema mismatch, add a column on the **publisher** and write a value before updating the subscriber schema.

```sql
ALTER TABLE public.orders ADD COLUMN delivery_note text;
UPDATE public.orders SET delivery_note = 'priority' WHERE id = 1001;
```

The subscriber can't apply the update. Here's the error from the PostgreSQL 17.12 subscriber log.

```text
ERROR:  logical replication target relation "public.orders" is missing replicated column: "delivery_note"
```

Add the missing column on the **subscriber**.

```sql
ALTER TABLE public.orders ADD COLUMN delivery_note text;
```

Once the apply worker retries, run this query on **both servers**.

```sql
SELECT id, status, delivery_note FROM public.orders WHERE id = 1001;
```

Expect `1001 | paid | priority` on both sides. For a planned rollout, reverse the order. **Add a compatible column on the subscriber first**, then change the publisher. PostgreSQL's [logical replication restrictions](https://www.postgresql.org/docs/17/logical-replication-restrictions.html) explain why.

### Clean Up the Lab

After both tests, keep the publisher reachable and run [DROP SUBSCRIPTION](https://www.postgresql.org/docs/17/sql-dropsubscription.html) on the **subscriber** outside a transaction.

```sql
DROP SUBSCRIPTION orders_sub;
```

On the **publisher**, rerun the slot query. It should return no rows. A leftover slot can keep retaining WAL. Once no other consumer needs the test publication, run `DROP PUBLICATION orders_pub;`. Dispose of the lab instances when you're done.

## Choose a CDC Method for PostgreSQL

The key question for PostgreSQL change data capture is whether you need every change or just the latest state. I'd use log-based CDC for a live replica. A timestamp query is often enough for a daily report.

### Query-Based CDC

A polling job queries rows modified since its last run. This example uses a separate table, `reporting_orders`, with an indexed `updated_at` column that changes on every write.

```sql
SELECT id, status, updated_at
FROM reporting_orders
WHERE updated_at > '2026-07-01 10:00:00';
```

Polling is easy to add to a nightly report. It also loses detail. If an order changes from `pending` to `paid` to `refunded` between runs, the next query sees only `refunded`. A hard delete leaves no row to find.

For a production job, account for tied timestamps and late commits. A strict `>` cutoff alone can skip rows.

### Trigger-Based CDC

A row trigger writes inserts, updates, and deletes to a change table in the same transaction as the business write. A separate process reads the change table and delivers the events.

I'd use triggers for a small audit trail when I can't read the WAL. Every write now does extra work, and every schema change is a reason to review the trigger.

### Log-Based CDC

Log-based PostgreSQL CDC uses logical decoding to read inserts, updates, and deletes from the WAL. It needs neither table polling nor per-row triggers.

That's why I'd choose it for continuous replication. The operational cost shows up when a consumer stops. The publisher keeps generating WAL, and the slot can hold on to old segments until the disk fills.

[![Try BladePipe for real-time PostgreSQL replication](../assets/blog/data_insights/postgresql_change_data_capture/bladepipe_pg_cta.png)](https://www.bladepipe.com/register/)

### PostgreSQL CDC Methods Compared

| Dimension            | Query-Based CDC          | Trigger-Based CDC           | Log-Based CDC          |
| ---------------------- | --------------- | ------------------- | ---------------- |
| Latency | Poll interval plus query time | Trigger runs during the write. Delivery follows the reader's schedule. | Streaming delay after commit |
| Source impact | Repeated reads | Extra writes to the change table | Decoding and WAL retention |
| Deletes | Needs a soft-delete flag or separate log | Record the deleted row in a trigger | Uses replica identity |
| Setup | Timestamp and saved cutoff | Triggers, change table, and reader | Logical WAL, slot, and consumer |
| What to measure at scale | Query cost per poll | Added write latency | Decode and apply throughput |
| Schema changes | Update queries and mappings | Review trigger logic | Coordinate DDL or configure tool support |
| Best for | Periodic reports | A focused audit log | Continuous replication |

## Production Challenges

For PostgreSQL CDC in production, I watch two things first. How much WAL is the publisher retaining, and how long does a committed order take to reach the target?

### Replication Slot Lag and WAL Buildup

Alert on sustained growth in `wal_distance_bytes` and falling free space on the publisher. Check the subscriber logs for apply errors and blocked writes. Track a known update on the target to measure delivery time.

[`max_slot_wal_keep_size`](https://www.postgresql.org/docs/17/runtime-config-replication.html) limits how much WAL a slot can retain at checkpoint time. If PostgreSQL removes a segment the consumer still needs, the slot can become unusable. Plan for a fresh copy in that case.

### Schema Changes

Native logical replication leaves DDL to you. Add a compatible column on the subscriber first. For a rename, plan both sides together and test the rollout on a copy of the tables. With a connector, test the exact DDL operation against your target.

### Initial Load and Incremental Sync

While the initial copy is running, update one existing order and delete another on the source. After the target catches up, verify the new status and the deletion. This tests the handoff from snapshot to streaming while writes are still coming in.

### Large Transactions

To measure PostgreSQL CDC latency under load, simulate peak traffic in a test environment and run a typical bulk update. Time the gap between the publisher's commit and the last updated row appearing on the subscriber.

### Data Consistency

Two tables can have the same row count and disagree on which orders were paid. Compare keys, statuses, and business totals at the same point in time. Investigate mismatches before repairing rows or reloading a table.

## Tools for PostgreSQL CDC

Start with the destination. For a second PostgreSQL database, native replication gives you a working baseline. For a warehouse or event stream, the bigger question is who will deliver the changes and recover after a failure.

### PostgreSQL CDC Tools Compared

When a schema change breaks replication, the last two columns matter most.

| Option | Deployment and operations | Destinations | DDL handling | Recovery considerations |
| --- | --- | --- | --- | --- |
| Native logical replication | You run the publisher and subscriber | PostgreSQL tables | Apply DDL separately | Resume with a valid slot and retained WAL. Recopy if history is lost. |
| BladePipe | [Self-hosted, SaaS, or BYOC](https://www.bladepipe.com/pricing/) | Databases, warehouses, and queues | PostgreSQL DDL capture needs [event trigger privileges](https://www.bladepipe.com/docs/dataMigrationAndSync/datasource_func/PostgreSQL/privs_for_pg/) | [Reset the DataJob position](https://www.bladepipe.com/docs/operation/job_manage/job_op/job_position/) to replay available history. Verify the target afterward. |
| Debezium | Kafka Connect, Debezium Server, or embedded Engine | Events for a sink or consumer | The [PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html) doesn't emit DDL events | Resume from stored offsets with the original slot and WAL. Handle duplicate events on replay. |
| AWS DMS | Managed replication instance or serverless replication | Databases, Amazon S3, and Redshift | Uses event triggers for supported DDL when enabled | [Restarting a CDC task](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Source.PostgreSQL.html) recreates the slot. Resuming keeps it. |

For example, [BladePipe's PostgreSQL-to-PostgreSQL guide](https://www.bladepipe.com/docs/dataMigrationAndSync/connection/postgresql2/postgresql/) lists the supported operations for that pair. Check the equivalent guide for your destination before enabling DDL sync.

### BladePipe

[BladePipe](https://www.bladepipe.com/) is my pick for PostgreSQL change data capture during a migration. It handles schema creation, the initial load, ongoing replication, and data verification. You can compare the target with the source and correct mismatched rows without building a Kafka pipeline.

The [PostgreSQL connector](https://www.bladepipe.com/connector/postgresql/) also feeds data warehouses, analytics databases, lakehouses, and message queues.

Choose a walkthrough for your target.

- [PostgreSQL to Snowflake](https://www.bladepipe.com/blog/tech_share/sync_postgresql_to_snowflake/)
- [PostgreSQL to StarRocks](https://www.bladepipe.com/blog/tech_share/sync_postgresql_to_starrocks/)
- [PostgreSQL to OceanBase](../tech_share/sync_postgresql_to_oceanbase.md)
- [PostgreSQL to PostgreSQL](https://www.bladepipe.com/blog/tech_share/pg_pg_sync/)

### Debezium

[Debezium](https://www.bladepipe.com/blog/data_insights/debezium_alternatives/) shines when several services need the same order events. Run its open-source PostgreSQL connector in Kafka Connect to read changes through a logical replication slot and publish them to Kafka topics.

Inventory and fraud detection can read the same events at their own pace. If you also need a copy in a warehouse, add a sink connector. For a single database replica, I'd skip the work of running Connect, managing topics, and handling event replays.

### AWS DMS

[AWS Database Migration Service (AWS DMS)](https://www.bladepipe.com/blog/data_insights/aws_dms_vs_bladepipe/) is a practical choice for moving PostgreSQL workloads into AWS. A full-load-and-CDC task copies existing rows and keeps the target current while you prepare for cutover.

AWS manages the replication infrastructure. Your team configures the endpoints, network access, and task settings. Rehearse a task resume before migration day so you know how to recover without recreating the source slot.

## How to Choose a CDC Tool

Run the same four tests on each PostgreSQL CDC tool you're considering. Use a staging copy of your workload. Record the tool version and the recovery steps.

1. **Copy under load.** Insert, update, and delete orders during the initial copy. Compare the final rows on both sides.
2. **Measure delivery.** Time a committed update from source to target during a busy period. Compare it with your application's latency budget.
3. **Change the schema.** Try a compatible change, then deliberately break the mapping in the lab. Verify that you can detect and repair the failure.
4. **Pause and resume.** Watch WAL growth while consumption stops. After recovery, check for missing rows, duplicate events, and stale values.

A clean first sync is easy to demonstrate. I'd put more weight on how quickly the team can spot a missing update and get the target back in sync.

## Which Postgres CDC Approach Should You Use?

For replicating selected tables between PostgreSQL instances, start with native logical replication. I'd choose BladePipe for a migration that needs built-in verification, Debezium for shared Kafka events, and AWS DMS for a move into AWS.

A nightly report with no need for deleted rows is a simpler problem. An indexed timestamp query can handle it. For an audit trail on a few tables without WAL access, use triggers.

Ready to see PostgreSQL CDC in action? [Try BladePipe for free now](https://www.bladepipe.com/register/).

Read more:
- [Oracle CDC](https://www.bladepipe.com/blog/data_insights/oracle_change_data_capture/)
- [MySQL CDC vs PostgreSQL CDC](https://www.bladepipe.com/blog/data_insights/mysql_cdc_vs_postgres_cdc/)
- [SQL Server CDC](https://www.bladepipe.com/blog/data_insights/sql_server_change_data_capture/)

## FAQ

### What is PostgreSQL change data capture?

PostgreSQL CDC delivers committed row changes to downstream systems. For example, a warehouse can receive an order's new payment status without reloading the orders table.

### Does PostgreSQL CDC require Kafka?

No. Postgres change data capture works without Kafka. Use native logical replication between PostgreSQL instances or a tool like BladePipe for other targets.

### How do I set up real-time data replication from PostgreSQL?

For two PostgreSQL instances, set `wal_level = logical` on the publisher, create matching tables, publish the source table, and subscribe on the target. Verify an insert, an update, and a delete. For other targets, use a connector that reads a logical replication slot.

### What if a published table has no primary key?

Inserts can replicate without a primary key. Updates and deletes need a replica identity. Use an eligible unique index or, as a fallback, `REPLICA IDENTITY FULL`. Logging the full old row can increase WAL volume and slow down row lookups on the subscriber.

### How do I know whether Postgres CDC is falling behind?

Time a known update from commit to arrival on the target. On the publisher, check `pg_replication_slots` for an inactive slot or a growing gap between `restart_lsn` and the current WAL position. That gap measures WAL retention pressure, not elapsed delivery time.
