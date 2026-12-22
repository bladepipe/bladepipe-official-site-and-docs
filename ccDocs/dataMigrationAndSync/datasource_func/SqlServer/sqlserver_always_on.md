---
id: sqlserver_always_on
title: SQL Server 源端 Always On 备库配置
sidebar_label: SQL Server Always On 备库配置
description: 在主库配置静态 CDC，使用只读账号连接 Always On 可读备库，创建 CloudCanal 同步任务并验证增量数据。
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

从 SQL Server Always On 可读备库同步时，**仅支持静态 CDC**。主库捕获数据变更，Always On 将变更表同步到备库，CloudCanal 从备库读取数据。需要同步 DDL 时，[连接主库并选择动态 CDC](sync_cdc_mode.md)。

## 前置条件 {#prerequisites}

- 已配置 Always On 可用性组。本文直连备库实例，请将[可读辅助副本](https://learn.microsoft.com/zh-cn/sql/database-engine/availability-groups/windows/about-client-connection-access-to-availability-replicas-sql-server)设为 **是**，允许普通连接访问辅助数据库。
- 以下示例使用 SQL Server 身份验证，登录名为 cloudcanal，订阅表为 Sales.dbo.Orders。由 DBA 在 SQL Server Management Studio 中执行配置脚本。执行前请替换示例名称和密码占位符。

## 步骤 1 - 配置主备库登录名 {#configure-logins}

在主库实例上创建登录名。如果登录名已存在，直接查询 SID。

```sql
USE [master];
CREATE LOGIN [cloudcanal] WITH PASSWORD = N'<请替换为实际密码>',
    DEFAULT_DATABASE = [master];
GRANT CONNECT SQL TO [cloudcanal];
```

```sql
SELECT SUSER_SID(N'cloudcanal') AS login_sid;
```

如果备库实例上还没有该登录名，将 primary_login_sid 连同尖括号替换为上一步返回的完整十六进制值（含 0x 前缀），使用相同密码在备库实例上创建登录名。

```sql
USE [master];
CREATE LOGIN [cloudcanal] WITH PASSWORD = N'<请替换为实际密码>',
    SID = <primary_login_sid>,
    DEFAULT_DATABASE = [master];
GRANT CONNECT SQL TO [cloudcanal];
```

在备库实例上执行同一条 **SUSER_SID** 查询。确认主备库返回的 SID 一致。同名登录名的 SID 不一致时，先按[微软的登录名迁移说明](https://learn.microsoft.com/zh-cn/sql/database-engine/availability-groups/windows/logins-and-jobs-for-availability-group-databases)修正映射。

## 步骤 2 - 在主库启用静态 CDC {#setup-static-cdc}

由具有 **sysadmin** 角色的 DBA 在主库上创建数据库用户，并为数据库启用 CDC。

```sql
USE [Sales];
IF USER_ID(N'cloudcanal') IS NULL
    CREATE USER [cloudcanal] FOR LOGIN [cloudcanal];

IF (SELECT is_cdc_enabled FROM sys.databases WHERE database_id = DB_ID()) = 0
    EXEC sys.sp_cdc_enable_db;
GO
```

如果该表已有开启 DDL 同步的动态 CDC 任务，**不要创建静态捕获实例**。动态 CDC 切换实例时会停用同表的其他捕获实例。

填写源表信息，选择 **查询捕获实例**，在主库执行查询。例如，Sales.dbo.Orders 对应的静态捕获实例名为 Sales_dbo_Orders_cc_static。

- 未找到同名实例时，选择 **启用静态 CDC**，在主库执行生成的 SQL。
- 已有同名实例时，选择 **查询捕获列**，确认已包含要同步的列。

<SqlServerCdcGenerator purpose="standby" />

在主库授予同步账号读取权限。以下示例允许读取 dbo 和 cdc 下的所有表，无需给同步账号授予 **db_owner** 角色。

```sql
USE [Sales];
GRANT SELECT ON SCHEMA::[dbo] TO [cloudcanal];
GRANT SELECT ON SCHEMA::[cdc] TO [cloudcanal];
```

确认主库上的 SQL Server Agent 正常运行，并在主库监控 CDC 捕获和清理作业。

## 步骤 3 - 在备库验证读取权限 {#verify-secondary}

在[上一步](#setup-static-cdc)将 **操作** 切换为 **备库验证**，保留原来的数据库名、模式（Schema）和表名。等 Always On 同步完成后，用同步账号连接备库，执行生成的查询。

确认实例名与备库一致，updateability 为 READ_ONLY，且能查到对应的捕获实例。业务表和变更表的查询都应执行成功。尚未捕获到变更时，变更表可以为空。

## 步骤 4 - 创建并启动同步任务 {#start-sync}

1. 在 CloudCanal 中添加 SQL Server 源端数据源，填写上一步验证过的备库实例地址、SQL Server 端口和同步账号。
2. 创建增量同步任务，将 **增量表模式** 设为 **静态 CDC 表模式**，将 **是否同步 DDL** 设为 **不同步**。选择已配置静态 CDC 的表。
3. 取消勾选 **自动启动任务**，完成创建。
4. 进入任务详情页，点击 **功能列表** > **修改参数** > **源数据源配置**，核对以下参数。

   | 参数 | 配置值 | 说明 |
   | --- | --- | --- |
   | **dataCaptureMode** | CDC_STATIC | 确认任务使用静态 CDC |
   | **cdcAgentCheckEnabled** | false | 默认开启。备库上查不到主库的捕获作业时，检查会导致任务停止。关闭检查后仍需在主库监控作业 |
   | **dbHeartbeatMode** | CHECK_POS | 开启[源端心跳](open_sqlserver_heartbeat.md)后，保持默认值 CHECK_POS，无需创建心跳表 |

5. 点击 **生效配置**，再点击 **启动**。

## 步骤 5 - 验证增量同步 {#verify-sync}

1. 任务进入增量阶段后，在主库更新一条有主键的测试记录，记下主键和修改后的值。
2. 在备库按主键查询源表，确认能读到新值。
3. 在目标端用同一主键查询，核对同步结果。

发生[主备切换](https://learn.microsoft.com/zh-cn/sql/database-engine/availability-groups/windows/replicate-track-change-data-capture-always-on-availability)后，确认任务仍连接可读备库。未使用事务复制时，在新主库创建或重新启用 CDC 捕获和清理作业，并停用旧主库的对应作业。
