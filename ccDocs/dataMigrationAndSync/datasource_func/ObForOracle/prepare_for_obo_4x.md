---
id: prepare_for_obo_4x
title: OceanBase for Oracle 4.x 增量同步准备
description: 本文介绍 OceanBase for Oracle 4.x 增量同步前的准备动作。
---

本文介绍 OceanBase for Oracle 4.x 增量同步前的准备工作。

## 准备动作 1 - 检查网络与端口连通性

1. 确保 CloudCanal 迁移同步节点（Worker / Sidecar）可连通以下端口：
   - **SQL 端口**：OBServer 端口（默认 2881）或 ODP 端口（默认 2883）。
   - **OBServer RPC 端口（默认 2882）**：需连通目标租户所有日志流副本所在的 OBServer 节点。
2. 登录目标 Oracle 租户，查询所有需要放通的 OBServer 地址和 RPC 端口：
   ```sql
   SELECT LS_ID, SVR_IP, SVR_PORT, ROLE FROM SYS.DBA_OB_LS_LOCATIONS;
   ```
3. 若存在 NAT 或端口转发导致 Worker 无法直连查询结果中的 SVR_IP:SVR_PORT，请在数据源或任务参数中配置 **cdcRpcEndpointMapping**，将所有节点地址映射为 Worker 可访问的地址，多个节点以英文分号分隔：
   ```text
   10.0.0.11:2882=192.168.1.11:12882;10.0.0.12:2882=192.168.1.12:12882;10.0.0.13:2882=192.168.1.13:12882
   ```

## 准备动作 2 - 创建账号与授权

使用目标 Oracle 租户的 SYS 账号登录，选择以下任意一种方式执行授权（将 SQL 中的账号和密码替换为实际值）。

### 方式一：快捷授权（推荐）

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

GRANT CREATE SESSION TO <your_account>;
GRANT SELECT ANY DICTIONARY TO <your_account>;
```

### 方式二：最小化视图授权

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

## 准备动作 3 - 添加数据源

在控制台添加 OceanBase for Oracle 4.x 数据源时，按以下要求配置：

1. **租户名（tenant）**：填写目标 Oracle 租户名。
2. **集群名（clusterName）**：通过 ODP（2883 端口）连接时必填；直连 OBServer（2881 端口）时按需填写。
