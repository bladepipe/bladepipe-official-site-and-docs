---
id: privs_for_snowflake
title: Privileges for Snowflake Sync
description: Required Snowflake role privileges, authentication setup, and security policies (Network Policy and Authentication Policy) when using Snowflake as a target DataSource in BladePipe.
---

This document describes the required **role privileges**, **account authentication**, and **security policies** when using Snowflake as a target DataSource in BladePipe.

If the Snowflake role already has high privileges (such as the target database Owner, `ACCOUNTADMIN`, or `SYSADMIN`), you may skip part of the object privilege grants.

## Privilege Overview

Snowflake uses role-based access control (RBAC). Grant privileges to a **Role** first, and then grant that Role to the connection **User**.

| Scenario | Required Privileges | Notes |
| --- | --- | --- |
| Add DataSource / Connection Test / Metadata Query | **USAGE** on target Warehouse, Database, and Schema | `SELECT 1`, `SELECT CURRENT_VERSION()`, `INFORMATION_SCHEMA` queries, `SHOW PRIMARY KEYS IN SCHEMA` |
| Schema Migration | **CREATE TABLE** on target Schema | Automatically creates target tables and primary keys; **target Database and Schema must be created in advance** |
| Full Migration / Incremental Sync / Data Correction | **USAGE** on target Schema; **SELECT**, **INSERT**, **UPDATE**, **DELETE** on target tables | Creates temporary staging tables (`CREATE TEMPORARY TABLE`) and executes `MERGE INTO` |
| Data Verification | **SELECT** on target tables | Reads target rows by primary key to compare with Source |
| Clean Target Table / Cycle Full | **TRUNCATE** (or **OWNERSHIP**) on target tables | Required for Clean Target Before Full, `CYCLE_FULL` pre-action `TRUNCATE_TARGET`, or syncing `TRUNCATE TABLE` |
| DDL Sync | **OWNERSHIP** on target tables (plus **CREATE TABLE** on Schema) | / |

## Role and Object Privileges

Execute the following statements with a role that has grant privileges (such as `SECURITYADMIN`, `ACCOUNTADMIN`, or the target object Owner), and replace the placeholders in `<>`.

### 1. Create a Dedicated Role

```sql
CREATE ROLE IF NOT EXISTS <bp_role>;
GRANT USAGE, OPERATE ON WAREHOUSE <target_warehouse> TO ROLE <bp_role>;
GRANT USAGE ON DATABASE <target_database> TO ROLE <bp_role>;
GRANT USAGE ON SCHEMA <target_database>.<target_schema> TO ROLE <bp_role>;
```

### 2. Schema Migration

```sql
GRANT CREATE TABLE ON SCHEMA <target_database>.<target_schema> TO ROLE <bp_role>;
```

### 3. Full, Incremental Write, and Verification Privileges

```sql
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE
  ON ALL TABLES IN SCHEMA <target_database>.<target_schema>
  TO ROLE <bp_role>;

GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE
  ON FUTURE TABLES IN SCHEMA <target_database>.<target_schema>
  TO ROLE <bp_role>;
```

To grant privileges on a single table instead:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE
  ON TABLE <target_database>.<target_schema>.<target_table>
  TO ROLE <bp_role>;
```

### 4. DDL Sync

- **Tables created by the DataJob's configured Role**: The Role automatically owns the tables and no ownership transfer is needed.
- **Tables created by another Role**: Transfer table `OWNERSHIP` to the sync Role while preserving existing grants:
  ```sql
  GRANT OWNERSHIP ON TABLE <target_database>.<target_schema>.<target_table>
  TO ROLE <bp_role> COPY CURRENT GRANTS;
  ```

## Security Policies

BladePipe connects to Snowflake via the Snowflake JDBC driver using a **Programmatic Access Token (PAT)**.

### 1. Network Policy

- Create an ingress network rule with the egress IP addresses or CIDR ranges (IPv4) of BladePipe Worker nodes:
  ```sql
  CREATE NETWORK RULE IF NOT EXISTS <target_database>.<target_schema>.bp_ingress_rule
    MODE = INGRESS
    TYPE = IPV4
    VALUE_LIST = ('<worker_egress_ip_1>/32', '<worker_egress_ip_2>/32');
  ```

- Create a network policy referencing the network rule:
  ```sql
  CREATE NETWORK POLICY IF NOT EXISTS bp_network_policy
    ALLOWED_NETWORK_RULE_LIST = ('<target_database>.<target_schema>.bp_ingress_rule')
    COMMENT = 'Allow BladePipe worker egress IPs to connect to Snowflake';
  ```

- Bind the network policy to the dedicated sync user (or append the rule to your existing account-level Network Policy):
  ```sql
  ALTER USER <bp_user> SET NETWORK_POLICY = bp_network_policy;
  ```

### 2. Authentication Policy

- Create a service user with default role and warehouse:
  ```sql
  CREATE USER IF NOT EXISTS <bp_user>
    TYPE = SERVICE
    DEFAULT_ROLE = <bp_role>
    DEFAULT_WAREHOUSE = <target_warehouse>
    DEFAULT_NAMESPACE = <target_database>.<target_schema>;

  GRANT ROLE <bp_role> TO USER <bp_user>;
  ```

- Create an authentication policy allowing PAT authentication from JDBC drivers:
  ```sql
  CREATE AUTHENTICATION POLICY IF NOT EXISTS <target_database>.<target_schema>.bp_auth_policy
    AUTHENTICATION_METHODS = ('PROGRAMMATIC_ACCESS_TOKEN')
    CLIENT_TYPES = ('DRIVERS')
    COMMENT = 'Allow PAT authentication from JDBC drivers for BladePipe';
  ```

- Bind the network policy and authentication policy to the service user:
  ```sql
  ALTER USER <bp_user> SET NETWORK_POLICY = bp_network_policy;
  ALTER USER <bp_user> SET AUTHENTICATION POLICY <target_database>.<target_schema>.bp_auth_policy;
  ```

- Generate a Programmatic Access Token (restricting to `<bp_role>` with an appropriate expiration period):
  ```sql
  ALTER USER <bp_user> ADD PROGRAMMATIC ACCESS TOKEN bp_jdbc_pat
    ROLE_RESTRICTION = '<bp_role>'
    DAYS_TO_EXPIRY = 90
    COMMENT = 'PAT for BladePipe Snowflake target connection';
  ```

  :::warning
  - The `token_secret` returned by `ADD PROGRAMMATIC ACCESS TOKEN` is **displayed only once**. Save it securely.
  - When adding the Snowflake DataSource in BladePipe, enter `<bp_user>` as **Account**, paste the `token_secret` as **Password**, enter `<bp_role>` as **Role** (matching `ROLE_RESTRICTION`), and enter `<target_warehouse>` as **Warehouse**.
  - Generate a new token and update the password in BladePipe DataSource settings before the PAT expires to avoid DataJob interruption.
  :::
