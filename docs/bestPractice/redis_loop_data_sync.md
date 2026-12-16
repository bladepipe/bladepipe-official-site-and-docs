---
id: redis_loop_data_sync
description: Configure two Redis DataJobs and verify that writes replicate in both directions without looping.
title: Redis Two-Way Sync
image: https://www.cloudcanalx.com/us/_nuxt/redis_Bidirectional.8c731420.png
---

## Overview

Create two incremental DataJobs between Redis instances A and B. The forward DataJob initializes an empty B from a snapshot of A. The reverse DataJob sends subsequent changes from B to A.

Enable loop prevention in both directions. The default mode, **TX_SIGN**, marks each replicated transaction so the other DataJob can skip it.

## Procedure

### Step 1: Install a BladePipe Worker

Follow [Install Worker (Docker)](https://www.bladepipe.com/docs/productOP/byoc/installation/install_worker_docker/).

### Step 2: Add DataSources

In [BladePipe Cloud](https://cloud.bladepipe.com/), click **DataSource** > **Add DataSource**. Add both Redis instances and give them distinct descriptions.

  ![redis_loop_ds](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/1.png)

### Step 3: Create Forward DataJob
1. Click **DataJob** > **Create DataJob**.
2. Choose A as the source and an empty B as the target.
3. In **Advanced**, set **The switch of de-cycle sync** to **Yes** and **Skip RDB Snapshot** to **No**. This initializes B from the snapshot of A.
4. Click **Next**.

  ![redis_loop_create_1](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/2.png)

5. On the second page, select **Incremental**. Open **Advanced** and turn **Start Automatically** off. Click **Next**.

  ![redis_loop_create_2](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/3.png)

6. Complete the wizard, create the DataJob, and start it manually.
7. Wait for the snapshot to finish and incremental sync to start before creating the reverse DataJob.

  ![redis_loop_forward_job](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/4.png)

### Step 4: Create Reverse DataJob
1. Click **DataJob** > **Create DataJob**.
2. On the first page, swap the source and target from the forward DataJob.
3. In **Advanced**, set both **The switch of de-cycle sync** and **Skip RDB Snapshot** to **Yes**.
4. Click **Next**.

  ![redis_loop_create_reverse_1](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/5.png)

5. On the second page, select **Incremental**. Open **Advanced** and turn **Start Automatically** off. Click **Next**.

  ![redis_loop_create_reverse_2](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/6.png)

6. Complete the wizard, create the DataJob, and start it manually.
7. Check that both DataJobs are running.

  ![redis_loop_reverse_job](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/7.png)


### Step 5: Verify the Data

Write a test key on A and check its value on B. After a short pause, write a different key on B and check its value on A.

- The forward DataJob shows a spike in target DML after the write on A.

  ![redis_loop_forward_gen_data_src](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/8.png)

- Only the reverse DataJob shows a spike after the write on B.

  ![redis_loop_reverse_gen_data_src](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/9.png)

- In this example, **INFO keyspace** shows 521 keys in DB 0 on both instances. Matching counts alone do not verify the values.

  ![redis_loop_src_final](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/10.png)

  ![redis_loop_dst_final](../../blog/assets/blog/data_insights/redis_bidirectional_sync_anti_loop/11.png)

## FAQ

### Why skip the RDB snapshot for the reverse DataJob?

Skipping the snapshot prevents older values from overwriting newer data on the target. If Redis cannot resume from the saved position, the DataJob logs a warning and continues from the new snapshot offset without replaying the intervening commands.
