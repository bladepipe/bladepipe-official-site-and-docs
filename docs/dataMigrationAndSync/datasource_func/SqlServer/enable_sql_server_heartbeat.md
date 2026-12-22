---
id: enable_sql_server_heartbeat
title: Enable SQL Server Heartbeat
description: Enable SQL Server source heartbeat to resolve false latency alerts during incremental sync when source data remains unchanged, ensuring accurate latency display.
---

import SqlServerCdcGenerator from '@site/src/components/SqlServerCdcGenerator';

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

When the source is idle, the reported sync delay may keep increasing. Enable the source heartbeat to update the delay regularly.

The source heartbeat is off by default. When enabled, **dbHeartbeatMode** defaults to **CHECK_POS**.

- **CHECK_POS** requires no heartbeat table. Use this mode for a readable secondary.
- **SEND_SQL** updates a heartbeat table on the primary and requires write access.

With **CHECK_POS**, dynamic CDC uses the source database time. Static CDC uses the time when the Worker last scanned a table and found no new changes. Keep the Worker and source clocks in sync for accurate delay readings.

## Prerequisites
- BladePipe version ≥ 1.2.0.
- Required permissions vary by mode:

<Tabs groupId="sqlserver-heartbeat-mode">
  <TabItem value="CHECK_POS" label="CHECK_POS Mode (default)" default>
   - The source database account must have **SELECT** permission.
  </TabItem>
  <TabItem value="SEND_SQL" label="SEND_SQL Mode">
   - The source database account must have **UPDATE** permission.
   - The source database account must have the **db_owner** role (if automatic CDC enablement is required).
  </TabItem>
</Tabs>

## Procedure
<Tabs groupId="sqlserver-heartbeat-mode">
  <TabItem value="CHECK_POS" label="CHECK_POS Mode (default)" default>

1. On the DataJob details page, click **Functions** > **Modify Params**.
2. On the **Source** tab, set the following parameters.

   | Parameter | Value | Description |
   | --- | --- | --- |
   | **dbHeartbeatEnable** | true | Enable the source heartbeat. |
   | **dbHeartbeatMode** | CHECK_POS | The default mode requires no heartbeat table. |

3. Click **Save** in the upper-right corner.

  </TabItem>
  <TabItem value="SEND_SQL" label="SEND_SQL Mode">

1. On the primary, create a heartbeat table and insert one row. This example uses dbo.cc_hb_tab in the cc_test_db database.
    ```sql
    USE [cc_test_db];
    CREATE TABLE [dbo].[cc_hb_tab] (
        [gmt_modified] datetime NULL
    );

    INSERT INTO [dbo].[cc_hb_tab] ([gmt_modified]) VALUES (CURRENT_TIMESTAMP);
    ```
2. On the DataJob details page, go to **Functions** > **Modify Params** > **Source** and check **dataCaptureMode**.
   - CDC_DYNAMIC means **Dynamic CDC**. Skip step 3 if the sync account has the **db_owner** role and **dbHeartBeatCdcAutoInit** is true.
   - CDC_STATIC means **Static CDC**. Heartbeats use scans of the subscribed tables. Skip to step 4 without manually enabling CDC on the heartbeat table.
3. Enter the heartbeat table details, set **CDC mode** to **Dynamic CDC**, and run the generated SQL on the primary.

   <SqlServerCdcGenerator purpose="heartbeat" />

4. On the DataJob details page, click **Functions** > **Modify Params**.
5. On the **Source** tab, set the following parameters.

   | Parameter | Value | Description |
   | --- | --- | --- |
   | **dbHeartbeatEnable** | true | Enable the source heartbeat. |
   | **dbHeartbeatMode** | SEND_SQL | Update the source heartbeat table periodically. |
   | **dbHeartbeatTable** | [dbo].[cc_hb_tab] | Enter the heartbeat table name in [schema].[table] format. |
   | **dbHeartbeatIntervalSec** | 30 | Update interval in seconds. Enter an integer from 3 to 600. The default is 30. |

6. Click **Save** in the top-right corner.
  </TabItem>
</Tabs>
