---
id: data_integration_architecture
title: "Data Integration Architecture: Layers, Patterns, and a Practical Example"
description: "Design a data integration architecture around freshness, ownership, and recovery: use batch for scheduled reports, CDC for database changes, and event streaming for business actions."
date: 2026-12-11
authors: yuxia
tags:
  - data_insights
image: /img/blog/data_insights/data_integration_architecture.webp
---

An order changes to `paid` in an application database. The support team needs the new status within minutes; finance needs a daily revenue figure that also accounts for refunds. Copying the order row into two systems moves data, but it does not settle which figure is correct, when it should arrive, or how to repair a missed update.

A **data integration architecture** answers those questions. It defines the layers that collect, prepare, and serve data; the way systems connect; the movement method for each path; and the rules for ownership, quality, and recovery. This guide uses a concrete order-data example to show how to design one.

<!-- truncate -->

## What Is Data Integration Architecture?

**Data integration architecture** is the plan for making data from multiple systems usable by other systems and people. It covers sources, ingestion, transformation, storage, delivery, and shared controls such as metadata, access, and monitoring. It also records what each consumer can expect: freshness, meaning, and recovery behavior.

A pipeline is one implemented path within this plan. Batch, change data capture (CDC), and streaming are ways data can move through a path. Point-to-point and hub-and-spoke describe how paths connect. Keeping these design decisions separate makes the diagram easier to reason about.

The data integration architecture diagram below shows database CDC, application events, and scheduled extraction paths alongside shared controls.

![data integration architecture diagram showing CDC, event streaming, and batch paths with shared controls](../assets/blog/data_insights/data_integration_architecture/data_integration_architecture.webp)

Each path serves a different consumer and can run at a different frequency.

## Data Integration Architecture Diagram and Layers

| Layer | Design question | Example |
| --- | --- | --- |
| Source | Who owns the record, and what interface exposes it? | PostgreSQL orders table, SaaS API, or CSV export |
| Ingestion and transport | How are records captured, buffered, and delivered? | Scheduled extract, PostgreSQL CDC, or event broker |
| Staging and transformation | Where are fields standardized, joined, masked, and checked? | Raw landing table plus warehouse SQL model |
| Serving | Does the consumer need current state, history, or events? | Operational copy, warehouse table, or stream |
| Shared controls | Who owns the definition, and how are failures detected and repaired? | Schema contract, lineage, checkpoints, alerts, and [data verification](data_verification.md) |

These are logical responsibilities, not five required products. A direct database sync may skip staging; a warehouse pipeline may keep raw data so it can be replayed after transformation rules change. Document source ownership, field meanings, access rules, and where failed records can be found. Otherwise, data may move successfully but still produce conflicting answers.

## Data Integration Architecture Patterns: How Systems Connect

The layers above can be connected in different ways. This is a separate decision from whether a path uses batch or CDC.

![Diagram comparing point-to-point routes, a shared hub or broker, and federated access](../assets/blog/data_insights/data_integration_architecture/data_integration_connection_patterns.webp)

| Connection pattern | How it works | Best starting point | Main trade-off |
| --- | --- | --- | --- |
| Point-to-point | One source sends data directly to one destination | A few stable source-target routes | Each additional route needs its own mapping, monitoring, and recovery |
| Shared hub or broker | Sources publish to a central integration layer; consumers subscribe or receive routed data | Several consumers need the same data or independent replay | The shared layer adds operating cost and a failure domain |
| Federated access | A query layer reads data across sources without copying all of it into one store | A limited set of cross-system queries where a copy is undesirable | Query speed and availability depend on the sources |

Point-to-point is often enough for a database and one reporting store. A hub becomes useful when the same changes must reach a warehouse, search index, and application independently. Federation may fit an exploratory query, but a heavily used dashboard can put repeated load on source systems. These patterns can coexist: an architecture can use direct CDC for one operational copy and a shared broker for events.

**Lambda and Kappa describe processing layouts, not connection patterns.** Lambda combines batch and stream paths; Kappa uses stream processing and replay. Use either only when the workload needs that design.

## How Data Moves: Batch, CDC, and Event Streaming

### 1. Scheduled batch for periodic workloads

A batch pipeline reads data on a schedule, uses [ETL](etl_steps_explained.md) to transform it before loading, or uses ELT to transform it after loading, then publishes a result. It is a practical choice for daily financial reports, periodic exports, and sources that only expose files or rate-limited APIs.

Batch does not require every source to be reread in full. Incremental extraction can reduce work when the source provides a reliable change timestamp or cursor. The design still needs to account for late updates, deletions, and runs that fail halfway through.

### 2. CDC for changes to database rows

[Change data capture (CDC)](change_data_capture_cdc.md) captures inserts, updates, and deletes from a database. Log-based CDC reads a source database’s change log and sends changes to a destination or broker. A common path is an initial load of existing rows followed by ongoing changes.

Use [CDC when a destination must reflect database changes more often than a batch run](https://www.bladepipe.com/blog/data_insights/cdc_vs_batch_processing/), especially when deletes matter. CDC does not guarantee zero lag; source activity, network conditions, connector health, and target capacity all affect delay. Plan the initial-load handoff, a restart position, and lag monitoring.

### 3. Event streaming for application and device events

Event streaming moves events as they are produced, often through a broker and one or more consumers. An order service might publish `OrderPlaced`, while a device emits sensor readings. A stream processor can filter, enrich, or aggregate those events before writing results to a store or triggering an alert.

CDC events can also be published to a [Kafka broker](kafka_cdc.md), but they represent **database row changes**. Application events represent **business actions** chosen by the application. The distinction matters: an updated `orders` row may tell a consumer the current status, while `OrderCancelled` can carry the business meaning and context of the cancellation.

| Movement method | Good fit | Main design risk |
| --- | --- | --- |
| Batch | Daily reporting, scheduled exports, API or file sources | Stale data between runs; incomplete reruns |
| CDC | Keeping a database-backed destination current | Initial-load handoff, lag, deletes, and schema changes |
| Event streaming | Reacting to application or device events | Consumer ordering, retries, and duplicate handling |

### Real-Time Data Integration: Best Practices and Architecture

Use CDC for database row changes and application events for business actions. Set a latency target, monitor lag, support retries and replay, and alert on stalled consumers.

## Example: Design Around One Orders Database

Suppose an online store keeps orders in PostgreSQL. Its support dashboard needs current order status, finance needs a daily revenue report, and a notification service reacts when an order is paid. The first architectural decision is to write down a contract for each output:

| Output | Owner and meaning | Freshness target | Recovery check |
| --- | --- | --- | --- |
| Current order status | Order service owns `orders.status` | Within five minutes of a committed change | Alert on CDC lag; compare source and target rows |
| Daily net revenue | Finance defines whether refunds, taxes, and time zones count | Ready for the next business day | Recompute the period and reconcile totals |
| Payment notification | Application publishes a payment business event | Promptly after the payment workflow succeeds | Record delivery state and handle retries |

These are **example targets**, not measured promises from a particular tool. They turn a vague request for “real-time data” into tests that can guide implementation.

1. **Capture the existing state.** Use a snapshot-and-CDC process that coordinates the initial copy with a source-log position. Changes made during the copy must still appear in the live feed.
2. **Apply ongoing changes.** Use [PostgreSQL CDC](postgresql_change_data_capture.md) to update the destination when an order is inserted, changed, or deleted. The dashboard reads this current-state copy.
3. **Build the daily finance model.** Run a scheduled transformation over the order data and other required sources, such as refunds. Apply the agreed definition of net revenue; a fast copy of the orders table cannot define that metric by itself.
4. **Publish the payment event.** Let the application publish `OrderPaid` when its payment workflow succeeds. A change to `orders.status` describes row state, but it may not carry the business context that a notification needs. Coordinate the database write and event publication; a transactional outbox can prevent a lost event between them.

Use direct CDC for the order copy; add a broker if independent consumers need separate delivery or replay. Keep the finance model separate so reporting changes do not affect the support dashboard.

## How to Choose the Right Architecture

Start with a requirement for each destination, then select the least complex pattern that meets it.

| Requirement | Question to ask | Likely starting point |
| --- | --- | --- |
| Freshness | Is daily data sufficient, or do users need updates within minutes? | Batch for daily; CDC or streaming for faster updates |
| Source interface | Can you read a log, query changes, receive events, or only fetch files? | Match capture to the interface the source actually supports |
| Data meaning | Do consumers need the latest row state or a record of business actions? | CDC for row state; application events for actions |
| Recovery | Can the pipeline resume from a position and safely replay? | Durable checkpoints and replayable sources where required |
| Fan-out | Will several systems consume changes independently? | Consider a broker when direct point-to-point paths become hard to manage |
| Transformation | Must data be cleaned before delivery, or can it be modeled at the destination? | ETL, ELT, or stream processing according to the consumer |
| Query location | Can a query run against sources without harming their workloads? | Consider federated access; otherwise materialize a copy |
| Shared meaning | Who defines identifiers, metrics, and field changes? | Assign an owner and a versioned data contract |

The choice is often hybrid. Batch can rebuild historical models while CDC maintains current operational tables, and a separate event stream can support alerts. The important boundary is **what each path promises its consumer**: freshness, completeness, ordering, and recovery behavior.

## Reliability Checks Before Production

For each path, define how to detect and recover from failure:

- **Initial load and handoff:** Confirm that rows changed during the initial copy appear in the ongoing feed, without a gap.
- **Replay and duplicate writes:** Decide what happens if a consumer applies a record but crashes before saving its position. Pipelines may redeliver records after a failure, so downstream writes should be idempotent.
- **Deletes and schema changes:** Test an update, delete, and column change. Verify the destination’s behavior rather than assuming every connector propagates DDL the same way.
- **Lag and retention:** Alert on both pipeline errors and growing delay. A stalled log reader may require enough source-log retention to recover without a new full load.
- **Reconciliation:** Compare source and destination counts or checksums where correctness matters. A running job is not proof that every record arrived.
- **Meaning and lineage:** Record the source, capture time, transformation version, and owner of important outputs. Check that a metric such as net revenue has one agreed definition across consumers.
- **Access and governance:** Limit source privileges, protect data in transit, and record who can change mappings or destinations.

## Choosing Tools for a Modern Data Integration Architecture

When choosing [data integration tools](data_integration_tools.md), check that they support your source-target route and required movement method. For CDC, verify snapshot handoff, replay and retry, lag monitoring, and destination checks. [BladePipe](https://www.bladepipe.com/) is one option for database CDC, with monitoring and [verification workflows](https://www.bladepipe.com/docs/operation/job_manage/create_job/create_period_verification_correction_job/). It [supports more than 60 connectors](https://www.bladepipe.com/connector/), including MySQL, Oracle, PostgreSQL, SQL Server, and Kafka. [Sign up for free](https://www.bladepipe.com/register/) to try it.

[![BladePipe benefits: CDC updates in under 3 seconds, 60+ connectors, data verification and correction, and self-hosted deployment](../assets/blog/data_insights/data_integration_architecture/bladepipe_capabilities.webp)](https://www.bladepipe.com/register/)

## FAQ

### What is data integration architecture?

A data integration architecture defines how data is collected, moved, transformed, and delivered, along with ownership, access, monitoring, and recovery.

### Is data integration the same as ETL?

No. ETL is one data movement method: extract, transform, and load. Data integration covers the full flow, including sources, transport, delivery, ownership, and recovery. An architecture can use ETL, CDC, or event streaming on different paths.

### What are the main layers in a data integration architecture?

The five layers are **source**, **ingestion and transport**, **staging and transformation**, **serving**, and **shared controls** such as ownership and monitoring. They are responsibilities, not necessarily separate products.

### What are the top modern data architectures for integration?

Use point-to-point for a few stable routes, a hub or broker for multiple consumers or replay, and federation to query across sources without copying data. Lambda and Kappa are processing layouts, not connection patterns.

### What's the best architecture for real-time data integration at scale?

For high-volume database changes going to multiple consumers, use CDC feeding a durable broker so each consumer can process and replay changes independently. Use direct CDC for a single destination, and application events for business actions such as `OrderPaid`. Coordinate the initial snapshot with live changes, and plan for replay, safe retries, lag monitoring, and enough source and destination capacity.
