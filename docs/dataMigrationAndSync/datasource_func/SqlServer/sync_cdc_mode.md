---
id: sync_cdc_mode
title: SQL Server Incremental Table Modes
description: Choose dynamic or static CDC on the primary based on your DDL requirements. Use static CDC on an Always On readable secondary.
---

Each incremental DataJob can subscribe to tables in only one source database. Choose the **Incremental Table Mode** based on the source and the changes you need to sync.

| Source | What to sync | Incremental Table Mode | Sync DDL |
| --- | --- | --- | --- |
| Primary | Schema changes and values in new columns | **Dynamic CDC Table Mode** | Yes |
| Primary | Data changes only, with a stable schema | **Static CDC Table Mode** | No |
| [Always On readable secondary](sqlserver_always_on.md) | Data changes, with reads offloaded from the primary | **Static CDC Table Mode** only | No |

## Dynamic CDC

BladePipe creates and switches capture instances on the primary. The sync account needs the [**db_owner** role](privs_for_sqlserver.md#dynamic-cdc) in the source database.

- BladePipe switches capture instances after a [source schema change](sqlserver_ddl.md) only when **Sync DDL** is enabled.
- With DDL sync enabled, **only one DataJob can subscribe to a given table**. When you create a DataJob or set **filterDDL** to false, the precheck fails if the table already has a capture instance.
- When you add a column, BladePipe uses the primary key to look up rows changed during the switch. **Tables without a primary key** may miss values written to the new column during that interval.

## Static CDC

Multiple static CDC DataJobs can share a capture instance.

If a dynamic CDC DataJob syncs DDL, **do not subscribe to the same table with static CDC**. Switching capture instances can disable the static instance.

After a DBA creates it on the primary, [grant the sync account read access](privs_for_sqlserver.md#static-cdc).

- <span id="rebuild-static-cdc" />To add or drop a column or change its type, see [Source Schema Changes](sqlserver_ddl.md#static-cdc).
- To adjust the incremental sync start time for multiple tables, see [Modify SQL Server Offsets](update_multi_pos.mdx).
