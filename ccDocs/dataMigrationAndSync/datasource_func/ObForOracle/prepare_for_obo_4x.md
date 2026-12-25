---
id: prepare_for_obo_4x
title: OceanBase for Oracle 4.x 增量同步准备
description: CloudCanal 针对 OceanBase for Oracle 4.x 提供原生直连 CDC 增量同步，无需部署 OBLogProxy。本文介绍同步前的准备动作。
---

CloudCanal 针对 OceanBase for Oracle 4.x 提供**原生直连 CDC** 增量同步能力，Worker 直接通过 OBServer RPC 端口（默认 `2882`）拉取 PALF 日志，**无需额外部署 OBLogProxy / libobcdc**。本文介绍数据同步前的准备工作。

## 注意事项与限制

- **高可用与动态变更**：支持多节点 LS 切主、节点故障自动切换副本与恢复回切、运行时动态新增/下线 LS，以及后台分区均衡迁移（Tablet Transfer）。
- **本地缓存空间**：Worker 会在本地目录（`~/cloudcanal/data/obo/<taskName>`）使用 RocksDB 临时缓存未提交与待全局排序的事务行数据，请为 Worker 预留充足磁盘空间。
- **行外大对象（Out-row LOB）**：当前暂不支持解析行外存储的大 LOB 内容（行内 LOB 正常支持）。
- **特殊拓扑变更 DDL**：暂不支持 `EXCHANGE PARTITION` 类修改 Tablet-Table 映射的 DDL。

## 准备动作 1 - 检查网络与 RPC 端口连通性

1. 确保 CloudCanal 迁移同步节点（Worker / Sidecar）可连通以下端口：
   - **SQL 端口**：OBServer 端口（默认 `2881`）或 ODP（OBProxy）端口（默认 `2883`）。
   - **OBServer RPC 端口（默认 `2882`）**：需连通该租户所有日志流副本所在的 OBServer 节点，以支持多节点拉取与切主/故障自动切换。
2. 登录目标 Oracle 租户，查询各日志流（LS）副本及对应的 `SVR_IP:SVR_PORT`：
   ```sql
   SELECT LS_ID, SVR_IP, SVR_PORT, ROLE FROM SYS.DBA_OB_LS_LOCATIONS;
   ```
3. **NAT / 容器端口映射场景（可选）**：若 `SYS.DBA_OB_LS_LOCATIONS` 返回的是 Worker 无法直接访问的内网 IP/端口，可在数据源或任务参数中配置 **`cdcRpcEndpointMapping`**，将所有 OBServer 的内部地址映射为 Worker 可达地址，多个节点以 `;` 分隔：
   ```text
   10.0.0.11:2882=192.168.1.11:12882;10.0.0.12:2882=192.168.1.12:12882;10.0.0.13:2882=192.168.1.13:12882
   ```

## 准备动作 2 - 确认日志数据字典基线可用

OceanBase 4.x 原生直连 CDC 启动时依赖持久化在系统日志流（`SYS_LS`）中的数据字典基线，用于精确还原启动位点（SCN）时刻的表结构与日志流成员。

1. 登录目标 Oracle 租户，查询最近的日志字典快照记录：
   ```sql
   SELECT SNAPSHOT_SCN, REPORT_TIME, START_LSN, END_LSN
   FROM SYS.DBA_OB_DATA_DICTIONARY_IN_LOG
   ORDER BY SNAPSHOT_SCN DESC FETCH FIRST 5 ROWS ONLY;
   ```
2. 确认至少存在一条早于任务启动时间且对应 PALF 日志尚未被回收的字典记录。
   :::tip
   若租户刚刚创建尚未生成首次日志字典快照，请等待 OceanBase 完成首次字典持久化后再启动增量任务；同时请确保 PALF 日志保留空间充足，避免早于启动位点的字典或事务日志被提前回收。
   :::

## 准备动作 3 - 创建账号与授权

使用目标 Oracle 租户下的 `SYS` 账号执行以下授权语句（请替换 `<your_account>` 和 `<your_password>`）。

### 方式一：快捷授权（推荐）

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

GRANT CREATE SESSION TO <your_account>;
GRANT SELECT ANY DICTIONARY TO <your_account>;
```

### 方式二：最小化视图授权

```sql
CREATE USER <your_account> IDENTIFIED BY "<your_password>";

-- 1. 基础登录权限
GRANT CREATE SESSION TO <your_account>;

-- 2. 直连 CDC 增量必需的系统视图
GRANT SELECT ON SYS.DBA_OB_TENANTS TO <your_account>;
GRANT SELECT ON SYS.GV$OB_PARAMETERS TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_LS_LOCATIONS TO <your_account>;
GRANT SELECT ON SYS.DBA_OB_DATA_DICTIONARY_IN_LOG TO <your_account>;
GRANT SELECT ON SYS.ALL_VIRTUAL_TENANT_TIME_ZONE_NAME_REAL_AGENT TO <your_account>;
GRANT SELECT ON SYS.ALL_VIRTUAL_TENANT_TIME_ZONE_TRANSITION_TYPE_REAL_AGENT TO <your_account>;

-- 3. 推荐授予：用于预加载索引 tablet 提前过滤，降低无关日志解码开销（未授予时将降级跳过优化）
GRANT SELECT ON SYS.DBA_OB_TABLE_LOCATIONS TO <your_account>;
```

## 准备动作 4 - 控制台数据源与任务配置注意点

1. **连接串参数**：
   - **租户名（`tenant`）**：填写目标 Oracle 租户名（与 `SYS.DBA_OB_TENANTS.TENANT_NAME` 一致）。
   - **集群名（`clusterName`）**：通过 ODP（`2883` 端口）连接时**必填**，CloudCanal 会自动拼装为 `user@tenant#clusterName`；直连 OBServer（`2881` 端口）时可按实际环境选填。
2. **无需填写 LogProxy 参数**：OceanBase 4.x 直连模式下，无需配置 `obLogProxyHost`、`rpcPortList`、`clusterUrl`、`syncAccount`、`syncPwd` 等 LogProxy 专属参数。