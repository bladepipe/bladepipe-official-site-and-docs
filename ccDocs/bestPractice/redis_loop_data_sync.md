---
id: redis_loop_data_sync
description: 本文主要介绍如何使用 CloudCanal 快速构建 Redis 双向同步任务
title: Redis 双向数据同步
---

## 同步方式

用两个增量任务连接 Redis A 和 B。正向任务先用 A 的快照初始化空的 B，再同步后续写入。反向任务只同步 B 的新增变更。

两个任务都要开启防循环。默认模式 **TX_SIGN** 在写入事务中加入标记，对向任务识别标记后会跳过该事务，避免把数据写回原端。

## 操作示例

### 准备 CloudCanal
- 下载安装 [CloudCanal 私有部署版本](https://www.clougence.com?src=cc-doc-redis-bidirection-sync)

### 添加数据源
在 **数据源管理** 中点击 **添加数据源**，分别添加两个 Redis 实例。为它们填写不同的描述，方便区分同步方向。

  ![redis_loop_ds](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/12.png)

### 创建正向同步任务
- 在 **任务管理** 中点击 **新建任务**。
- 选择 A 作为源端，选择空的 B 作为目标端。
- 在 **高级配置** 中，将 **是否开启防循环** 设为 **是**，将 **跳过 RDB 快照** 设为 **否**。

  ![redis_loop_create_1](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/13.png)

- 点击 **下一步**，选择 **增量同步**。在 **高级配置** 中关闭 **自动启动任务**。

  ![redis_loop_create_2](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/14.png)

- 按向导完成配置，确认创建后手动启动正向任务。等快照初始化完成、任务进入增量同步后，再创建反向任务。

  ![redis_loop_forward_job](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/15.png)

### 创建反向同步任务
- 在 **任务管理** 中点击 **新建任务**。
- 选择 B 作为源端，选择 A 作为目标端。
- 在 **高级配置** 中，将 **是否开启防循环** 和 **跳过 RDB 快照** 都设为 **是**。

  ![redis_loop_create_reverse_1](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/16.png)

- 点击 **下一步**，选择 **增量同步**。在 **高级配置** 中关闭 **自动启动任务**。

  ![redis_loop_create_reverse_2](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/17.png)

- 按向导完成配置，确认创建后手动启动反向任务。确认两个任务都在运行。

  ![redis_loop_reverse_job](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/18.png)

### 验证双向同步

先在 A 写入一个测试键，确认 B 上的值相同。再在 B 写入另一个测试键，回到 A 核对。两次写入间隔一段时间，便于对照监控图。

在 A 写入时，正向任务的目标端 DML 出现峰值。

  ![redis_loop_forward_gen_data_src](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/19.png)

在 B 写入时，反向任务的目标端 DML 才出现峰值。

  ![redis_loop_reverse_gen_data_src](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/20.png)

本例在两端执行 **INFO keyspace**，DB 0 都有 521 个键。键数相同不能证明键值一致。

- A

  ![redis_loop_src_final](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/10.png)

- B

  ![redis_loop_dst_final](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/11.png)

## 常见问题

### 反向任务为什么要跳过 RDB 快照？

避免快照中的旧数据覆盖对端的新数据。如果 Redis 无法从原位点续传，任务会告警并从新快照的位点继续同步，中间的命令不会补发。
