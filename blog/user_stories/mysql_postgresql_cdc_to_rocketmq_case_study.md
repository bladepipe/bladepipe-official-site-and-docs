---
id: mysql_postgresql_to_rocketmq_cdc
title: 'MySQL and PostgreSQL CDC to RocketMQ: Ecommerce Case Study'
description: 'See how an ecommerce provider streamed MySQL and PostgreSQL changes to RocketMQ with CDC at 4,000–5,000 source TPS, including reported latency during peak traffic.'
date: 2026-12-03
authors: yuxia
tags:
  - user_stories
image: /img/blog/user_stories/mysql_postgresql_cdc_to_rocketmq.webp
---

What does it take to stream MySQL and PostgreSQL changes to RocketMQ during high-volume ecommerce traffic? This case study covers a provider whose databases handle about **4,000–5,000 write transactions per second (TPS)** on a typical day. Its order and shipping updates need to reach several internal systems quickly.

The team first used custom code to move those updates into RocketMQ. As traffic grew, database reads, queue backlogs, and manual recovery became harder to manage. The provider moved to a [change data capture (CDC)](../data_insights/change_data_capture_cdc.md) pipeline with [BladePipe](https://www.bladepipe.com/). This case documents the architecture and reported results under that workload.

## Why Fresh Data Mattered

The provider's systems coordinate order fulfillment, shipping queries, and support tickets. A refund requested after shipment, for example, can trigger changes in both the shipping and customer support workflows. Delayed updates make those workflows harder to coordinate.

Changes from the source databases have to reach RocketMQ so that order tracking, shipping, and support systems can consume them. During major sales events, traffic can rise to more than three times its usual level. The team estimated that **a delay of more than 10 minutes could leave over one million updates waiting** and prevent customers and support staff from seeing the latest order status.

## Why the Custom Pipeline Struggled

The first pipeline read source tables with in-house code and sent the results downstream. It was quick to build, but four problems became more visible as the workload grew:

- **Source database load:** Repeated reads competed with the provider's online transactions, especially during busy periods.
- **Growing backlogs:** When writes rose faster than the pipeline could process them, RocketMQ messages arrived late.
- **Uneven scaling:** Adding servers did not automatically distribute the work evenly.
- **Manual operations:** The team had to manage checkpoints, restarts, schema changes, and monitoring itself.

![Before CDC: custom table scans from MySQL and PostgreSQL feed RocketMQ, with source load and delivery lag risks](../assets/blog/user_stories/ecommerce_service_provider/before.webp)

## How CDC Feeds RocketMQ from MySQL and PostgreSQL

After testing several options, the provider replaced its custom sync code with BladePipe. The production data path became:

**MySQL and PostgreSQL → BladePipe → RocketMQ → order, shipping, and support systems**

BladePipe reads database change logs during incremental sync and sends the changes to [RocketMQ](/connector/rocketmq/). This reduces the need for repeated full-table scans. RocketMQ then lets downstream applications consume the events independently, without each application polling the source databases.

![After CDC: BladePipe captures MySQL and PostgreSQL log changes and publishes them to RocketMQ for downstream consumers](../assets/blog/user_stories/ecommerce_service_provider/after.webp)

The provider chose this setup for several reasons:

- **Lower source load:** Incremental changes come from database logs rather than repeated table scans.
- **Low latency:** The pipeline processes new changes as they arrive instead of waiting for a scheduled batch.
- **Recovery:** Saved positions let the task resume after an interruption.
- **Easier operations:** Visual setup, monitoring, and alerts give the team a clearer view of pipeline health.

These features reduce the work involved in running a high-volume sync pipeline. They do not remove the need to monitor the source databases, RocketMQ, and downstream consumers.

## Results Reported by the Provider

At the time the case was documented, the provider reported the following production results:

| Measure | Reported result |
| --- | --- |
| Typical source write rate | About 4,000–5,000 TPS |
| Normal delivery time | Usually measured in seconds, from source change to downstream consumption |
| Delivery during major sales events | Under one minute, even when traffic rose sharply |
| Production history | More than four years across dozens of sync pipelines, with no sync incident reported to have disrupted core operations |
| Data completeness | The customer reported no data loss in the period described |

Those numbers describe this customer's environment. They depend on source write patterns, network capacity, RocketMQ throughput, and consumer performance. In particular, a fast CDC pipeline cannot by itself prevent lag in a slow downstream consumer.

## What This Case Shows

For an ecommerce service that depends on current order and shipping data, the sync pipeline is part of the customer experience. This provider used BladePipe to replace custom polling with log-based CDC, then used RocketMQ to distribute changes to multiple business systems. The reported result was lower operational effort and low delivery latency under a sustained 4,000–5,000 TPS workload.

If you are planning a similar pipeline, try BladePipe. Start with a [free trial of BladePipe Cloud](https://www.bladepipe.com/register/), or [deploy the Community Edition on-premises](https://www.bladepipe.com/docs/quick/quick_start/) at no cost.

## FAQ

### How can I stream MySQL changes to RocketMQ?

Use CDC to capture MySQL binlog changes and publish them to RocketMQ. This provider used BladePipe to send source changes to RocketMQ, where order, shipping, and support systems could consume them independently. See the [RocketMQ connector page](/connector/rocketmq/) for the supported pipeline options.

### Can I stream PostgreSQL changes to RocketMQ the same way?

The provider used the same pipeline pattern for PostgreSQL. BladePipe reads PostgreSQL changes from its WAL during incremental sync and publishes them to RocketMQ. Check source permissions and connector support when setting up your own pipeline.

### Can CDC handle 5,000 TPS?

This provider reported a typical source write rate of 4,000–5,000 TPS. That result is specific to its production setup; throughput and delivery lag depend on the databases, network, RocketMQ cluster, and downstream consumers.
