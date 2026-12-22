---
id: privs_for_sqlserver
title: Privileges for SQL Server Sync
description: Create a SQL Server login for BladePipe and grant permissions for the source CDC mode and target operations.
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

## Account Creation

Skip this step if you already have a dedicated login. Replace the password placeholder with a password that meets the instance policy.

```sql
USE [master];
CREATE LOGIN [bladepipe] WITH PASSWORD = N'<replace-with-password>',
    DEFAULT_DATABASE = [master];
GRANT CONNECT SQL TO [bladepipe];
```

## As the Source

[Choose a CDC mode](sync_cdc_mode.md) before granting permissions. For a secondary, follow [Sync from a SQL Server Always On Readable Secondary](sqlserver_always_on.md).

### Create a database user and enable CDC

Have a DBA with the **sysadmin** role run the following SQL on the primary. This example uses the Sales database.

```sql
USE [Sales];
IF USER_ID(N'bladepipe') IS NULL
    CREATE USER [bladepipe] FOR LOGIN [bladepipe];

IF (SELECT is_cdc_enabled FROM sys.databases WHERE database_id = DB_ID()) = 0
    EXEC sys.sp_cdc_enable_db;
GO
```

### Dynamic CDC

Grant the sync account the **db_owner** role so BladePipe can create and switch capture instances.

```sql
USE [Sales];
ALTER ROLE [db_owner] ADD MEMBER [bladepipe];
```

### Static CDC {#static-cdc}

On the primary, BladePipe can enable CDC for each table if the sync account has the **db_owner** role. For a read-only account, have a DBA perform the following steps on the primary.

**Do not create a static capture instance** for a table used by a dynamic CDC DataJob with DDL sync enabled. Switching instances disables other capture instances for that table.

Enter the source table details, select **List instances**, and run the query on the primary. For example, the static [capture instance](https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/sys-sp-cdc-enable-table-transact-sql) for Sales.dbo.Orders is Sales_dbo_Orders_cc_static.

- If the instance is missing, select **Enable CDC** and run the generated SQL on the primary.
- If it exists, select **List columns** and verify that it includes the columns you want to sync.

<SqlServerCdcGenerator purpose="enable" />

Grant read access to the sync account. This example grants access to all tables in the dbo and cdc schemas.

```sql
USE [Sales];
GRANT SELECT ON SCHEMA::[dbo] TO [bladepipe];
GRANT SELECT ON SCHEMA::[cdc] TO [bladepipe];
```

**cdcAgentCheckEnabled** is on by default. Have a DBA grant the sync account access to the CDC job status on the primary instance.

```sql
USE [msdb];
IF USER_ID(N'bladepipe') IS NULL
    CREATE USER [bladepipe] FOR LOGIN [bladepipe];
GRANT SELECT ON OBJECT::[dbo].[sysjobs] TO [bladepipe];
GRANT SELECT ON OBJECT::[dbo].[sysjobactivity] TO [bladepipe];
```

## As the Target

Skip this section if the sync account already has the **db_owner** role in the target database.

Replace your_target_db and my_schema with the target database and schema names. Repeat the schema grants for each target schema.

### Write data

```sql
USE [your_target_db];
IF USER_ID(N'bladepipe') IS NULL
    CREATE USER [bladepipe] FOR LOGIN [bladepipe];
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::[my_schema] TO [bladepipe];
```

### Migrate the schema

To create target tables, also grant **CREATE TABLE** on the database and **ALTER** on the target schema.

```sql
USE [your_target_db];
GRANT CREATE TABLE TO [bladepipe];
GRANT ALTER ON SCHEMA::[my_schema] TO [bladepipe];
```
