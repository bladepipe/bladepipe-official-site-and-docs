---
id: sync_cdc_cdc
title: SQL Server 增量表模式
description: 从 SQL Server 备库同步时使用静态 CDC。连接主库时，需要同步 DDL 选动态 CDC，表结构稳定且无需同步 DDL 选静态 CDC。
---

一个增量同步任务只能订阅一个源数据库中的表。创建任务时，根据源端和同步需求选择 **增量表模式**。

| 源端 | 同步需求 | 增量表模式 | 是否同步 DDL |
| --- | --- | --- | --- |
| 主库 | 需要同步表结构变更和新增列的数据 | **动态 CDC 表模式** | 是 |
| 主库 | 表结构稳定，只同步数据变更 | **静态 CDC 表模式** | 不同步 |
| [Always On 可读备库](sqlserver_always_on.md) | 从备库读取数据，减轻主库查询压力 | 仅支持 **静态 CDC 表模式** | 不同步 |

## 动态 CDC

CloudCanal 在主库上创建和切换捕获实例。同步账号需要源数据库的 [**db_owner** 角色](privs_for_sqlserver.md#动态-cdc-模式)。

- 只有将 **是否同步 DDL** 设为 **是**，任务才会在[源表结构变更](sqlserver_ddl.md)后自动切换捕获实例。
- 开启 DDL 同步时，**同一张表只能由一个任务订阅**。如果源表已有捕获实例，创建任务或将 **filterDDL** 改为 false 时，预检会提示重复订阅。
- 新增列时，任务按主键回查捕获实例切换期间发生变更的记录。**无主键表不支持回查**，切换期间写入的新列值可能无法同步。

## 静态 CDC

多个静态 CDC 任务可以共用同一个捕获实例。

如果动态 CDC 任务已开启 DDL 同步，**不要用静态 CDC 订阅同一张表**。动态 CDC 切换时可能停用静态捕获实例。

DBA 在主库上预先创建捕获实例后，可按[静态 CDC 权限说明](privs_for_sqlserver.md#static-cdc)为同步账号授权。

- <span id="rebuild-static-cdc" />源表新增列、删除列或修改列类型时，参见[源端表结构变更](sqlserver_ddl.md#static-cdc)。
- 需要调整多张表的增量同步起始时间时，参见[修改多个位点](update_multi_pos.mdx)。
