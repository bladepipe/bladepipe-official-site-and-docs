---
id: sqlserver_ddl
title: SQL Server Source Schema Changes
description: Handle added and dropped columns and data type changes in SQL Server. Rebuild a static CDC capture instance to sync new columns.
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

Check the DataJob's [Incremental Table Mode](sync_cdc_mode.md) and **Sync DDL** setting. For an Always On readable secondary, follow the [static CDC procedure](#static-cdc).

## Dynamic CDC

If DDL sync is enabled and the source-to-target pair supports the change, run the DDL on the primary. BladePipe switches capture instances automatically.

After adding a column, wait for it to appear on the target, update a source row, and compare the new value on both sides using the primary key.

Supported DDL varies by target. For example, SQL Server to SQL Server supports adding and dropping columns. Before changing a column's type or length, check that the target can store the new values.

## Static CDC {#static-cdc}

Static CDC does not switch capture instances automatically. Even if the DataJob syncs DDL, the existing capture instance omits values in new columns.

For relational targets, check the **Sync DDL** setting before you begin.

- If it is set to **No**, update the source and target separately.
- If it is enabled, check the target first and skip changes already applied.

### Add a column {#rebuild-static-cdc}

:::warning
Rebuilding the capture instance deletes its change table and history. If the instance uses a custom column list or gating role, have a DBA adapt the SQL to include the new column and preserve access.
:::

1. **Pause writes to the source table**. Once all affected DataJobs catch up, [remove the table from each subscription](../../../operation/job_manage/job_op/edit_job.md).
2. Add the column to the source table on the primary and to the target table. Skip either table if it already has the column.
3. Enter the source table details, select **List instances**, and run the query on the primary. Verify the instance name, select **Rebuild CDC**, and have a DBA run the SQL on the primary.

   <SqlServerCdcGenerator purpose="rebuild" />

4. Select **List columns**. Run the query on the primary or secondary that the DataJob reads from. Confirm that the capture instance includes the new column.
5. In each DataJob, subscribe to the table again, select the new column, check the mapping, and enable **Full Data Initialization** to sync existing values.
6. **Resume writes** once all DataJobs reach the incremental stage. Verify the new column's values on the target.

### Drop a column

1. [Edit the subscription](../../../operation/job_manage/job_op/edit_job.md) for each DataJob that syncs the column and deselect it.
2. If you keep the target column, check that you can insert new rows without specifying a value for it.
3. Drop the column from the source table on the primary. The CDC change table retains the column and records NULL for it in subsequent changes.

### Change a column's type or length

1. Check that the target column can store the new values. For example, before increasing the source column length from 50 to 100, widen the target column to at least 100.
2. Change the source column’s type or length on the primary. SQL Server applies source column type changes to the [CDC change table](https://learn.microsoft.com/en-us/sql/relational-databases/track-changes/about-change-data-capture-sql-server).
3. Write a test value to the source table and verify that the target stores it in full. If you widened the column, use a value longer than the previous limit.
