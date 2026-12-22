---
id: create_operation_history_job
title: Operation History
description: Write incremental database row changes to the target database as operation history.
---

## Overview

CloudCanal writes each incremental row change to the target as a history record, capturing the source row position and the original operation.

For source inserts and updates, the history record contains the row after the change. For deletes, it contains the row before deletion.

## Supported Source and Target

| Source     | Target |
|------------| --- |
| MySQL      | StarRocks, Doris, GreptimeDB, Kafka |
| PostgreSQL | StarRocks, Doris, Kafka |
| Oracle | StarRocks, Doris, Kafka |

## Procedure

1. Go to **DataJob** > **Create DataJob**. Select the source and target databases, then click **Next**.
2. In **DataJob**, select **Incremental**, turn off **Initial Load**, expand the **Operation History** group, and enable the following switches. Click **Next**.

   | Option | Description |
   | --- | --- |
   | **Include Source Position in Incremental Events** (increRecordWithPos) | Enable to include source position metadata in incremental events |
   | **Write Operation History** (historyApply, if available) | Enable to append operation history records to the target |

3. In **Tables**, select the tables and use **Action Blacklist** to filter out TRUNCATE TABLE and DROP TABLE. We recommend letting CloudCanal create the tables automatically because they need additional columns. Click **Next**.
4. In **Data Processing**, click **Operation** > **Set Virtual Column** and add change_id and src_op to each table. Use **Operation** > **Target Primarykey** to set change_id as the target primary key. Click **Next**.

   | Example column | Virtual column rule | Value |
   | --- | --- | --- |
   | change_id | **Source Incremental Row Position** (SRC_INCRE_RECORD_POS) | Source position, such as 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:320:0 |
   | src_op | **Source Operation** (SRC_OP) | INSERT, UPDATE, or DELETE |
   | change_ts | **Source Change Time** (SRC_INCRE_RECORD_TS) | Source event timestamp (required when the target is GreptimeDB) |

   :::info
   - Kafka messages include the source operation type, so it is not necessary to add src_op.
   - When the target is GreptimeDB, you must also add a **Source Change Time** (SRC_INCRE_RECORD_TS) virtual column and configure it via **Operation** > **Set TimeIndex**.
   :::

5. In **Creation**, review the configuration and submit the DataJob. Wait for the DataJob to start automatically.

## Example

Map the MySQL orders table to orders_history in StarRocks. After the DataJob starts, run the following statements in MySQL.

```sql
INSERT INTO orders (id, status) VALUES (1001, 'CREATED');
UPDATE orders SET status = 'PAID' WHERE id = 1001;
DELETE FROM orders WHERE id = 1001;
```

The target table retains three records. The positions shown below are examples.

| **change_id**                                                 | **id** | **status** | **src_op** |
|---------------------------------------------------------------|--------|------------|------------|
| 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:320:0   | 1001   | CREATED    | INSERT     |
| 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:720:0   | 1001   | PAID       | UPDATE     |
| 24bc7850-2c16-11ef-bd73-0242ac120002:mysql-bin.000001:1120:0  | 1001   | PAID       | DELETE     |
