---
id: sqlserver_ddl
title: SQL Server 源端表结构变更
description: 介绍 SQL Server 动态 CDC 和静态 CDC 任务如何处理新增列、删除列和列类型变更，以及如何重建静态 CDC 捕获实例。
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

源表结构变更时，先确认任务的[增量表模式](sync_cdc_mode.md)和 **是否同步 DDL**。从 Always On 可读备库同步时，按[静态 CDC](#static-cdc)处理。

## 动态 CDC

任务已开启 DDL 同步，且当前链路支持该变更时，在主库执行 DDL 即可。CloudCanal 自动切换捕获实例。

以新增列为例，待目标表出现新列后，更新源表一条记录，按主键核对目标端的新列值。

各链路支持的 DDL 不同。例如，SQL Server 到 SQL Server 支持新增列和删除列。修改列类型或长度前，需单独确认目标表能否写入变更后的数据。

## 静态 CDC {#static-cdc}

静态 CDC 不会自动切换捕获实例。即使任务已同步 DDL，原捕获实例也不会记录新增列的值。

目标端为关系型数据库时，按任务配置处理表结构变更。

- **是否同步 DDL** 设为 **不同步** 时，分别修改源表和目标表。
- 已开启 DDL 同步时，先核对目标表，跳过已完成的变更。

### 新增列 {#rebuild-static-cdc}

:::warning
重建捕获实例会删除原变更表及其历史记录。原实例设置了捕获列清单或访问角色时，由 DBA 调整重建 SQL，保留原配置并加入新列。
:::

1. **暂停写入源表**。等所有相关任务追平后，逐个[修改订阅](../../../operation/job_manage/job_op/edit_job.md)，移除该表。
2. 在主库为源表新增列，并在目标表添加对应列。已添加的列可跳过。
3. 填写源表信息，选择 **查询捕获实例**，在主库执行查询。核对实例名后，选择 **重建静态 CDC**，由 DBA 在主库执行生成的 SQL。

   <SqlServerCdcGenerator purpose="rebuild" />

4. 选择 **查询捕获列**，在任务连接的主库或备库执行查询，确认该捕获实例已包含新列。
5. 在每个任务中重新订阅该表，选中新列，核对列映射并勾选 **全量数据初始化**，同步已有数据。
6. 等所有任务进入增量阶段后，**恢复写入**，核对目标端的新列值。

### 删除列

1. 在所有订阅该列的任务中[修改订阅](../../../operation/job_manage/job_op/edit_job.md)，取消勾选该列。
2. 如果目标表保留该列，确认插入新记录时可以省略该列。
3. 在主库上删除源表中的该列。CDC 变更表仍保留该列，后续变更记录中该列的值为 NULL。

### 修改列类型或长度

1. 确认目标列能容纳变更后的数据。例如，源列长度要从 50 扩到 100 时，先将目标列长度扩到至少 100。
2. 在主库上修改源列的类型或长度。SQL Server 会将源列的类型变更应用到 [CDC 变更表](https://learn.microsoft.com/zh-cn/sql/relational-databases/track-changes/about-change-data-capture-sql-server)。
3. 在源表写入测试数据，核对目标端的值是否完整。扩列时，测试值的长度应超过原上限。
