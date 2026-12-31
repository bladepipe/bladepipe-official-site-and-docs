---
id: privs_for_snowflake
title: Snowflake 需要的权限
description: CloudCanal 在做 Snowflake 对端的数据迁移同步时，需要为账号和角色配置相应的对象权限与安全策略（Network Policy、Authentication Policy）。
---

本文介绍 Snowflake 作为目标端，CloudCanal 所需的 **角色权限**、**账号认证** 以及 **安全策略** 配置。

如果 Snowflake 角色已经具备高权限（如目标库 的 Owner / ACCOUNTADMIN / SYSADMIN ），可跳过部分对象权限授予。

## 权限概览

Snowflake 采用基于角色的访问控制（RBAC），需先将权限授予指定 **Role**，再将该 Role 授予连接 **User**。

| 使用场景                                    | 需要的权限范围                                                          | 说明                                                                                  |
|-----------------------------------------|------------------------------------------------------------------|-------------------------------------------------------------------------------------|
| 添加数据源 / 连接测试 / 元数据获取                    | 目标 Warehouse 、Database 和 Schema **USAGE**                        | SELECT 1、SELECT CURRENT_VERSION()、INFORMATION_SCHEMA 查询、SHOW PRIMARY KEYS IN SCHEMA |
| 结构迁移                                    | 目标 Schema **CREATE TABLE**                                       | 自动创建目标表与主键, **目标 Database 与 Schema 需提前创建**                                          |
| 全量迁移 / 增量同步 / 数据订正                      | 目标 Schema **USAGE**，目标表 **SELECT**、**INSERT**、**UPDATE**、**DELETE** | 创建临时暂存表（CREATE TEMPORARY TABLE）并执行 MERGE INTO                                       |
| 数据校验                                    | 目标表 **SELECT**                                                   | 按主键读取目标表数据与源端比对                                                                     |
| 清空目标表 / 周期全量          | 目标表 **TRUNCATE**（或 **OWNERSHIP**）                                | 开启「全量前清空目标表」、CYCLE_FULL 前置 TRUNCATE_TARGET 、同步 TRUNCATE TABLE 时需要                   |
| DDL 同步 | 目标表 **OWNERSHIP**（另需 Schema **CREATE TABLE**）                    | /                                                                                   |

## 角色与对象权限配置

以下需有授权权限的角色（如 SECURITYADMIN / ACCOUNTADMIN / 目标对象 Owner）执行，请替换 `<>` 中的占位符。

### 1. 创建专用角色

```sql
CREATE ROLE IF NOT EXISTS <cc_role>;
GRANT USAGE, OPERATE ON WAREHOUSE <target_warehouse> TO ROLE <cc_role>;
GRANT USAGE ON DATABASE <target_database> TO ROLE <cc_role>;
GRANT USAGE ON SCHEMA <target_database>.<target_schema> TO ROLE <cc_role>;
```

### 2. 结构迁移

```sql
GRANT CREATE TABLE ON SCHEMA <target_database>.<target_schema> TO ROLE <cc_role>;
```

### 3. 全量、增量写入与校验权限

```sql
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE
  ON ALL TABLES IN SCHEMA <target_database>.<target_schema>
  TO ROLE <cc_role>;

GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE
  ON FUTURE TABLES IN SCHEMA <target_database>.<target_schema>
  TO ROLE <cc_role>;
```

如只需授权单张表，可改为表级授权：

```sql
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE
  ON TABLE <target_database>.<target_schema>.<target_table>
  TO ROLE <cc_role>;
```

### 4. DDL 同步

- **任务配置的 Role 建的表**：该 Role 自动成为表 Owner，无需额外转移权限。
- **其他 Role 创建的表**：将目标表 OWNERSHIP 转移给同步使用的 Role（保留原授权）：
  ```sql
  GRANT OWNERSHIP ON TABLE <target_database>.<target_schema>.<target_table>
  TO ROLE <cc_role> COPY CURRENT GRANTS;
  ```

## 安全策略配置（Security Policies）

CloudCanal 使用 Snowflake JDBC 驱动传入 **Programmatic Access Token（PAT）** 进行连接。

### 1. 网络策略（Network Policy）

- 创建入站网络规则，填写 CloudCanal 迁移同步节点出口 IP 或网段（IPv4）
  ```sql
  CREATE NETWORK RULE IF NOT EXISTS <target_database>.<target_schema>.cc_ingress_rule
    MODE = INGRESS
    TYPE = IPV4
    VALUE_LIST = ('<worker_egress_ip_1>/32', '<worker_egress_ip_2>/32');
  ```
  
- 创建网络策略并关联网络规则
  ```sql
  CREATE NETWORK POLICY IF NOT EXISTS cc_network_policy
    ALLOWED_NETWORK_RULE_LIST = ('<target_database>.<target_schema>.cc_ingress_rule')
    COMMENT = 'Allow CloudCanal worker egress IPs to connect to Snowflake';
  ```

- 绑定到专用同步账号（或在现有账号级 Network Policy 中追加该规则）
  ```sql
  ALTER USER <cc_user> SET NETWORK_POLICY = cc_network_policy;
  ```

### 2. 认证策略（Authentication Policy）

- 创建服务账号并绑定默认角色与仓库
  ```sql
  CREATE USER IF NOT EXISTS <cc_user>
    TYPE = SERVICE
    DEFAULT_ROLE = <cc_role>
    DEFAULT_WAREHOUSE = <target_warehouse>
    DEFAULT_NAMESPACE = <target_database>.<target_schema>;

  GRANT ROLE <cc_role> TO USER <cc_user>;
  ```
  
- 创建认证策略，允许通过 JDBC 驱动使用 PAT 认证
  ```sql
  CREATE AUTHENTICATION POLICY IF NOT EXISTS <target_database>.<target_schema>.cc_auth_policy
    AUTHENTICATION_METHODS = ('PROGRAMMATIC_ACCESS_TOKEN')
    CLIENT_TYPES = ('DRIVERS')
    COMMENT = 'Allow PAT authentication from JDBC drivers for CloudCanal';
  ```
  
- 将网络策略与认证策略绑定到服务账号
  ```sql
  ALTER USER <cc_user> SET NETWORK_POLICY = cc_network_policy;
  ALTER USER <cc_user> SET AUTHENTICATION POLICY <target_database>.<target_schema>.cc_auth_policy;
  ```

- 生成 Programmatic Access Token（建议限定角色并合理设置过期天数）
  ```sql
  ALTER USER <cc_user> ADD PROGRAMMATIC ACCESS TOKEN cc_jdbc_pat
    ROLE_RESTRICTION = '<cc_role>'
    DAYS_TO_EXPIRY = 90
    COMMENT = 'PAT for CloudCanal Snowflake target connection';
  ```

  :::warning
  - ADD PROGRAMMATIC ACCESS TOKEN 返回的 token_secret **仅展示一次**，请妥善保存。
  - 在 CloudCanal 添加 Snowflake 数据源时，**账号**填写 `<cc_user>`，**密码**直接填写该 token_secret，**Role** 填写 `<cc_role>`（需与 ROLE_RESTRICTION 一致），**Warehouse** 填写 `<target_warehouse>`。
  - PAT 到期前需提前生成新 Token 并在 CloudCanal 数据源管理中更新密码，避免任务因凭证过期中断。
  :::