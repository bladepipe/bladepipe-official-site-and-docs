---
id: kingbasees_to_starrocks_cdc
title: 'KingbaseES to StarRocks CDC: Setup Guide (No Code)'
description: 'Set up KingbaseES to StarRocks CDC with BladePipe. Follow the full-load and WAL-based incremental sync steps, and check source permissions and supported DDL changes.'
date: 2026-12-01
authors: yuxia
tags:
  - tutorials
image: /img/blog/tutorials/kingbasees_to_starrocks_cdc.webp
---

Already running KingbaseES and need to keep a StarRocks warehouse updated? This setup guide shows how to load existing tables, then capture inserts, updates, and deletes from the KingbaseES WAL for ongoing sync.

Use BladePipe to set up **KingbaseES to StarRocks data sync** without writing code. The walkthrough covers source permissions, the initial full load, ongoing change data capture (CDC), and supported schema changes. KingbaseES to Doris and ClickHouse pipelines are also supported, with features depending on the target.

## KingbaseES CDC to StarRocks: How Data Sync Works

BladePipe supports KingbaseES V8 and V9 as source databases. For KingbaseES to StarRocks, it can combine schema migration, a full data load, and ongoing [change data capture (CDC)](../data_insights/change_data_capture_cdc.md) in one task. It also supports [DDL synchronization](../data_insights/heterogeneous_database_migration.md) for supported schema changes.

### Capture Changes from the WAL

KingbaseES uses a write-ahead log, or **WAL**, to record database changes. BladePipe creates a logical replication slot on the source and reads change events from the WAL. It turns those events into inserts, updates, and deletes that can be applied to the target.

The replication slot tracks how far the task has read. If the network drops or a worker restarts, BladePipe can continue from its saved position instead of starting the full load again. This approach also avoids repeatedly scanning entire business tables for changes.

BladePipe processes changes in source order and tracks progress across transactions. That helps keep the target consistent with the source. Actual delay depends on the workload, network, and target write speed; under normal conditions, it is typically measured in seconds.

### Keep Supported Schema Changes in Sync

Applications change over time, and so do their tables. For KingbaseES, BladePipe captures supported DDL through a record table and triggers, then processes those events alongside data changes. This keeps schema changes in the right order relative to inserts, updates, and deletes.

For KingbaseES V8/V9 to StarRocks, BladePipe synchronizes column additions, modifications, renames, and drops, as well as table renames and truncations, when you enable **Sync DDL**. See the [KingbaseES source support notes](/docs/releaseNote/rn-bladepipe-1-2-0/) for the documented operations.

## Set Up KingbaseES to StarRocks CDC

This walkthrough uses KingbaseES as the source and StarRocks as the target. If you are comparing warehouse targets, see the [MySQL to StarRocks tutorial](./mysql_starrocks_sync.md) for more on how BladePipe writes to StarRocks.

For the current BladePipe workflow, follow the [DataJob guide](/docs/operation/job_manage/create_job/create_full_incre_task/).

### 1. Prepare the Databases and BladePipe

Before creating the task, make sure you have:

1. A KingbaseES V8 or V9 instance and a source account. Full load requires `SELECT` and `REFERENCES` on the selected tables. Incremental CDC requires `CREATE` on the source database and the account's `REPLICATION` attribute; granting the account membership in the table-owner role is the recommended setup. If the account cannot create DDL capture objects, have a table owner or administrator prepare them before enabling **Sync DDL**.
2. A StarRocks instance and an account that can write to the target tables.
3. A BladePipe deployment. For a self-hosted setup, follow the [Docker installation guide](/docs/productOP/onPremise/installation/install_all_in_one_docker/).

### 2. Add KingbaseES and StarRocks as DataSources

Open **DataSource** > **Add DataSource**. Choose **KingbaseES**, then enter the deployment type, network address, and authentication details. Test the connection and save it. Add StarRocks as a second DataSource in the same way.

![KingbaseES source connection settings in the BladePipe console](../assets/blog/tech_share/kingbase_to_starrocks_sync/step_1.webp)

### 3. Create the Sync Task

Open **DataJob** > **Create DataJob**. Select a cluster, then choose the KingbaseES source and StarRocks target. Test both connections and select the database or schema on each side.

![Choose KingbaseES as the source and StarRocks as the target in the DataJob setup](../assets/blog/tech_share/kingbase_to_starrocks_sync/step_2.webp)

For **DataJob Type**, select **Incremental** and check **Initial Load**. If you need supported schema changes to reach StarRocks, set **Sync DDL** to **Yes**. BladePipe will load existing rows first, then continue with new changes.

![Incremental DataJob settings with Initial Load and Sync DDL enabled](../assets/blog/tech_share/kingbase_to_starrocks_sync/step_3.webp)

Choose the tables to sync. If needed, use the operation blacklist to exclude specific DDL or DML actions.

![Choose tables and optional operation filters](../assets/blog/tech_share/kingbase_to_starrocks_sync/step_4.webp)

Next, choose the columns. You can also set a target primary key or add data filters where your task needs them.

![Choose columns and review field mappings](../assets/blog/tech_share/kingbase_to_starrocks_sync/step_5.webp)

Review the settings and create the DataJob.

![Review the KingbaseES to StarRocks DataJob before creation](../assets/blog/tech_share/kingbase_to_starrocks_sync/step_6.webp)

After you create the DataJob, BladePipe creates the target schema where configured, loads existing data, and continues syncing changes from KingbaseES. You can monitor progress and task status from the DataJob list.

## Final Thoughts

A KingbaseES to StarRocks pipeline does not need a custom script for every table. With BladePipe, you can configure the full load and ongoing CDC in one place, monitor the task, and recover from interruptions using its saved position. Check permissions, network access, and DDL support for your target before moving a production workload.

For a broader explanation of transactional and analytical databases, read [OLTP vs. OLAP: key differences](../data_insights/olap_vs_oltp_key_differences.md).

## FAQ

### Can I sync KingbaseES to StarRocks in real time?

Yes. BladePipe reads KingbaseES changes from the WAL using logical replication. Under normal conditions, changes typically reach StarRocks within seconds; actual latency depends on the workload, network, and target write speed.

### Does KingbaseES CDC sync schema changes too?

Yes. With **Sync DDL** enabled, BladePipe syncs column additions, modifications, renames, and drops, plus table renames and truncations, from KingbaseES V8/V9 to StarRocks. See the [KingbaseES source support notes](/docs/releaseNote/rn-bladepipe-1-2-0/) for the documented operations.
