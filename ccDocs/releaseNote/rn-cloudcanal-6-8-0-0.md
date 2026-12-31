---
id: rn-cloudcanal-6-8-0-0
title: 6.8.0.0
---

## CloudCanal-6.8.0.0

发版时间:2026年12月30日 版本号: 6.8.0.0

## 亮点

- 支持 [**OceanBase Oracle** 4.x 源端原生直连增量同步](https://www.clougence.com/docs/dataMigrationAndSync/datasource_func/ObForOracle/prepare_for_obo_4x)，无 LogProxy 部署依赖
- 支持 **MySQL** / **PostgreSQL** / **Oracle** -> **StarRocks** / **Doris** / **Kafka** 、**MySQL** -> **GreptimeDB** 历史操作，即增删改均转成整行数据 INSERT，带位点和操作类型，且幂等，便于实施数据库操作精确审计、实时风险控制等业务，参考文档 [操作历史任务](https://www.clougence.com/docs/operation/job_manage/create_job/create_operation_history_job)。

## 新链路

- 开放 **SQL Server** -> **[Snowflake](https://www.clougence.com/docs/dataMigrationAndSync/datasource_func/Snowflake/privs_for_snowflake)** 结构迁移/全量迁移/增量同步（CDC 与 定时扫描）/数据校验/数据订正/DDL（加列/减列/modify）
- 开放 **PostgreSQL** -> **TiDB** 结构迁移/全量迁移/增量同步/数据校验/数据订正/DDL（加列/减列/modify/rename/truncate）

## 新特性

- 支持 Redis 按各主节点的读取进度发送心跳，并在任务监控显示复制积压字节数
- 支持 Redis 设置复制连接的读取限速和缓冲大小，并监控解析队列长度和防循环耗时
- 支持 Redis 集群双向同步，保留同槽事务和相关命令的写入顺序
- 支持 Redis 按错误关键词跳过不支持的快照类型，并继续处理其他键
- 支持 达梦源端指定 TOP_ORDER_OPT_FLAG Hint 参数，可优化全量数据扫描速度（新增参数：topOrderOptHint）
- 支持 达梦源端增量同步心跳机制，无需建心跳表
- 支持 Snowflake 目标端预留类型长度选项（参数：reservedSize），默认关闭。开启后，建表及列 DDL（新增/修改列）会为字符、二进制、时间精度和数值（DECIMAL）类型统一预留长度与精度
- 支持 全新的 GreptimeDB 全量和增量写入器，采用有界批处理和异步写入，具备更好的性能
- 支持 IoTDB 对端设备模板自动激活与模板元数据共享复用
- 支持 MySQL / PostgreSQL / Oracle 增量数据行带变更位点信息
- 支持 Oracle / PostgreSQL -> StarRocks 3.5+ 版本 comment on column 语句
- 支持 GuassDB 指定 haHost 以适配启用了线程池的实例
- 支持 GaussDB 源端 smalldatetime 和 datetime 类型
- 支持 Hudi 连接 HMS 用于发现和同步表结构
- 支持 Prometheus 监控查询与指标采集双向鉴权（HTTP Basic Auth 与 Bearer Token，未配置时默认不开启）
- 支持 SQL Server 动态 CDC 表模式获取最新位点
- 支持 任务参数过滤性能参数显示，参数调整更加方便
- 支持 控制台在打包时校验数据库升级记录，阻止修改已发布的迁移

## 优化

- 优化 SAP HANA 表级 CDC 跨页扫描，减少 PENDING_REPLAY 模式下的无关事务回放
- 优化 MongoDB 和 Amazon DocumentDB 变更流过滤，降低源端 CPU 开销
- 优化 Redis 增量任务的启动和恢复，支持选择是否复制已有数据，以及是否保留源库号
- 优化 Redis 哨兵和集群的主节点发现、切换和续传，按配置的毫秒数执行连接超时
- 优化 Redis 多库全量迁移，支持按库恢复进度，保留键值、集合顺序和到期时间
- 优化 Redis 按库校验和订正，识别缺失键和多字段差异，保留订正前已从源端删除的键所对应的目标数据
- 优化 Redis 首次快照的分批读取，保留大键的全部元素和写入顺序
- 优化 Redis 增量命令过滤，默认过滤发布消息，保留 SET KEEPTTL 的原到期时间
- 优化 MySQL 系列全量写入连接池复用，解决按并发线程重复建池导致连接数膨胀的问题
- 优化 MySQL 增量数据导入与双向同步并发写入策略（新增 KEY_IMPORT_OPTIMIZE），解决单表大批量插入及混合 DML 无法按主键并发合并写入的问题
- 优化 IoTDB 对端动态设备同步性能与内存占用，收敛连接池及元数据缓存
- 优化 达梦源端增量同步 DDL 解析器，支持常见的 Modity Column / Add Column / Drop Column
- 优化 达梦源端增量同步性能，降低机器资源消耗（宽表同步，性能提升 50%，资源消耗降低 80%）
- 优化 Oracle ANTLR 词法缓存与语法预测，大幅降低 DDL 解析耗时
- 优化 MySQL/PolarDb MySQL/PolarDb-X MySQL/OceanBase MySQL/TiDB ANTLR 列清单和标识符解析，降低宽视图 DDL 耗时
- 优化 PostgreSQL/KingbaseES/Vastbase/TDSQL PostgreSQL WAL 空读添加逐步退避，降低空闲 CPU 占用
- 优化 数据校验与订正能力判定机制，统一为规则化配置，补齐 AuroraMySQL/MariaDB/OceanBase -> MongoDB/DocumentDB 等链路的数据订正能力，并移除 MongoDB/DocumentDB ->  Kafka 误配的校验选项
- 优化 任务调度与规格变更时的并发锁机制，为任务调度关系增加唯一约束，降低并发挂载与迁移场景下的死锁风险
- 优化 订正任务位点管理与完成判定逻辑，确保位点单调推进并在全部表写入完成后再上报完成状态
- 优化 参数修改页面筛选参数名称的交互方式，可模糊匹配选择并搜索，提升操作效率
- 优化 创建任务数据源配置加载与交互体验，减少不必要配置干扰
- 优化 创建任务功能配置为按链路真实能力动态下发并支持分组展示，任务创建前即可做完特定配置（如双向同步、历史数据同步等）
- 优化 控制台 访问 HTTPS Prometheus 时的证书主机名校验，兼容内网 IP 与自签证书场景
- 优化 控制台 HTTP 客户端日志脱敏，避免请求头鉴权信息及 URL 凭据在异常日志中泄漏

## 问题修复

- 修复 控制台 Actuator 未授权访问安全漏洞问题，移除对 Actuator 的依赖  [安全问题]
- 修复 命令转发鉴权不充分导致 控制台 可能的远程代码执行 [安全问题]
- 修复 任务名称无校验导致 控制台 可能的远程代码执行 [安全问题]
- 修复 提交 控制台 升级时检查安装包是否存在的逻辑，以避免可能的远程代码执行 [安全问题]
- 修复 异步任务未检查 consoleTaskId 和 consoleJobId 的关系，可能导致的横向越权 [安全问题]
- 修复 自定义代码相关接口未检查 pkgId 和 dataJobId 的关系，可能导致的横向越权 [安全问题]
- 修复 私有部署中注册接口可被调用的问题 [安全问题]
- 修复 MySQL 测试链接注入 allowLoadLocalInfile 导致的 Sidecar 任意文件读取外泄 [安全问题]
- 修复 控制台告警条件 Aviator 表达式注入的 控制台 远程代码执行 [安全问题]
- 修复 获取 Sidecar 安装信息接口未充分鉴权的问题 [安全问题]
- 修复 日志读取接口未检查 任务id 与 步骤id 之间的关系导致的横向越权 [安全问题]
- 修复 RdbMetaSchema 相关接口未充分鉴权导致的横向越权[安全问题]
- 修复 日志查询转发的鉴权不充分导致的 wsn 泄漏 [安全问题]
- 修复 控制台 之间转发消息鉴权不充分导致的远程代码执行 [安全问题]
- 修复 Snowflake 目标端增量合并去重主键索引错位及空表/订正任务无法收敛的问题。
- 修复 Snowflake 目标端 DATE 类型写入时区双重偏移及二进制字段写入重试与校验异常的问题。
- 修复 Snowflake 目标端 创建任务预检被跳过及 DDL 切库标识符未转义的问题。
- 修复 Snowflake 目标端写入带时区时间类型（TIMESTAMP_TZ / TIMESTAMP_LTZ）绑定失败及校验精度不一致的问题。
- 修复 Snowflake 目标端 BOOLEAN 类型在数据校验中因布尔值大小写差异误报不一致的问题。
- 修复 Snowflake 修改列 DDL 将 NOT NULL 直接拼在 SET DATA TYPE 后导致执行报错的问题，并支持拆分同步列类型、nullable 与注释变更
- 修复 Snowflake SQL 解析器不支持表/列注释、CLUSTER BY、ARRAY、带 Schema 的表重命名及 CURRENT_TIMESTAMP() 等语法导致 DDL Predict 失败的问题
- 修复 Redshift 目标在全量迁移过滤空批及数据订正结束阶段丢弃异步位点提交导致任务无法完成的问题
- 修复 ClickHouse 异步写入（ROW_BINARY_ASYNC）在多表全量迁移及数据订正结束阶段因队列残留空行批次导致任务卡死的问题
- 修复 SAP HANA 表级 CDC 旧值覆盖新值及已删除数据重新出现的问题
- 修复 MySQL 增量事务写入异常重试逻辑，解决事务连接泄漏、断连误推进位点及异常降级导致事务部分提交问题
- 修复 TDSQL-C MySQL/TDSQL MySQL 解析表元数据未过滤非法 DATETIME/TIMESTAMP 默认值的问题
- 修复 开启 DDL 后元数据刷新的增量同步任务在跳过不支持的列 DDL 时触发空指针异常的问题
- 修复 达梦/MySQL/PostgreSQL/Oracle/ClickHouse/MongoDB 等数据源在数据订正涉及多表（或 Oracle 单表拆批）时，位点过早判定结束并提前停止任务，导致部分表写入中断或丢数的问题
- 修复 SAP HANA 源端结构迁移遇到未知类型的索引报错的问题
- 修复 PostgreSQL 源端任务在数据处理步骤批量操作无效的问题
- 修复 数据订正过程中源端差异记录已全部被删除或续传跳过全部行时，任务报空指针或无法正常结束的问题
- 修复 全量同步分区表任务断点续传会重跑整个分区
- 修复 MySQL -> MySQL/SQL Server/StarRocks 修改订阅时，增加库选择目标库时无法重复选择的问题
- 修复 MySQL -> StarRocks/Doris CSV 全量和增量写入时，SQL NULL 被写成文本 null、列分隔符丢失，或对 null 调用 toString 导致任务异常的问题
- 修复 IoTDB 连接池最大连接数及等待超时配置未生效的问题
- 修复 Redis 目标事务中有命令写入失败时，任务仍确认整批成功并推进复制位置的问题
- 修复 Redis 和 ElastiCache 修改任务用户名后无法登录，以及旧任务再次保存时加密用户名的问题
- 修复 MySQL -> MySQL 全量同步时，源库 TIME 列负值被改写的问题
- 修复 MySQL -> MongoDB 全量同步时，源库 TIME 列负值被改写的问题
- 修复 PolarDB-X 作为源全量同步时，负 TIME 读取抛异常导致任务无法完成的问题
- 修复 OceanBase 作为源全量同步时，绝对值小于 1 小时的负 TIME 符号丢失的问题
- 修复 TiDB 作为源全量同步/校验时，负 TIME 读取符号丢失及负值抛异常导致数据不一致、校验任务无法完成的问题
- 修复 内置数据校验对负 TIME 差异漏报的问题
- 修复 MySQL/Oracle/SQL Server/达梦 源端增量 Druid 解析器解析错误导致单条多列 DDL 同步漏执行的问题
- 修复 MySQL -> StarRocks 同步时保留字列名导致的 StreamLoad 失败，保证 VARBINARY 按原始字节写入
- 修复 MySQL -> StarRocks CSV 全量和增量写入 SQL NULL 时漏掉列分隔符的问题
- 修复 TiDB 源端并发写入时提前推进水位导致的增量漏读
- 修复 TiDB 同一毫秒内逻辑 TSO 推进后 DDL 卡住的问题
- 修复 自定义代码文件名未校验特殊字符可能导致的路径穿越
- 修复 数据源 ID 和安全文件未校验特殊字符可能导致的路径穿越
- 修复 Console/Sidecar 自动升级入口的检查连接，在非手动输入模式下，仍然会采用前端传递的 host 和 port
- 修复 调整任务规格或并发调度、卸载任务时，机器已分配任务内存统计可能不准或出现负数的问题
- 修复 Kubernetes 部署模板中 Prometheus 采集 Console 指标端口配置错误（8111 改为 8084）的问题
- 修复 创建任务时多次切换源端和目标端数据源，在某些情况下出现数据库映射展示异常的问题
- 修复 存在映射规则时表达式模式任务异常的问题
- 修复 拆分任务时，老任务恢复位点的异步任务步骤报错的问题
