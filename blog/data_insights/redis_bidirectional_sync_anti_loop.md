---
id: redis_bidirectional_sync_anti_loop
description: Learn why loops occur in Redis bidirectional synchronization and how to prevent them using auxiliary tags, transaction tags, and a hands-on BladePipe demo.
title: How to Prevent Loops in Redis Bidirectional Sync
date: 2025-09-15
authors: juantu
tags:
  - data_insights
image: /img/blog/data_insights/redis_bidirectional_sync_anti_loop.png
---
In scenarios such as cross-data-center deployments, master-slave failover, and hybrid cloud architectures, bidirectional Redis sync is a common requirement. The hardest part isn’t setting up the sync itself, but **preventing data from bouncing endlessly between two instances**.

This blog will walk you through why loops happen, two approaches to stop them, and show you how to set up an anti-loop bidirectional pipeline step by step.

## Why Loops Happen in Bidirectional Sync？
Take two Redis instances, A and B, as an example, with sync tasks configured in both directions: A→B and B→A.

Data written to A will be synchronized to B. Once B receives it, the data will be sent back to A. Without a loop detection mechanism, the same event just “ping-pong” between A and B endlessly.

[BladePipe](https://www.bladepipe.com/) already solves this for MySQL and PostgreSQL using incremental [event tags](https://www.bladepipe.com/docs/bestPractice/mysql_loop_data_sync/) and [transaction records](../tech_share/pg_pg_sync.md#bidirectional-sync-loop-prevention) separately to filter loop events. Each sync task checks whether a transaction contains a marker, and if so, filters it out, breaking the data loop.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/anti_loop_1.png)

But Redis makes things trickier:
+ Redis commands can be very granular (e.g., **INCR key**) and are not always executed within a transaction.
+ Redis transactions (**MULTI/EXEC**) differ from traditional relational database transactions and do not have full atomicity.

So, how can we design Redis bidirectional sync?

## Solution 1: Auxiliary Tags
Based on the approach used in traditional database bidirectional sync, a straightforward loop-prevention method in Redis is **to use auxiliary commands for loop detection**. When a normal command is received, its hash value is calculated, and an auxiliary command key is generated. By checking whether the corresponding auxiliary key exists in the opposite direction, BladePipe can determine if a loop has occurred; if it exists, the event is filtered.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/anti_loop_2.png)

The advantages of this approach are:

+ **Simplicity**: It's straightforward and simple to implement.
+ **High adaptability**: It works for both standalone and clustered Redis deployments.

However, there are also drawbacks:

+ **High performance overhead**: For each event, the number of commands is theoretically increased by 3 to 4 times, adding write pressure on Redis.
+ **Ambiguity in edge cases**: In certain extreme scenarios, such as when an application performs similar write operations on the target instance, the reverse sync task may have difficulty distinguishing the source of the commands, which could lead to false positives or even a lost update.

## Solution 2: Transaction Tags
Another approach **leverages Redis transactions**.

Redis transactions (**MULTI ... EXEC**) differ from those in relational databases: they do not support rollback as part of transaction atomicity, but they do have a key feature: **all commands within a transaction are executed in order, and no commands from other clients are interleaved during execution**.

Based on this feature, for a forward sync task, wrap a source command in a transaction, and insert a marker command as the first operation. When the reverse task encounters a transaction, it indicates a potential loop event from the forward task. By checking if **the first command** in the transaction is a marker, BladePipe can determine if the entire transaction is part of a loop. If it is, the transaction is filtered entirely.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/anti_loop_3.png)

The advantages of this approach are:

+ **Better performance**: There is no need to maintain additional markers for each command, reducing system overhead.
+ **Simple logic**: By checking the beginning of a transaction, BladePipe can quickly determine loop events without comparing commands one by one.
+ **Lower Redis pressure**: Filtering is handled within BladePipe, reducing the load on Redis.

In Redis Cluster, all keys in a transaction must share a hash slot. BladePipe places the transaction tag in the same slot as the data key.

## Hands-On Demo with BladePipe
[BladePipe](https://www.bladepipe.com/) supports both approaches mentioned above. You can adjust the filtering mode via the **deCycleMode** parameter in the console.

Let’s look at how to quickly set up Redis bidirectional sync with the transaction tag method using BladePipe.

### Step 1: Install BladePipe
Follow the instructions in [Install Worker (Docker)](https://www.bladepipe.com/docs/productOP/byoc/installation/install_worker_docker/) or [Install Worker (Binary)](https://www.bladepipe.com/docs/productOP/byoc/installation/install_worker_binary/) to download and install a BladePipe Worker.

### Step 2: Add DataSources

Log in to the [BladePipe Cloud](https://cloud.bladepipe.com/). Click **DataSource** > **Add DataSource**.

Add both Redis instances and give them distinct descriptions.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/1.png)

### Step 3: Create Forward DataJob
1. Click **DataJob** > **Create DataJob**.
2. Choose A as the source and an empty B as the target.
3. In **Advanced**, set **The switch of de-cycle sync** to **Yes** and **Skip RDB Snapshot** to **No**. This initializes B from the snapshot of A.
4. Click **Next**.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/2.png)

5. On the second page, select **Incremental**. Open **Advanced** and turn **Start Automatically** off. Click **Next**.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/3.png)

6. Complete the wizard, create the DataJob, and start it manually.
7. Wait for the snapshot to finish and incremental sync to start before creating the reverse DataJob.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/4.png)

### Step 4: Create Reverse DataJob
1. Click **DataJob** > **Create DataJob**.
2. On the first page, swap the source and target from the forward DataJob.
3. In **Advanced**, set both **The switch of de-cycle sync** and **Skip RDB Snapshot** to **Yes**.
4. Click **Next**.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/5.png)

5. On the second page, select **Incremental**. Open **Advanced** and turn **Start Automatically** off. Click **Next**.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/6.png)

6. Complete the wizard, create the DataJob, and start it manually.
7. Check that both DataJobs are running.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/7.png)

### Step 5: Verify the Results

Write a test key on A and check its value on B. After a short pause, write a different key on B and check its value on A.


The forward DataJob shows a spike in target DML after the write on A.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/8.png)

Only the reverse DataJob shows a spike after the write on B.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/9.png)

In this example, **INFO keyspace** shows 521 keys in DB 0 on both instances. Matching counts alone do not verify the values.

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/10.png)

![](../assets/blog/data_insights/redis_bidirectional_sync_anti_loop/11.png)

## Conclusion

The hardest part of Redis bidirectional sync isn’t syncing. It’s **stopping the endless loop of changes**. We analyzed two approaches: 
- **Auxiliary tag**: simple and universal, but with performance overhead.
- **Transaction tag**: the default mode (**TX_SIGN**) for new Redis DataJobs.

If you are planning or designing Redis bidirectional sync, have a try of [BladePipe](https://www.bladepipe.com) to get started quickly. If you have further questions about bidirectional data sync, feel free to join the discussion.