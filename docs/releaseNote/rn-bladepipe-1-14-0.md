---
id: rn-bladepipe-1-14-0
title: BladePipe 1.14.0
description: BladePipe 1.14.0 adds direct sync from OceanBase for Oracle 4.x, operation history, new pipelines, and security fixes.
---

Release Date: December 31, 2026

Version: 1.14.0

## Highlights

* BladePipe now connects directly to [**OceanBase for Oracle 4.x**](../dataMigrationAndSync/datasource_func/ObForOracle/prepare_for_obo_4x.md) for incremental sync. You no longer need to deploy LogProxy.
* [**Operation history**](../operation/job_manage/create_job/create_operation_history_job.md) is now available for MySQL, PostgreSQL, and Oracle sources with StarRocks, Doris, or Kafka targets, and for MySQL-to-GreptimeDB jobs. BladePipe writes each insert, update, or delete as an `INSERT` containing the full row, the source position, and the operation type. Retries are idempotent, so you can audit individual changes and monitor risk in real time.

## New Pipelines

* **SQL Server > [Snowflake](../dataMigrationAndSync/datasource_func/Snowflake/privs_for_snowflake.md)**: Schema migration, full migration, incremental sync via CDC or scheduled scans, data verification, data correction, and DDL sync for adding, dropping, and modifying columns.
* **PostgreSQL > TiDB**: Schema migration, full migration, incremental sync, data verification, data correction, and DDL sync for adding and dropping columns, modifications, renames, and `TRUNCATE`.

## New Features

* Redis heartbeats now track read progress for each primary node. Job monitoring shows the replication backlog in bytes.
* You can now limit the read rate and set the buffer size for Redis replication connections. Monitoring shows the parsing queue length and time spent preventing replication loops.
* Redis clusters now support bidirectional sync. BladePipe preserves write order for transactions and related commands in the same hash slot.
* You can specify error keywords to skip unsupported Redis snapshot types and continue processing other keys.
* Dameng sources now support the `TOP_ORDER_OPT_FLAG` hint to speed up full scans. (Parameter: `topOrderOptHint`.)
* Dameng incremental sync now supports heartbeats without a heartbeat table.
* Snowflake targets can now reserve extra length or precision for character, binary, temporal, and `DECIMAL` columns when creating tables or adding or modifying columns. (Parameter: `reservedSize`, disabled by default.)
* New GreptimeDB writers use bounded batches and asynchronous writes to speed up full migration and incremental sync.
* IoTDB targets now activate device templates automatically and share template metadata across devices.
* Incremental rows from MySQL, PostgreSQL, and Oracle can now include the source position of each change.
* Oracle and PostgreSQL pipelines to StarRocks 3.5 and later now sync `COMMENT ON COLUMN` statements.
* You can now set `haHost` for GaussDB instances with thread pooling enabled.
* GaussDB sources now support `smalldatetime` and `datetime` columns.
* Apache Hudi can now connect to Hive Metastore (HMS) to discover and sync table schemas.
* Prometheus queries and metrics scraping now support HTTP Basic authentication and bearer tokens in both directions. Authentication is disabled by default.
* SQL Server sources can now retrieve the latest position in dynamic CDC table mode.
* You can now filter job parameters to show only performance settings.
* When building a Console package, BladePipe now checks the database upgrade history and blocks changes to previously released migrations.

## Improvements

* SAP HANA table-level CDC now scans across pages more efficiently, reducing replay of unrelated transactions in `PENDING_REPLAY` mode.
* Improved change stream filtering to reduce CPU usage on MongoDB and Amazon DocumentDB sources.
* When starting or resuming a Redis incremental job, you can now choose whether to copy existing data and preserve source database numbers.
* Improved primary discovery, failover, and resumption for Redis Sentinel and Redis Cluster. Connection timeouts now use the configured value in milliseconds.
* Redis full migration can now resume separately for each database and preserves key values, collection order, and expiration times.
* Redis verification and correction now run per database and detect missing keys and differences across multiple fields. Correction preserves target data for keys deleted from the source before correction began.
* Batched reads during the initial Redis snapshot now preserve every element of large keys and maintain write order.
* Redis incremental sync now filters out published messages by default and preserves the original expiration time for `SET KEEPTTL`.
* Full migration to MySQL-compatible targets now reuses connection pools across worker threads, preventing excessive connection counts.
* MySQL incremental imports and bidirectional sync can now merge writes by primary key in parallel for large single-table inserts and mixed DML. (Parameter: `KEY_IMPORT_OPTIMIZE`.)
* Reduced connection pool and metadata cache sizes to speed up dynamic device sync and lower memory usage on IoTDB targets.
* The Dameng DDL parser now handles common `MODIFY COLUMN`, `ADD COLUMN`, and `DROP COLUMN` statements during incremental sync.
* Improved Dameng incremental sync. For wide tables, performance improved by 50% and resource usage fell by 80%.
* Optimized ANTLR lexer caching and grammar prediction to significantly reduce Oracle DDL parsing time.
* Improved ANTLR parsing of column lists and identifiers to speed up DDL processing for wide views in MySQL, PolarDB for MySQL, PolarDB-X for MySQL, OceanBase for MySQL, and TiDB.
* PostgreSQL, KingbaseES, Vastbase, and TDSQL PostgreSQL now progressively increase the delay between empty WAL reads to reduce idle CPU usage.
* BladePipe now uses a common set of rules to determine which pipelines support data verification and correction. Added correction for pipelines such as Aurora MySQL, MariaDB, and OceanBase to MongoDB or DocumentDB. Removed the verification option from MongoDB and DocumentDB pipelines to Kafka.
* Improved locking during scheduling and job resizing. A uniqueness constraint on job assignments reduces the risk of deadlocks when jobs are attached or moved concurrently.
* Data correction checkpoints now advance only forward. Jobs report completion after all tables finish writing.
* You can now search for and select parameter names using partial matches.
* Streamlined datasource configuration during job creation by hiding irrelevant settings.
* Job creation now groups settings by feature and shows only those supported by the selected pipeline. You can configure features such as bidirectional sync and operation history before creating the job.
* Improved certificate hostname verification when the Console connects to Prometheus over HTTPS using private IP addresses or self-signed certificates.
* The Console HTTP client now redacts authentication headers and URL credentials in error logs.

## Bug Fixes

* [Security] Removed the Console's dependency on Actuator to prevent unauthorized access.
* [Security] Strengthened authorization for command forwarding to prevent remote code execution in the Console.
* [Security] Added job name validation to prevent remote code execution in the Console.
* [Security] Fixed the installation package check when submitting a Console upgrade to prevent remote code execution.
* [Security] Asynchronous tasks now verify that `consoleTaskId` belongs to `consoleJobId` to prevent unauthorized access to other jobs.
* [Security] Custom code APIs now verify that `pkgId` belongs to `dataJobId` to prevent unauthorized access to other jobs' packages.
* [Security] Disabled access to the registration API in private deployments.
* [Security] Fixed an issue where injecting `allowLoadLocalInfile` into a MySQL connection test could expose arbitrary files on the Sidecar host.
* [Security] Fixed Aviator expression injection in alert conditions that could allow remote code execution in the Console.
* [Security] Strengthened authorization for the API that retrieves Sidecar installation details.
* [Security] The log API now verifies that the requested step belongs to the specified job to prevent unauthorized access to other jobs' logs.
* [Security] Fixed insufficient authorization in `RdbMetaSchema` APIs that could allow access to other users' data.
* [Security] Strengthened authorization for forwarded log queries to prevent disclosure of `wsn` values.
* [Security] Strengthened authorization for messages forwarded between Consoles to prevent remote code execution.
* Fixed misaligned primary key indexes during deduplication in Snowflake incremental merges. Jobs involving empty tables and data correction jobs now finish correctly.
* Fixed a double time zone offset when writing `DATE` values to Snowflake and errors when retrying or verifying binary writes.
* Fixed skipped preflight checks during Snowflake job creation and unescaped database identifiers in DDL that switches databases.
* Fixed binding failures and inconsistent verification precision for `TIMESTAMP_TZ` and `TIMESTAMP_LTZ` on Snowflake targets.
* Snowflake verification no longer reports false mismatches when `BOOLEAN` values differ only in case.
* Fixed Snowflake DDL failures caused by appending `NOT NULL` directly to `SET DATA TYPE`. BladePipe now syncs changes to type, nullability, and comments in separate statements.
* Fixed Snowflake DDL prediction failures by adding parser support for table and column comments, `CLUSTER BY`, `ARRAY`, schema-qualified table renames, and `CURRENT_TIMESTAMP()`.
* Fixed Redshift jobs that could hang when filtering empty batches during full migration or dropping asynchronous checkpoint commits at the end of data correction.
* Fixed a hang in ClickHouse asynchronous writes (`ROW_BINARY_ASYNC`) when empty batches remained queued at the end of multi-table full migration or data correction.
* Fixed SAP HANA table-level CDC issues where older values could overwrite newer ones and deleted rows could reappear.
* Fixed MySQL transaction retries during incremental sync to prevent connection leaks, premature checkpoint advancement after disconnects, and partial commits when falling back to another write strategy.
* TDSQL-C MySQL and TDSQL MySQL now filter out invalid `DATETIME` and `TIMESTAMP` defaults when reading table metadata.
* Fixed a null pointer exception when incremental sync refreshed metadata after skipping unsupported column DDL.
* Fixed premature completion of data correction that could interrupt writes or lose data across multiple tables on Dameng, MySQL, PostgreSQL, Oracle, ClickHouse, MongoDB, and other sources. The fix also covers Oracle jobs that split one table into batches.
* Fixed schema migration failures when SAP HANA sources contain an unrecognized index type.
* Fixed bulk actions that had no effect in the data processing step for PostgreSQL sources.
* Fixed null pointer exceptions and stalled correction jobs when all mismatched source rows had been deleted or resumption skipped every row.
* Full migration of partitioned tables now resumes from the checkpoint instead of restarting the entire partition.
* When adding databases to a MySQL subscription, you can now select the same target database more than once for MySQL, SQL Server, and StarRocks targets.
* Fixed CSV writes during full migration and incremental sync from MySQL to StarRocks and Doris. SQL `NULL` values could become the string `null`, lose column delimiters, or cause a failure when calling `toString` on a null value.
* Fixed IoTDB connection pools ignoring the maximum connection count and wait timeout.
* Redis jobs no longer acknowledge an entire batch or advance the replication position when a command fails within a target transaction.
* Fixed login failures after changing the username for Redis and ElastiCache jobs and unintended username encryption when resaving older jobs.
* Fixed negative `TIME` values being altered during MySQL-to-MySQL full migration.
* Fixed negative `TIME` values being altered during MySQL-to-MongoDB full migration.
* Fixed exceptions when reading negative `TIME` values during full migration from PolarDB-X.
* Fixed lost minus signs for negative `TIME` values shorter than one hour during full migration from OceanBase.
* Fixed lost minus signs and read errors for negative `TIME` values on TiDB sources that could cause inconsistent data or prevent verification from finishing.
* Built-in data verification now detects differences in negative `TIME` values.
* Fixed Druid parsing errors that could skip changes in a single DDL statement affecting multiple columns during incremental sync from MySQL, Oracle, SQL Server, or Dameng.
* Fixed Stream Load failures for MySQL-to-StarRocks jobs with reserved words in column names. `VARBINARY` values now retain their original bytes.
* Fixed missing column delimiters for SQL `NULL` values in CSV writes during full migration and incremental sync from MySQL to StarRocks.
* Fixed missed changes when concurrent writes on TiDB sources caused the watermark to advance too early.
* Fixed stalled TiDB DDL when the logical TSO advanced within the same millisecond.
* Added validation for special characters in custom code filenames to prevent path traversal.
* Added validation for special characters in datasource IDs and security filenames to prevent path traversal.
* Console and Sidecar automatic upgrade connection tests now use the host and port supplied by the UI only in manual entry mode.
* Fixed inaccurate or negative totals for job memory allocated on a host when resizing jobs or scheduling and removing jobs concurrently.
* Corrected the Console metrics port for Prometheus in Kubernetes deployment templates from `8111` to `8084`.
* Fixed incorrect database mappings displayed after repeatedly switching source and target datasources during job creation.
* Fixed failures in expression-based jobs with mapping rules.
* Fixed an error in the asynchronous step that restores the original job's checkpoint when splitting a job.
