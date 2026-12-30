---
id: sql_server_database_migration
description: Compare five SQL Server database migration methods and follow a practical process for compatibility assessment, data transfer, validation, cutover, and rollback.
title: "SQL Server Database Migration: 5 Methods and 7 Steps"
date: 2026-08-17
authors: yuxia
tags:
  - data_insights
image: /img/blog/data_insights/sql_server_database_migration.png
---

How long can you afford to stop taking orders? That's the first question I'd ask before a **SQL Server database migration**.

Between SQL Server instances, use backup and restore if the whole move fits your maintenance window. For a **SQL Server data migration** with little room for downtime, rehearse a full load with change data capture (CDC). Moving to PostgreSQL also requires schema and application changes.

<!-- truncate -->

## SQL Server Database Migration at a Glance

Choose a **SQL Server migration** method by destination and write downtime.

| Migration scenario | Recommended starting point | Impact on writes | What to check |
| --- | --- | --- | --- |
| Move a SQL Server database to a new server | Backup and restore | Pause from final backup through validation | Does the rehearsal fit your outage window? |
| Copy a small database between instances | Copy Database Wizard | Offline with detach, online with SMO | Plan for writes during the copy |
| Transform selected tables | SSIS or Import and Export Wizard | Pause writes or extract from a consistent copy | Handle later updates and deletes |
| Migrate SQL Server to Azure | Choose the Azure service first | The source stays writable during an online migration to Managed Instance | Check jobs and cross-database queries |
| Migrate SQL Server to PostgreSQL | Schema conversion and full load | Add CDC to shorten the write pause | Test types, T-SQL, and application behavior |
| Keep a busy database online | Full load plus CDC | Pause for catch-up and cutover | Can the target keep up at peak load? |

## What Does a SQL Server Migration Include?

A restore can finish successfully and still leave the application locked out. The database user travels with the backup. The matching SQL Server login lives on the instance.

Check these four groups of dependencies before moving the database.

- **Database:** Tables, indexes, constraints, views, stored procedures, users, roles, permissions, and dependencies on CDC, replication, Service Broker, or CLR.
- **Instance:** Logins, SQL Server Agent jobs, maintenance plans, linked servers, credentials, proxies, and Database Mail.
- **Applications and integrations:** SQL Server Integration Services (SSIS) packages, connection strings, hard-coded server names, and DNS records.
- **Security and operations:** Encryption certificates and keys, monitoring, backups, auditing, and disaster recovery.

## 5 SQL Server Database Migration Methods

### 1. Native Backup and Restore

[Backup and restore](https://learn.microsoft.com/en-us/sql/relational-databases/databases/copy-databases-to-other-servers) is my default for a SQL Server database migration between compatible instances.

To shorten the outage, restore the full backup in advance with `NORECOVERY`. Apply a matching differential if available. Under the full recovery model, replay the required log backups in sequence. [Recover the database](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/plan-and-perform-restore-sequences-full-recovery-model) only after the final backup.

The [SalesDB walkthrough](#worked-example-migrate-a-sql-server-database-to-a-new-server) uses one full backup. It shows how to find logical file names with `FILELISTONLY` and [restore to new paths](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/restore-a-database-to-a-new-location-sql-server) with `MOVE`.

**Best for:** Hardware refreshes, consolidation, and supported SQL Server upgrades.

**Watch out for:** You can't restore a newer SQL Server backup to an older version. Transfer instance logins and Agent jobs separately.

### 2. Copy Database Wizard

In SQL Server Management Studio (SSMS), the [Copy Database Wizard](https://learn.microsoft.com/en-us/sql/relational-databases/databases/use-the-copy-database-wizard?view=sql-server-ver16) offers two modes. Detach and attach requires exclusive access. The SQL Server Management Objects (SMO) method keeps the source online.

**Best for:** A one-off copy of a small database.

**Watch out for:** SMO doesn't keep the copy in sync with later writes. Use the Import and Export Wizard for individual tables.

### 3. SSIS, BACPAC, or Custom ETL

Use the Import and Export Wizard for a few tables or query results. For a repeatable SQL Server data migration with transformations, use SSIS or custom ETL.

A [BACPAC](https://learn.microsoft.com/en-us/sql/tools/sqlpackage/sqlpackage-export) packages schema and data for import. Stop writes or export from a consistent copy.

**Best for:** Selective transfers, consolidation, and logical exports.

**Watch out for:** Timestamp filters miss hard deletes. Plan how to capture them and retry failed batches without duplicates.

### 4. Azure Database Migration Options

Before you migrate SQL Server to Azure, decide who should manage the instance.

- **SQL Server on Azure VMs** gives you control over the OS and instance.
- **Azure SQL Managed Instance** keeps features like SQL Server Agent while Microsoft manages the platform.
- **Azure SQL Database** suits applications designed around a single database.

For [Managed Instance](https://learn.microsoft.com/en-us/data-migration/sql-server/managed-instance/guide), I'd use online Azure Database Migration Service (DMS) for a tight window and native restore from Azure Blob Storage for a planned outage. Other options include Managed Instance link and Log Replay Service.

**Watch out for:** Assess jobs, CLR assemblies, linked servers, and cross-database queries against the [target service](https://learn.microsoft.com/en-us/azure/azure-sql/migration-guides/modernization).

### 5. Full Load Plus CDC

During a low-downtime SQL Server migration, customers can still place orders while you copy existing rows.

1. Prepare the target schema and mappings.
2. Coordinate the capture position with the initial snapshot.
3. Load existing rows while CDC tracks new writes.
4. Apply the backlog and keep syncing.
5. Pause writes, verify the last changes reached the target, and switch traffic.

A SQL Server migration service can read the inserts, updates, and deletes that native [Change Data Capture](sql_server_change_data_capture.md) records in change tables. With Always On, a compatible connector can [read those tables on a secondary](sql_server_cdc_readable_replica.md). **Capture stays on the primary.**

**Best for:** Large databases, cross-engine moves, and short maintenance windows.

**Watch out for:** Measure the backlog under peak traffic. Retain enough history to recover from interruptions and keep business writes off the target until cutover.

To test this with BladePipe, [start a free Cloud trial](https://www.bladepipe.com/register/) or [deploy the Community Edition](https://www.bladepipe.com/docs/productOP/onPremise/installation/install_all_in_one_docker/). Update one order and delete another during a test load. Verify both changes after catch-up.

## How to Migrate a SQL Server Database in 7 Steps

### Step 1: Define the Target and Success Criteria

Set the maximum write pause, recovery point objective (RPO), and recovery time objective (RTO). Set validation and performance thresholds, name the rollback lead, and set a decision deadline.

Record both platforms, versions, editions, database size, peak write rate, and bandwidth.

### Step 2: Inventory Dependencies and Assess Compatibility

Start with the [dependency inventory](#what-does-a-sql-server-migration-include). Measure table and large object sizes, long-running transactions, log growth, and throughput at peak load.

- **Another SQL Server instance:** Check the upgrade path, edition features, compatibility level, collation, authentication, and operating system.
- **Azure SQL:** Run a migration assessment for the specific target service.
- **[A different database engine](heterogeneous_database_migration.md):** For PostgreSQL, review type mappings, identity columns, sequences, case sensitivity, T-SQL, stored procedures, and transaction behavior. Test an order insert and verify that the application gets the expected new ID.

### Step 3: Choose the Migration and Cutover Method

Time a transfer with realistic compression, encryption, and indexes. If backup, transfer, restore, and validation exceed the outage window, rehearse a staged restore or CDC.

Compare [SQL Server database migration tools](sql_server_migration_tools.md) from Microsoft, AWS, and BladePipe, or [explore tools for other platforms](best_data_migration_tools.md).

### Step 4: Prepare the Target and Rehearse

Size compute, storage, IOPS, and log space. Configure networking, access, encryption, backups, monitoring, collation, and time zones. Review schema mappings. If you defer indexes, time the rebuild and check CDC and query performance.

Rehearse the SQL Server migration at production scale. Test restart, validation, application behavior, and rollback. Record timings and manual steps.

### Step 5: Transfer the Data and Apply Changes

**Offline:** Stop all writers and drain active transactions before the final backup or export.

**CDC:** Check version, edition, permissions, and SQL Server Agent jobs. Retain changes through the full load, catch-up, and a recovery margin. Record the starting position and track capture and apply lag.

### Step 6: Validate and Cut Over

Run the full [data verification process](data_verification.md) in rehearsal. Decide which checks must pass again during the write freeze.

| Validation layer | Examples |
| --- | --- |
| Structure | Tables, columns, data types, defaults, indexes, keys, constraints |
| Volume | Row counts by table and partition |
| Content | Totals by day, null counts, sampled order IDs and amounts, partition hashes |
| Change consistency | Insert an order, update it twice, then delete it. Verify the sequence and final state. |
| Application | Critical transactions, reports, APIs, jobs, and integrations |
| Performance | Query latency, throughput, locks, CPU, I/O, and execution plans |
| Security | Logins, roles, permissions, encryption, and audit events |

For large tables, compare counts and deterministic hashes by partition. Normalize values the same way on both sides.

1. Freeze deployments. Pause application writes, integrations, and Agent jobs that write to business tables. Leave CDC capture running.
2. Drain active transactions. With CDC, verify the target has applied the final source commit. Lag can read zero before capture sees that commit.
3. Validate both sides at that point. Stop the cutover if checks fail.
4. Update connection settings, secrets, DNS, or routing. Recycle connection pools and verify the server name.
5. Reopen traffic gradually, run smoke tests, and enable approved target jobs.

Block business writes on the old source. **Once the target accepts writes, rolling back requires reconciling them.** Dual writes require a separate plan for bidirectional replication and conflicts.

### Step 7: Monitor the Target and Retire the Source

Monitor errors, latency, order volume, and failed jobs. Test a restore from the new backup, update alerts and runbooks, and revoke temporary access. Retire the source after these checks pass and the rollback window closes.

## Worked Example: Migrate a SQL Server Database to a New Server

This SQL Server database migration moves `SalesDB` from `SQL-OLD` to `SQL-NEW` with one full backup and a planned outage. Move logins and Agent jobs separately.

### 1. Prepare the Two Servers

Use two Windows servers running SQL Server 2022 Standard with compatible patches, SSMS, and a migration administrator account. This example excludes replication, Always On availability groups, and Transparent Data Encryption (TDE). Plan topology changes separately. For certificate-based TDE, import the certificate and private key on the destination before restoring.

| Item | Source | Destination |
| --- | --- | --- |
| Example instance | `SQL-OLD` | `SQL-NEW` |
| Database | `SalesDB` | `SalesDB` must not already exist |
| Backup location | `D:\Migration\SalesDB_cutover_01.bak` | `D:\Migration\SalesDB_cutover_01.bak` |
| Data and log files | Existing paths | `E:\SQLData` and `F:\SQLLogs` |
| Application login | `sales_app` | Transfer before application testing |

Create the directories and check free space. The source SQL Server service account must write the backup. The destination service account must read it and write the data and log files. Use a new backup filename each time.

In an SSMS query window on **each server**, record the version and collation:

```sql
SELECT @@SERVERNAME AS server_name,
       SERVERPROPERTY('ProductVersion') AS product_version,
       SERVERPROPERTY('Edition') AS edition,
       SERVERPROPERTY('Collation') AS server_collation;
```

The checks below use `dbo.Orders(OrderId, TotalAmount)`. Substitute an important business table from your database and use the same queries on both servers.

### 2. Stop Writes and Back Up SalesDB

Start the outage timer. Pause application writes, integrations, and Agent jobs that update SalesDB. Let active transactions finish. Keep writers stopped until cutover or rollback because this backup won't include later writes.

On **SQL-OLD**, record the baseline and create the backup:

```sql
USE SalesDB;
GO
SELECT COUNT_BIG(*) AS order_count,
       SUM(TotalAmount) AS total_amount
FROM dbo.Orders;
GO
BACKUP DATABASE SalesDB
TO DISK = 'D:\Migration\SalesDB_cutover_01.bak'
WITH COPY_ONLY, CHECKSUM, STATS = 10;
GO
```

Save both totals for step 6 and check **Messages** for success. In SSMS, the equivalent is **Databases → SalesDB → Tasks → Back Up**. Choose a full copy-only backup with checksums and a fresh filename.

### 3. Copy and Check the Backup File

Copy the completed `.bak` file from `SQL-OLD` to `D:\Migration` on `SQL-NEW` using your approved file-transfer method. In PowerShell on **each server**, compare the file hashes:

```powershell
Get-FileHash -Path 'D:\Migration\SalesDB_cutover_01.bak' -Algorithm SHA256
```

If the hashes differ, stop and copy the file again. Once they match, run these checks on **SQL-NEW**.

```sql
RESTORE VERIFYONLY
FROM DISK = 'D:\Migration\SalesDB_cutover_01.bak'
WITH CHECKSUM;

RESTORE FILELISTONLY
FROM DISK = 'D:\Migration\SalesDB_cutover_01.bak';
```

[VERIFYONLY](https://learn.microsoft.com/en-us/sql/t-sql/statements/restore-statements-verifyonly-transact-sql) checks backup completeness and readability. Step 6 checks database integrity. Record every `LogicalName` from `FILELISTONLY`. The example assumes `SalesDB` and `SalesDB_log`.

### 4. Restore to the New File Paths

On **SQL-NEW**, confirm that neither `SalesDB` nor the destination files exist. Use the logical names from step 3 and one `MOVE` clause per file.

```sql
RESTORE DATABASE SalesDB
FROM DISK = 'D:\Migration\SalesDB_cutover_01.bak'
WITH
  MOVE 'SalesDB' TO 'E:\SQLData\SalesDB.mdf',
  MOVE 'SalesDB_log' TO 'F:\SQLLogs\SalesDB_log.ldf',
  RECOVERY,
  STATS = 10;

SELECT name, state_desc
FROM sys.databases
WHERE name = N'SalesDB';
```

Expect `ONLINE`. In SSMS, choose **Databases → Restore Database → Device** and review **Files**. Resolve any name or [path collision](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/restore-a-database-to-a-new-location-sql-server) before restoring. Never use `REPLACE` to bypass that check.

### 5. Transfer Logins and Agent Jobs

For SQL authentication, install Microsoft's [login transfer helper](https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/security/transfer-logins-passwords-between-instances) in `master` on **SQL-OLD**. Use it to generate the script for the application login.

```sql
EXEC master.dbo.sp_help_revlogin @login_name = N'sales_app';
```

Protect the generated script as a credential. Review it, then run it on **SQL-NEW** to preserve the SQL login's SID and password hash. Verify server roles and permissions separately. For Windows authentication, grant access to the correct domain user or group.

Check the user-to-login mapping on **SQL-NEW**:

```sql
USE SalesDB;
GO
SELECT dp.name AS database_user, sp.name AS server_login
FROM sys.database_principals AS dp
LEFT JOIN sys.server_principals AS sp ON dp.sid = sp.sid
WHERE dp.name = N'sales_app';
```

Expect `sales_app` in both columns. A null `server_login` means the SID didn't match a visible login. If you intend to reuse a different SID, verify the target login's permissions before running `ALTER USER [sales_app] WITH LOGIN = [sales_app];`.

In SSMS on **SQL-OLD**, right-click each required job under **SQL Server Agent → Jobs**. Choose **Script Job as → CREATE To → New Query Editor Window**.

Review owners, step databases, paths, credentials, proxies, and shared schedules. Set `@enabled = 0` in each `sp_add_job` call before creating jobs on **SQL-NEW**. Enable them only after cutover. Leave the rest of `msdb` alone.

### 6. Validate the Restored Database and Application

Run on **SQL-NEW**:

```sql
DBCC CHECKDB (N'SalesDB') WITH NO_INFOMSGS;
GO
USE SalesDB;
GO
SELECT COUNT_BIG(*) AS order_count,
       SUM(TotalAmount) AS total_amount
FROM dbo.Orders;
```

Stop if `DBCC CHECKDB` reports errors or the totals differ from step 2. Even matching totals can hide two orders with swapped amounts. Compare sampled records, keys, procedures, and permissions across critical tables.

While traffic is blocked, connect directly to `SQL-NEW` as `sales_app`. Test a read and roll back a test write. Verify reports, integrations, and job permissions under their service accounts. Keep target jobs disabled.

### 7. Switch Traffic and Keep a Rollback Window

Confirm the old writers are stopped. Route the app to `SQL-NEW`, recycle connection pools, and verify `SELECT @@SERVERNAME;` through the app. Reopen traffic gradually and enable reviewed jobs. Record when writes resume. Check an order, job history, errors, and latency.

Keep `SQL-OLD` protected from writes and `SQL-NEW` backed up and monitored.

- **Before new business writes:** Stop target traffic and jobs, route clients back to the unchanged source, and restart its writers.
- **After new business writes:** Stop target writers. Reconcile new transactions on the old server using your rehearsed reverse-transfer plan. Verify both sides before switching back.

## Common SQL Server Migration Problems

### Missing Logins and Orphaned Users

Match the restored user's SID to the login's SID. Identical names aren't enough. Test with the application account.

### Version and Edition Incompatibility

You can't restore a backup to an older SQL Server release. Rehearse on the exact target edition to catch unsupported features.

### Collation Differences

Test sorting, case sensitivity, and joins with temporary tables. The restored database and `tempdb` can use different collations.

### Broken External Dependencies

Run reports and jobs under target service accounts. Check linked servers, paths, certificates, and hard-coded references to `SQL-OLD`.

### Transaction Log Growth

Full loads generate log records. Check `sys.databases.log_reuse_wait_desc` for reuse blockers such as open transactions, pending log backups, or replication delays. Monitor free space and CDC lag.

### Incomplete Validation

Trace one order through the application, database, and report. Row counts won't catch a misrouted application.

## SQL Server Database Migration Checklist

- [ ] Confirm source and target versions, editions, and compatibility.
- [ ] Define downtime, data-loss, performance, and rollback thresholds.
- [ ] Inventory databases, objects, logins, jobs, integrations, and encryption.
- [ ] Measure data volume, change rate, and available throughput.
- [ ] Back up the source and test restore procedures.
- [ ] Run schema and feature assessments.
- [ ] Freeze schema changes and monitor load, network throughput, logs, and disk space.
- [ ] Track copy progress and, for CDC, both capture and apply lag.
- [ ] Stop source writers, drain open transactions, and confirm the final changes arrived.
- [ ] Compare structure, counts, business totals, and permissions.
- [ ] Confirm the rollback deadline and how to recover new target writes.
- [ ] Test the application on the target before reopening traffic.
- [ ] Protect the old source from writes and verify application routing.
- [ ] Enable reviewed jobs and check business transactions, alerts, and backups.
- [ ] Decommission temporary resources only after the rollback window closes.

## FAQ

### How long does a SQL Server database migration take?

Time a production-sized rehearsal. Offline downtime includes backup, transfer, restore, validation, and routing. With CDC, measure the write pause separately from the initial copy. Start the timer when you stop source writes and stop it when target writes resume.

### Does backup and restore migrate SQL Server logins and Agent jobs?

No. The backup contains database users. Move logins, Agent jobs, linked servers, and credentials separately. Test the application account afterward.

### Can SQL Server be migrated to PostgreSQL?

Yes. To migrate SQL Server to PostgreSQL, map data types, rewrite incompatible T-SQL and procedures, and test transactions. Use a full load plus CDC for a short cutover.

### How do you roll back a SQL Server migration?

Keep the source unchanged until the rollback deadline. Stop target writes. If the target accepted any new writes, reconcile them on the source before routing traffic back.
