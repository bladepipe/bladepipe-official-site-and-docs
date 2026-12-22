---
id:  open_sqlserver_heartbeat
title: 打开 SQL Server 源端心跳
description: 数据同步任务增量阶段，如果源端数据长时间没有变更，页面会提示延迟增加，可以开启心跳功能，让页面正确显示延迟时间
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

源端长时间没有写入时，任务页面显示的延迟可能持续增加。开启源端心跳后，CloudCanal 会定期生成心跳事件，更新延迟时间。

源端心跳默认关闭。开启后，**dbHeartbeatMode** 默认为 **CHECK_POS**。

- **CHECK_POS** 无需创建心跳表。从可读备库同步时，使用此模式。
- **SEND_SQL** 定期更新主库的心跳表，需要写入权限。

使用 **CHECK_POS** 时，动态 CDC 根据源库时间生成心跳，静态 CDC 使用 Worker 最近一次未读到新变更的时间。保持 Worker 与源库时钟同步，避免延迟显示不准确。

## 前置条件

- CloudCanal 版本 >= 5.3.0.0。
- 不同模式下，账号所需权限不同：

<Tabs groupId="sqlserver-heartbeat-mode">
  <TabItem value="CHECK_POS" label="CHECK_POS 模式（默认）" default>
   - 源端数据源账号需要具有 **SELECT** 权限。
  </TabItem>
  <TabItem value="SEND_SQL" label="SEND_SQL 模式">
   - 源端数据源账号需要具有 **UPDATE** 权限。
   - 源端数据源账号需要具有 **db_owner** 角色（如果需要自动启用 CDC）。
  </TabItem>
</Tabs>


## 操作步骤

<Tabs groupId="sqlserver-heartbeat-mode">
  <TabItem value="CHECK_POS" label="CHECK_POS 模式（默认）" default>

1. 进入任务详情页，点击 **功能列表** > **修改参数**。
2. 选择 **源数据源配置** 页签，按下表设置参数。

   | 参数 | 配置值 | 说明 |
   | --- | --- | --- |
   | **dbHeartbeatEnable** | true | 开启源端心跳 |
   | **dbHeartbeatMode** | CHECK_POS | 默认模式，无需创建心跳表 |

3. 在右上角点击 **生效配置**。

  </TabItem>
  <TabItem value="SEND_SQL" label="SEND_SQL 模式">

1. 在主库创建心跳表并插入一条记录。以下示例使用 cc_test_db 数据库中的 dbo.cc_hb_tab 表。
    ```sql
    USE [cc_test_db];
    CREATE TABLE [dbo].[cc_hb_tab] (
        [gmt_modified] datetime NULL
    );

    INSERT INTO [dbo].[cc_hb_tab] ([gmt_modified]) VALUES (CURRENT_TIMESTAMP);
    ```
2. 在任务详情页，点击 **功能列表** > **修改参数** > **源数据源配置**，查看 **dataCaptureMode**。
   - CDC_DYNAMIC 对应 **动态 CDC**。同步账号具有 **db_owner** 角色且 **dbHeartBeatCdcAutoInit** 为 true 时，跳过第 3 步。
   - CDC_STATIC 对应 **静态 CDC**。任务按业务表扫描进度生成心跳，无需手动启用心跳表 CDC，跳到第 4 步。
3. 填写心跳表信息，将 **CDC 模式** 设为 **动态 CDC**，在主库执行生成的 SQL。

   <SqlServerCdcGenerator purpose="heartbeat" />

4. 进入任务详情页，点击 **功能列表** > **修改参数**。
5. 选择 **源数据源配置** 页签，按下表设置参数。

   | 参数 | 配置值 | 说明 |
   | --- | --- | --- |
   | **dbHeartbeatEnable** | true | 开启源端心跳 |
   | **dbHeartbeatMode** | SEND_SQL | 定期更新源端心跳表 |
   | **dbHeartbeatTable** | [dbo].[cc_hb_tab] | 填写实际的心跳表路径，格式为 [模式名].[表名] |
   | **dbHeartbeatIntervalSec** | 30 | 心跳表更新间隔，单位为秒。默认 30，取值为 3 到 600 的整数 |

6. 在右上角点击 **生效配置**。
  </TabItem>
</Tabs>

