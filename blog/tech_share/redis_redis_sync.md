---
id: redis_redis_sync
description: Sync Redis data seamlessly with BladePipe’s no-code, intuitive interface. Even non-developers can set up Redis-to-Redis replication in just a few clicks.
title: Sync Data from Redis to Redis - A No-code Intuitive Way
date: 2025-02-18
authors: junyu 
tags:
  - tutorials
image: /img/blog/tutorials/redis_redis_sync.png 
---

## Overview

[Redis](/connector/redis/) is an open-source, in-memory database for key-value pairs and data structure store. It is commonly used for caching, real-time data processing, and distributed locking. It supports persistence, master-slave replication, and high-availability, suitable for use cases requiring high-concurrency and low-latency.

In this tutorial, we depicts a no-code intuitive way to sync data from Redis to Redis using [BladePipe](https://www.bladepipe.com). With BladePipe, even a non-developer can finish Redis data replication in a few clicks.

## Principle

BladePipe realizes Redis-Redis data sync based on Redis PSYNC command. 

1. BladePipe establishes a Socket connection with a source Redis Master.
2. BladePipe sends an Auth command (if any).
3. BladePipe sends **PSYNC** commands to Redis Master, disguised as a **Redis Slave** node.
4. The Redis Master node continuously pushes **binary streams** to the Redis Slave node disguised by BladePipe.
5. BladePipe parses the binary streams into a Redis command and sends it to the target Redis for execution.

![redis_redis_sync_1](../assets/blog/tech_share/redis_redis_sync/redis_redis_sync_1.png)

## Limitation
For managed Redis, check that the source endpoint and account allow **PSYNC**. Some proxies block this command.


## Procedure

### Step 1: Install BladePipe

Follow the instructions in [Install Worker (Docker)](https://www.bladepipe.com/docs/productOP/byoc/installation/install_worker_docker/) or [Install Worker (Binary)](https://www.bladepipe.com/docs/productOP/byoc/installation/install_worker_binary/) to download and install a BladePipe Worker.

### Step 2: Add DataSources

1. Log in to the [BladePipe Cloud](https://cloud.bladepipe.com).
2. Click **DataSource** > **Add DataSource**.
3. Select the source and target DataSource type, and fill out the setup form respectively.
![](../assets/blog/tech_share/redis_redis_sync/redis_redis_1.png)

### Step 3: Create a DataJob

1. Click **DataJob** > [**Create DataJob**](https://www.bladepipe.com/docs/operation/job_manage/create_job/create_full_incre_task/).
2. Select the source and target DataSources, and click **Test Connection** to ensure the connection to the source and target DataSources are both successful.
3. In the source **Advanced** settings, set **Skip RDB Snapshot** to **No**. The example uses DB 0 on the target. To keep the source DB indexes, set **Write to Same DB Index** to **Yes**.
    
   :::info
   The target must have the corresponding databases when **Write to Same DB Index** is enabled.
   :::

   ![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/2.png)

4. Click **Next** and select **Incremental**. In this example, **Start Automatically** is off.

    ![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/3.png)


5. Confirm the DataJob creation.
   
   :::info
   The DataJob creation process involves several steps. Click **Sync Settings** > [**ConsoleJob**](https://www.bladepipe.com/docs/operation/job_setting/console_job_manage/), find the DataJob creation record, and click **Details** to view it.

   The DataJob creation with a source Redis instance includes the following steps:
    - Allocation of DataJobs to BladePipe Workers
    - Creation of DataJob FSM (Finite State Machine)
    - Completion of DataJob creation
   :::

6. Start the DataJob manually. BladePipe runs the following steps.
   - **Initial snapshot**. The incremental DataJob loads the source RDB snapshot into the target.
   - **Incremental sync**. The DataJob applies subsequent commands to the target.
  
   ![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/4.png)
