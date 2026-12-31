---
id: prepare_for_obo_4x
title: Preparation for OceanBase for Oracle 4.x Incremental Sync
description: This document describes the preparation steps before starting OceanBase for Oracle 4.x incremental sync.
---

This document describes the preparation steps before starting OceanBase for Oracle 4.x incremental sync.

## Notes and Limitations

- Reserve sufficient local disk space on the Worker node running the DataJob.
- Out-of-row LOB payloads are currently not supported.
- EXCHANGE PARTITION DDL statements are currently not supported.

## Step 1: Verify Network and Port Connectivity

1. Ensure the Worker (Sidecar) can reach the following ports:
   - **SQL port**: OBServer SQL port (default 2881) or ODP port (default 2883).
   - **OBServer RPC port (default 2882)**: All OBServer nodes hosting log stream replicas of the target tenant.
2. Log in to the target Oracle tenant and query the OBServer addresses and RPC ports to allow:
   ```sql
   SELECT LS_ID, SVR_IP, SVR_PORT, ROLE FROM SYS.DBA_OB_LS_LOCATIONS;
   ```
3. If NAT or port forwarding prevents the Worker from reaching the returned SVR_IP:SVR_PORT directly, configure **cdcRpcEndpointMapping** in the DataSource or DataJob parameters to map all nodes to reachable addresses (semicolon-separated):
   ```text
   10.0.0.11:2882=192.168.1.11:12882;10.0.0.12:2882=192.168.1.12:12882;10.0.0.13:2882=192.168.1.13:12882
   ```

## Step 2: Create Account and Grant Privileges

Log in to the target Oracle tenant as SYS and run either option below (replace the placeholder account and password in the SQL with your actual values).

### Option 1: Recommended Privileges

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

GRANT CREATE SESSION TO <your_account>;
GRANT SELECT ANY DICTIONARY TO <your_account>;
```

### Option 2: Minimal View Privileges

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

GRANT CREATE SESSION TO <your_account>;

GRANT SELECT ON SYS.DBA_OB_TENANTS TO <your_account>;
GRANT SELECT ON SYS.GV$OB_PARAMETERS TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_LS_LOCATIONS TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_DATA_DICTIONARY_IN_LOG TO <your_account>;
GRANT SELECT ON SYS.ALL_VIRTUAL_TENANT_TIME_ZONE_NAME_REAL_AGENT TO <your_account>;
GRANT SELECT ON SYS.ALL_VIRTUAL_TENANT_TIME_ZONE_TRANSITION_TYPE_REAL_AGENT TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_TABLE_LOCATIONS TO <your_account>;
```

## Step 3: Add DataSource

When adding the OceanBase for Oracle 4.x DataSource in the Console:

1. **Tenant (tenant)**: Enter the target Oracle tenant name.
2. **Cluster Name (clusterName)**: Required when connecting through ODP (port 2883); optional when connecting directly to OBServer (port 2881).
3. **OBLogProxy Parameters**: Leave all OBLogProxy-related fields empty.
