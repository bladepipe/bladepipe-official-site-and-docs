---
id: create_operation_history_job
title: 操作历史任务
description: 将数据库增量行变更作为操作历史写入目标数据库。
---

## 简述

CloudCanal 将每条增量行变更作为一条历史记录写入目标端，并记录源端行位点和原始操作。

源端插入和更新操作记录为变更后的数据，而删除操作则记录为删除前的数据。

## 支持的链路

| 源端         | 目标端 |
|------------| --- |
| MySQL      | StarRocks、Doris、GreptimeDB、Kafka |
| PostgreSQL | StarRocks、Doris、Kafka |
| Oracle | StarRocks、Doris、Kafka |

## 操作步骤

1. **同步任务** > **创建任务**，选择源端和目标端数据库，点击下一步。
2. **功能配置** 选择 **增量同步**，关闭 **全量初始化**，展开 **操作历史** 分组并开启以下开关，点击下一步。

   | 配置项 | 说明 |
   | --- | --- |
   | **增量事件带位点**（increRecordWithPos） | 开启，增量事件携带源端位点信息 |
   | **历史操作写入**（historyApply，如有） | 开启，按追加方式写入操作历史记录 |

3. **表&action过滤** 中选择表，并通过 **操作黑名单** 过滤 TRUNCATE TABLE 、DROP TABLE，建议通过产品自动建表（需加额外列），点击下一步。
4. **数据处理** 中点击 **操作** > **虚拟列**，为每张表添加 change_id 和 src_op ，并通过 **操作** > **目标主键** 将 change_id 设置为目标主键。点击下一步。

   | 示例列名 | 虚拟列规则 | 内容                     |
   | --- | --- |------------------------|
   | change_id | **源端增量行位点**（SRC_INCRE_RECORD_POS） | 数据位点，如 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:320:0 |
   | src_op | **源端变更操作**（SRC_OP） | INSERT、UPDATE 或 DELETE |
   | change_ts | **源端变更时间**（SRC_INCRE_RECORD_TS） | 源端事件时间戳（目标端为 GreptimeDB 时必填） |
   
   :::info
   - Kafka 消息自带源端操作类型，所以可不添加 src_op 字段。
   - 目标端为 GreptimeDB 时，需额外添加 **源端变更时间**（SRC_INCRE_RECORD_TS）虚拟列，并通过 **操作** > **设置时间索引** 将其设为时间索引。
   :::

5. **创建确认** 检查配置并提交任务，等待任务自动启动即可。

## 效果示例

将 MySQL 的 orders 表映射到 StarRocks 的 orders_history 。任务启动后，在 MySQL 执行以下操作。

```sql
INSERT INTO orders (id, status) VALUES (1001, 'CREATED');
UPDATE orders SET status = 'PAID' WHERE id = 1001;
DELETE FROM orders WHERE id = 1001;
```

目标表保留三条记录。下表中的位点为示例值。

| **change_id**                                               | **id** | **status** | **src_op** |
|-------------------------------------------------------------|--------|------------|------------|
| 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:320:0 | 1001   | CREATED    | INSERT     |
| 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:720:0 | 1001   | PAID       | UPDATE     |
| 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:1120:0 | 1001   | PAID       | DELETE     |
