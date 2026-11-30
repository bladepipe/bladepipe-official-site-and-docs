---
id: rn-bladepipe-1-13-0
title: BladePipe 1.13.0
description: BladePipe 1.13.0 adds custom message parsing and new database pipelines, improves Binlog filtering, and includes security updates and sync fixes.
---

Release Date: November 27, 2026

Version: 1.13.0

## Highlights

* **Custom code can now parse messages in any format** and supply database and table metadata for sync to structured databases.
* Binlog row events for unsubscribed tables are now filtered earlier for MySQL, PolarDB for MySQL, PolarDB-X for MySQL, TDSQL-C MySQL, and OceanBase for MySQL in Binlog mode, significantly **reducing parsing overhead and memory allocations**.
* Updated the JDK in Docker installation packages to 17.0.21 to address CVE-2026-114938.

## New Pipelines

* **SQL Server > Dameng / ClickHouse**: Schema migration, full migration, and incremental sync.
* **SQL Server > Paimon**: Schema migration, full migration, incremental sync, data verification, and data correction.
* **Kafka > Apache IoTDB**: Data sync to IoTDB 1.x in Tree mode, using the original message format and custom code to parse messages (`CcMqOriginMsgProcessorV2`).
* **MySQL / SQL Server / GaussDB > Apache Hudi**: Schema migration, full migration, incremental sync, data verification, data correction, and DDL sync for adding, modifying, and renaming columns.
* **MongoDB > Apache Hudi**: Full migration and incremental sync.
* **TDSQL PostgreSQL > OceanBase for MySQL**: Schema migration, full migration, incremental sync, data verification, data correction, and DDL sync for adding and dropping columns, modifications, renames, and `TRUNCATE`.
* **TDSQL PostgreSQL > Kafka**: Full migration and incremental sync.
* **Db2 > OceanBase for MySQL**: Schema migration, full migration, incremental sync, and data verification.

## New Features

* MySQL-to-OceanBase sync now supports expression-based subscriptions.
* MySQL-to-MySQL schema migration now supports generated and virtual columns on the source.
* MySQL-to-Snowflake jobs with expression-based subscriptions now support syncing table creation and deletion, and can continue writing after a table is recreated with the same name.
* Foreign key checks can now be disabled on MySQL, OceanBase for MySQL, PolarDB for MySQL, PolarDB-X, PostgreSQL, TiDB, KingbaseES, and GaussDB targets. (Parameter: `disableForeignKeyChecks`.)
* Added support for TDSQL PostgreSQL databases in Oracle compatibility mode.
* StarRocks and Doris targets now automatically skip duplicate column additions, such as when DDL from multiple sharded tables is synced to the same target table.
* TiDB sources and targets now support configuring the JDBC connection time zone. (Parameter: `connectTimeZone`; default: `Asia/Shanghai`.)
* OceanBase for MySQL sources and targets now support strong typing for better type compatibility.
* Oracle-to-OceanBase for MySQL jobs in strong typing mode now support `BLOB` and `CLOB` values during full migration and incremental sync.
* Oracle sources now provide an option to enable LOB sync in LogMiner advanced settings. It is disabled by default.
* MongoDB and DocumentDB datasources can now be added using TLS authentication.
* SQL Server sources now support retrieving the latest position.
* Data transformation now supports MD5, SHA-256, and SM3 hashing, such as `return @fun.str.sha256(@params['phone'])`.
* OpenAPI now supports querying, uploading, and activating custom code packages for jobs.
* OpenAPI now supports creating jobs with custom code packages.
* DDL sync logs across the pipeline are now also routed to `ddl_history.log`. The log viewer can display and download this file.

## Improvements

* Improved sync of types specific to TDSQL PostgreSQL Oracle compatibility mode to Oracle, StarRocks, Doris, and SelectDB.
* Improved conflict handling in the MySQL-family SQL generator and unified the batch insert interface.
* When automatically creating tables or adding columns in Snowflake, `DECIMAL` columns now reserve eight decimal places by default while preserving the source column's integer range and decimal precision.
* OceanBase for MySQL incremental sync monitoring now includes source throughput charts for each processing stage.
* Optimized dependencies to reduce datasource plugin sizes by an average of 3 MB each.
* Console audit logs are now retained for 90 days by default. Other log types default to 30 days.
* Improved periodic configuration fetching in Sidecar. Job configurations are now fully refreshed only at startup, reducing communication traffic and metadata database load for systems with large numbers of jobs.

## Bug Fixes

* Fixed the data verification concurrency setting `writeParallel` not taking effect on StarRocks, Doris, SelectDB, ClickHouse, TDSQL-C MySQL, and TDSQL MySQL targets.
* Fixed the first batch of incremental data using outdated column definitions after column changes in MySQL-to-Snowflake sync. Values for newly added columns can now be written immediately.
* Fixed parsing errors for `datetime` and `time` types with fractional precision in regular MySQL functional indexes.
* Fixed parsing errors for `ARRAY` in MySQL multi-valued indexes using `CAST(... AS UNSIGNED ARRAY)` and `CAST(... AS CHAR(64) ARRAY)`.
* Fixed MySQL target connection time zone settings not taking effect, which caused offsets when writing `TIMESTAMP` values.
* Fixed incremental jobs stopping because the MySQL ANTLR parser did not support `TIME` literals.
* Fixed Snowflake database and schema creation failing with an unsupported-operation error when they needed to be created.
* Fixed Snowflake metadata queries not using the Warehouse and Role configured for the datasource.
* Fixed type mismatches when writing JSON to Snowflake `VARIANT` columns during full migration and incremental sync.
* Fixed false positives caused by numeric formatting and missed high-precision numeric differences during JSON data verification on Doris and StarRocks targets, including when JSON is mapped to text columns.
* Fixed false-positive verification results for `DATE` columns on Doris and StarRocks targets caused by historical daylight saving time rules.
* Fixed data overflow caused by mapping zero-scale `DECIMAL` columns to `Int64` during schema migration to ClickHouse.
* Fixed failures when writing numeric primary keys during strongly typed full migration from Oracle to OceanBase for MySQL.
* Fixed time zone offsets when reading strongly typed `TIMESTAMP` values from OceanBase for MySQL in LogProxy mode during incremental sync.
* Fixed missed `BINARY` and `VARBINARY` differences and false-positive cross-time-zone `DATETIME` differences during strongly typed verification on OceanBase for MySQL targets.
* Fixed target time zone settings not taking effect when writing `TIMESTAMP` values to TiDB during regular full migration and strongly typed jobs.
* Fixed TiDB operations ignoring datasource SSL settings when testing connections, reading character sets, querying versions, and counting tables.
* Fixed false positives when verifying strongly typed `BIT` values against numeric columns and `TIME` values against `VARCHAR` columns on StarRocks targets.
* Fixed HANA table-level CDC reads not excluding blocklisted columns.
* Fixed incorrect detection of `GRAPHIC` and `VARGRAPHIC` types during Db2 incremental sync, which caused repeated metadata refreshes and eventual job termination.
* Fixed Binlog decoding failures caused by MariaDB UCA 14.0 character set identifiers.
* Fixed JSON value conversion errors after replaying table creation DDL during MariaDB incremental sync.
* Fixed schema migration not running for newly added expressions when modifying subscriptions in expression-based jobs.
* Fixed inconsistencies between job status and state machine progress when starting or restarting jobs during initialization. The initialization trigger now handles both startup and stage transitions.
* Fixed inconsistent status checks and updates when job stop, restart, rerun, deletion, and background lifecycle operations ran concurrently. Lifecycle checks now also include unfinished scheduling and completion-handling tasks.
* Fixed parent jobs activating verification sub-jobs before rerun preparation finished. Jobs are now activated according to their automatic startup settings after preparation completes.
* Fixed stale rerun handlers reactivating the state machine after a job was deleted, its rerun was cancelled, or a new background task was associated with it.
* Fixed cancelled jobs starting subsequent sub-jobs and execution threads overwriting terminal statuses when cancellation overlapped with sub-job execution. Retry, skip, and cancellation operations now check status while holding a lock.
* Fixed parent jobs overwriting the current status of verification sub-jobs with stale status values when triggering them. Updates are now conditional on the original status.
* Fixed the original scheduled trigger time not being restored when rerunning a one-time scheduled full migration job.
* Fixed generic English exceptions when a state machine was missing during startup or restart, or when a job had been deleted before a rerun. These cases now use shared error codes with Chinese and English messages.
* Fixed asynchronous RSocket requests between Console and Sidecar waiting until timeout after a send failure or connection closure. Pending asynchronous request records and subscriptions are now cleaned up when requests end, and thread interrupt status is preserved.
* Fixed concurrent Sidecar heartbeat writes creating duplicate records and causing single-record query errors.
* Fixed unsupported columns being selected in the data processing step when creating a similar job with target table recreation enabled.
* Fixed partition migration settings not taking effect when creating jobs through OpenAPI.
