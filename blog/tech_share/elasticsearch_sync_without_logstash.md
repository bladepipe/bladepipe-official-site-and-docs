---
id: elasticsearch_to_elasticsearch_sync
title: 'Sync Elasticsearch Clusters Without Logstash Using Scheduled Scans'
description: 'Sync Elasticsearch clusters with BladePipe scheduled scans. Configure an update-time field and scan interval, and compare this method with plugin-based CDC and cross-cluster replication.'
date: 2026-11-28
authors: yuxia
tags:
  - tutorials
image: /img/blog/tutorials/elasticsearch_sync_without_logstash.webp
---

Looking for a way to sync data from one Elasticsearch cluster to another without Logstash? If a short delay is acceptable and you only need new and updated documents, scheduled scans can copy changes without a capture plugin on the source cluster.

[BladePipe](https://www.bladepipe.com/) supports **Elasticsearch to Elasticsearch data sync** through scheduled incremental scans. It periodically queries a time field and copies records changed since the previous scan. This guide shows how to configure that method and where it differs from plugin-based CDC and Elasticsearch cross-cluster replication (CCR).

Scheduled scans trade freshness for a simpler setup. They do not capture deletes, and changes appear after the next scan rather than immediately. If you need lower latency or delete capture, check the [plugin-based Elasticsearch CDC guide](./es_es_sync.md) and its version requirements before choosing a method.

## Choose an Elasticsearch Cluster Sync Method

Several methods can move data between Elasticsearch clusters, but they have different requirements and behavior:

| Method | Best fit | Main consideration |
| --- | --- | --- |
| BladePipe scheduled scans | Periodic copying of new and updated documents without a source capture plugin | Requires a reliable update-time field; does not detect deletes |
| [BladePipe plugin-based CDC](./es_es_sync.md) | Lower-latency sync that needs to capture deletes | Requires a capture plugin compatible with the source Elasticsearch version |
| [Elasticsearch CCR](https://www.elastic.co/docs/deploy-manage/tools/cross-cluster-replication) | Replicating indices to read-only follower indices | Uses Elastic's leader/follower model and has version and feature requirements |
| Logstash Elasticsearch input and output | Custom pipelines with filtering or transformations | Your team configures and operates the Logstash pipeline |

The [Logstash Elasticsearch input plugin](https://www.elastic.co/docs/reference/logstash/plugins/plugins-inputs-elasticsearch) can run scheduled queries. If you already operate Logstash, that may be a good fit. The steps below use BladePipe's scheduled-scan mode instead.

## How Scheduled Incremental Scans Work

Elasticsearch does not expose a database-style change log for every use case. With scheduled scans, BladePipe uses a field you select—usually a date or timestamp—to find records created or updated since the previous scan.

For example, if the scan interval is 300 seconds, the task checks for records whose selected time field is newer than the last saved scan position about every five minutes. The target may therefore lag by up to roughly one scan interval, plus query and write time.

Choose an increment field that changes reliably whenever a document is created or updated. If an update does not advance that field, the scan may not find it. Scheduled scans also do not detect documents that were deleted from the source.

Because the method queries records by a field, it does not require installing a capture plugin on the source Elasticsearch cluster. This can make setup easier when you do not need immediate delivery or delete events.

![Scheduled scan workflow that filters Elasticsearch documents by an update-time field, writes new and updated records, and saves a checkpoint](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/scheduled_scan_based.webp)

## Monitor the Pipeline

BladePipe provides a visual interface for creating and managing sync jobs. During a run, you can review metrics such as lag, throughput, and records synced, then inspect task logs if an issue occurs. Alerts can notify the team when a task needs attention.

If a task is interrupted, its saved incremental position lets it resume from the last recorded point after restart. Check the scan interval, time field, and source query behavior when planning recovery and data freshness.

## How to Set Up Elasticsearch to Elasticsearch Sync

### 1. Install BladePipe

For the Community Edition Docker setup, click **Try Community** and follow the commands in the dialog. If Docker is already installed, skip the Docker installation command. You can also use the [Docker installation guide](/docs/productOP/onPremise/installation/install_all_in_one_docker/) or choose another deployment model. Sign in to the console when installation is complete.

![BladePipe Community Edition Docker installation dialog with copyable commands](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_0.webp)

### 2. Add the Source and Target

Open **DataSource** > **Add DataSource** and add the source and target Elasticsearch clusters. Enter the connection details, test each connection, and save both data sources.

![Elasticsearch data source configuration](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_1.webp)

### 3. Select the Data Sources

Open **DataJob** > **Create DataJob**. Select the source and target data sources, test the connections, and choose the relevant schema or index information.

Select the saved source and target instances. BladePipe requires an instance on each side before you can continue; if one is missing, it shows a validation message and keeps **Next** disabled.

![DataJob source and target setup showing the required data source selection](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_2.webp)

### 4. Configure the Scheduled Scan

For the job type, select **Incremental**. For the sync mode, choose **Scheduled Scan** and set the scan options:

- **Scan interval:** The time between scans, in seconds. The original example uses the default of 300 seconds. Start with an interval that your source and target can handle, then adjust it to meet your freshness needs.
- **Action before scan:** Choose **None** for incremental scanning. Other pre-scan actions may change how each run handles target data.

![DataJob settings for an incremental periodic scan in an older BladePipe interface](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_3.webp)

### 5. Choose the Indices

Select the indices to sync. Use the table and action filters if you only want to include specific data or exclude selected operations.

![Index selection and operation filters](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_4.webp)

### 6. Select Fields and Set the Increment Field

Choose the fields to sync, then set an **Increment Field** for each selected index. Pick a date or timestamp field that is sortable and updated reliably when a document changes.

You can set the field for one index through **Operation** > **Increment Field**, or apply a setting to multiple indices through **Batch Operation** > **Increment Field**. If you do not set an increment field, the task scans all records on each run, which can increase source load and processing time.

![Field selection and mapping for an Elasticsearch index](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_5.webp)

### 7. Review and Create the Job

Review the configuration and create the DataJob. The task starts automatically and runs according to the scan interval.

![DataJob configuration review before creation](../assets/blog/tech_share/elasticsearch_scheduled_scan_sync/step_7.webp)

## When to Choose Scheduled Scans

Scheduled scans can be a practical way to sync Elasticsearch clusters when a short delay is acceptable and you mainly need to copy new or updated documents. They avoid installing a source plugin and provide a manageable task with monitoring and restart support.

Before using this method for production, confirm that the chosen timestamp field captures every relevant update, set a scan interval that meets your freshness needs, and account for deletes separately. If you need near real-time delivery or delete capture, evaluate a CDC approach and its plugin compatibility requirements.

## FAQ

### Can I sync Elasticsearch without Logstash?

Yes. BladePipe can copy new and updated records between Elasticsearch clusters using scheduled incremental scans based on a selected time field. This option does not require a capture plugin on the source cluster.

### Do scheduled Elasticsearch scans capture deleted documents?

No. Scheduled scans find new or updated documents through the selected increment field, but do not detect source-side deletes. Use a method that captures deletes if your pipeline needs them.

For Elasticsearch pipelines with BladePipe, [start a free trial](https://www.bladepipe.com/register/) and test the scan interval and increment field with a representative index.
