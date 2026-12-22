---
id: sqlserver_always_on
title: Sync from a SQL Server Always On Readable Secondary
description: Set up static CDC on the primary, connect BladePipe to a readable secondary, and verify incremental changes on the target.
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

BladePipe supports **static CDC only** on an Always On readable secondary. The primary captures changes, Always On replicates the change tables, and BladePipe reads them on the secondary. To sync DDL, [connect to the primary and use dynamic CDC](sync_cdc_mode.md).

## Prerequisites

- Set up an Always On availability group. For a direct connection to the secondary instance, set [Readable secondary](https://learn.microsoft.com/en-us/sql/database-engine/availability-groups/windows/about-client-connection-access-to-availability-replicas-sql-server) to **Yes** to allow regular connections.
- This example uses SQL Server authentication, the bladepipe login, and the Sales.dbo.Orders table. Have a DBA run the setup scripts in SQL Server Management Studio. Replace the sample names and password placeholders first.

## Step 1. Map the login on both replicas

Create the login on the primary instance. If the login already exists, skip to the SID query.

```sql
USE [master];
CREATE LOGIN [bladepipe] WITH PASSWORD = N'<replace-with-password>',
    DEFAULT_DATABASE = [master];
GRANT CONNECT SQL TO [bladepipe];
```

```sql
SELECT SUSER_SID(N'bladepipe') AS login_sid;
```

If the login does not exist on the secondary instance, replace primary_login_sid and its angle brackets with the full hexadecimal value from the query, including the 0x prefix. Create the login on the secondary with the same password.

```sql
USE [master];
CREATE LOGIN [bladepipe] WITH PASSWORD = N'<replace-with-password>',
    SID = <primary_login_sid>,
    DEFAULT_DATABASE = [master];
GRANT CONNECT SQL TO [bladepipe];
```

Run the same **SUSER_SID** query on the secondary. Check that both instances return the same SID. If the SIDs differ, [correct the login mapping](https://learn.microsoft.com/en-us/sql/database-engine/availability-groups/windows/logins-and-jobs-for-availability-group-databases) before proceeding.

## Step 2. Enable static CDC on the primary {#setup-static-cdc}

Have a DBA with the **sysadmin** role create the database user and enable CDC on the primary.

```sql
USE [Sales];
IF USER_ID(N'bladepipe') IS NULL
    CREATE USER [bladepipe] FOR LOGIN [bladepipe];

IF (SELECT is_cdc_enabled FROM sys.databases WHERE database_id = DB_ID()) = 0
    EXEC sys.sp_cdc_enable_db;
GO
```

**Do not create a static capture instance** for a table used by a dynamic CDC DataJob with DDL sync enabled. Switching instances disables other capture instances for that table.

Enter the source table details, select **List instances**, and run the query on the primary. For example, the static capture instance for Sales.dbo.Orders is Sales_dbo_Orders_cc_static.

- If the instance is missing, select **Enable CDC** and run the generated SQL on the primary.
- If it exists, select **List columns** and verify that it includes the columns you want to sync.

<SqlServerCdcGenerator purpose="standby" />

Grant read access on the primary. This example grants access to all tables in the dbo and cdc schemas. The sync account does not need the **db_owner** role.

```sql
USE [Sales];
GRANT SELECT ON SCHEMA::[dbo] TO [bladepipe];
GRANT SELECT ON SCHEMA::[cdc] TO [bladepipe];
```

Verify that SQL Server Agent is running. Monitor the CDC capture and cleanup jobs on the primary.

## Step 3. Verify read access on the secondary {#verify-secondary}

In [Step 2](#setup-static-cdc), switch **Action** to **Verify reads**. Keep the same database, schema, and table names. Once Always On has replicated the changes, connect to the secondary with the sync account and run the generated queries.

Check that the instance name matches the secondary, updateability is READ_ONLY, and the query returns the expected capture instance. Both table queries should succeed. The change table can be empty if CDC has not captured any changes yet.

## Step 4. Create and start the DataJob

1. Add a SQL Server source DataSource in BladePipe. Use the secondary instance address, SQL Server port, and sync account you verified in Step 3.
2. Create an incremental DataJob. Set **Incremental Table Mode** to **Static CDC Table Mode** and **Sync DDL** to **No**. Select the tables prepared for static CDC.
3. Clear **Start Automatically** before you finish creating the DataJob.
4. On the DataJob details page, go to **Functions** > **Modify Params** > **Source**. Check the following settings.

   | Parameter | Value | Description |
   | --- | --- | --- |
   | **dataCaptureMode** | CDC_STATIC | Confirm that the DataJob uses static CDC. |
   | **cdcAgentCheckEnabled** | false | The check is on by default. It stops the DataJob if the secondary cannot find the primary's capture job. Turn it off and monitor the jobs on the primary. |
   | **dbHeartbeatMode** | CHECK_POS | If you enable the [source heartbeat](enable_sql_server_heartbeat.md), keep the default CHECK_POS. No heartbeat table is required. |

5. Click **Save**, then **Start**.

## Step 5. Verify incremental sync

1. Once incremental sync starts, update a test row on the primary. Record its primary key and new value.
2. Query the source table on the secondary by primary key and check the new value.
3. Query the target with the same key and compare the values.

After a [failover](https://learn.microsoft.com/en-us/sql/database-engine/availability-groups/windows/replicate-track-change-data-capture-always-on-availability), verify that the DataJob still connects to a readable secondary. If you do not use transactional replication, create or reenable the CDC capture and cleanup jobs on the new primary and disable the corresponding jobs on the former primary.
