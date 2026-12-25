---
id: prepare_for_obo_4x
title: Preparation for OceanBase for Oracle 4.x Incremental Sync
description: CloudCanal / BladePipe supports native direct CDC for OceanBase for Oracle 4.x without deploying OBLogProxy. This document describes the preparation steps before starting incremental sync.
---

For OceanBase for Oracle 4.x, incremental synchronization uses **native direct CDC**: the Worker connects directly to the OBServer RPC port (default `2882`) to fetch PALF logs, **without deploying OBLogProxy or libobcdc**. This document describes the required preparation steps.

## Notes and Limitations

- **High Availability & Dynamic Topology**: Supports multi-node LS leader switches, automatic replica failover and failback on node outages, dynamic LS creation/offlining, and Tablet Transfer.
- **Worker Local Disk**: Direct CDC uses a disposable local RocksDB cache (`~/cloudcanal/data/obo/<taskName>`) for uncommitted and pending-order transaction rows. Ensure adequate local disk space on the Worker.
- **Out-row LOBs**: Out-of-row LOB payloads are currently not supported (in-row LOBs are supported).
- **Special Topology DDLs**: `EXCHANGE PARTITION` and similar tablet-to-table topology reassignment DDLs are currently not supported.

## Step 1: Verify Network and RPC Port Connectivity

1. Ensure the Worker (Sidecar) can reach:
   - **SQL port**: OBServer SQL port (default `2881`) or ODP/OBProxy port (default `2883`).
   - **OBServer RPC port (default `2882`)**: All OBServer nodes hosting replicas of the tenant's log streams, enabling parallel capture and automatic failover on leader switch or node failure.
2. Query the log stream replica endpoints in the target Oracle tenant:
   ```sql
   SELECT LS_ID, SVR_IP, SVR_PORT, ROLE FROM SYS.DBA_OB_LS_LOCATIONS;
   ```
3. **NAT / Container Port Mapping (Optional)**: If `SYS.DBA_OB_LS_LOCATIONS` returns private `SVR_IP:SVR_PORT` values that the Worker cannot reach directly, configure **`cdcRpcEndpointMapping`** to map all OBServer RPC endpoints to reachable addresses (semicolon-separated):
   ```text
   10.0.0.11:2882=192.168.1.11:12882;10.0.0.12:2882=192.168.1.12:12882;10.0.0.13:2882=192.168.1.13:12882
   ```

## Step 2: Verify Log Data Dictionary Baseline

Direct CDC reconstructs historical table schemas and active log streams at the start SCN from the data dictionary persisted in `SYS_LS`.

1. Query recent dictionary snapshots in the target Oracle tenant:
   ```sql
   SELECT SNAPSHOT_SCN, REPORT_TIME, START_LSN, END_LSN
   FROM SYS.DBA_OB_DATA_DICTIONARY_IN_LOG
   ORDER BY SNAPSHOT_SCN DESC FETCH FIRST 5 ROWS ONLY;
   ```
2. Confirm that at least one dictionary snapshot exists earlier than the DataJob start timestamp and that its PALF logs have not been recycled.
   :::tip
   For a newly created tenant, wait for OceanBase to complete its first data dictionary dump before starting incremental sync, and ensure sufficient PALF log retention so dictionary and transaction logs before the start position are not purged prematurely.
   :::

## Step 3: Create Account and Grant Privileges

Run the following SQL statements as `SYS` in the target Oracle tenant (replace `<your_account>` and `<your_password>`).

### Option 1: Recommended Privileges

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

GRANT CREATE SESSION TO <your_account>;
GRANT SELECT ANY DICTIONARY TO <your_account>;
```

### Option 2: Minimal System View Privileges

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

-- 1. Basic login privilege
GRANT CREATE SESSION TO <your_account>;

-- 2. Required system views for direct CDC
GRANT SELECT ON SYS.DBA_OB_TENANTS TO <your_account>;
GRANT SELECT ON SYS.GV$OB_PARAMETERS TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_LS_LOCATIONS TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_DATA_DICTIONARY_IN_LOG TO <your_account>;
GRANT SELECT ON SYS.ALL_VIRTUAL_TENANT_TIME_ZONE_NAME_REAL_AGENT TO <your_account>;
GRANT SELECT ON SYS.ALL_VIRTUAL_TENANT_TIME_ZONE_TRANSITION_TYPE_REAL_AGENT TO <your_account>;

-- 3. Recommended: preload index tablet IDs for early filtering (falls back gracefully if omitted)
GRANT SELECT ON SYS.DBA_OB_TABLE_LOCATIONS TO <your_account>;
```

## Step 4: DataSource and DataJob Configuration Notes

1. **Connection Parameters**:
   - **`tenant`**: Target Oracle tenant name (matching `SYS.DBA_OB_TENANTS.TENANT_NAME`).
   - **`clusterName`**: Required when connecting through ODP (`2883`); the connector automatically formats the username as `user@tenant#clusterName`.
2. **No LogProxy Parameters Required**: In OceanBase 4.x direct CDC mode, leave LogProxy-specific parameters (`obLogProxyHost`, `rpcPortList`, `clusterUrl`, `syncAccount`, `syncPwd`) empty.


