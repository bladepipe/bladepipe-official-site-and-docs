---
id: privs_for_sqlserver
title: SQL Server 需要的权限
description: 为 CloudCanal 创建 SQL Server 同步账号，按源端 CDC 模式和目标端操作授予权限。
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

## 账号创建

已有专用登录名时跳过本节。新建登录名时，先将密码占位符替换为符合实例密码策略的密码。

```sql
USE [master];
CREATE LOGIN [cloudcanal] WITH PASSWORD = N'<请替换为实际密码>',
    DEFAULT_DATABASE = [master];
GRANT CONNECT SQL TO [cloudcanal];
```

## 作为源端 {#作为源端权限}

先[选择 CDC 模式](sync_cdc_mode.md)。如果连接备库，直接按 [SQL Server 源端 Always On 备库配置](sqlserver_always_on.md)操作。

### 创建数据库用户并启用 CDC

以 Sales 为例，由具备 **sysadmin** 角色的 DBA 在主库上执行以下 SQL。

```sql
USE [Sales];
IF USER_ID(N'cloudcanal') IS NULL
    CREATE USER [cloudcanal] FOR LOGIN [cloudcanal];

IF (SELECT is_cdc_enabled FROM sys.databases WHERE database_id = DB_ID()) = 0
    EXEC sys.sp_cdc_enable_db;
GO
```

### 动态 CDC 模式

授予同步账号 **db_owner** 角色，以便 CloudCanal 创建和切换捕获实例。

```sql
USE [Sales];
ALTER ROLE [db_owner] ADD MEMBER [cloudcanal];
```

### 静态 CDC 模式 {#static-cdc}

连接主库且同步账号已有 **db_owner** 角色时，CloudCanal 可以自动启用表级 CDC。使用只读账号时，由 DBA 在主库上执行以下操作。

如果该表已有开启 DDL 同步的动态 CDC 任务，**不要创建静态捕获实例**。动态 CDC 切换实例时会停用同表的其他捕获实例。

填写源表信息，选择 **查询捕获实例**，在主库执行查询。例如，Sales.dbo.Orders 对应的静态[捕获实例](https://learn.microsoft.com/zh-cn/sql/relational-databases/system-stored-procedures/sys-sp-cdc-enable-table-transact-sql)名为 Sales_dbo_Orders_cc_static。

- 未找到同名实例时，选择 **启用静态 CDC**，在主库执行生成的 SQL。
- 已有同名实例时，选择 **查询捕获列**，确认已包含要同步的列。

<SqlServerCdcGenerator purpose="enable" />

授予同步账号读取权限。以下示例允许读取 dbo 和 cdc 两个模式（Schema）下的所有表。

```sql
USE [Sales];
GRANT SELECT ON SCHEMA::[dbo] TO [cloudcanal];
GRANT SELECT ON SCHEMA::[cdc] TO [cloudcanal];
```

**cdcAgentCheckEnabled** 默认开启。由 DBA 在主库实例上授予同步账号查询 CDC 作业状态的权限。

```sql
USE [msdb];
IF USER_ID(N'cloudcanal') IS NULL
    CREATE USER [cloudcanal] FOR LOGIN [cloudcanal];
GRANT SELECT ON OBJECT::[dbo].[sysjobs] TO [cloudcanal];
GRANT SELECT ON OBJECT::[dbo].[sysjobactivity] TO [cloudcanal];
```

## 作为对端

同步账号已有目标数据库的 **db_owner** 角色时，跳过本节。

将 your_target_db 和 my_schema 替换为目标数据库名和模式名。涉及多个模式时，分别执行每个模式的授权语句。

### 写入数据

```sql
USE [your_target_db];
IF USER_ID(N'cloudcanal') IS NULL
    CREATE USER [cloudcanal] FOR LOGIN [cloudcanal];
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::[my_schema] TO [cloudcanal];
```

### 迁移表结构

需要创建目标表时，额外授予数据库的 **CREATE TABLE** 权限和目标模式的 **ALTER** 权限。

```sql
USE [your_target_db];
GRANT CREATE TABLE TO [cloudcanal];
GRANT ALTER ON SCHEMA::[my_schema] TO [cloudcanal];
```
