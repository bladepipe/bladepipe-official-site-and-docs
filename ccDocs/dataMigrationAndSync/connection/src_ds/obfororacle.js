export const ObForOracle = {
    prepare: [
        {
            key: '账号权限',
            desc: '文档：[OceanBase for Oracle 需要的权限](../../datasource_func/ObForOracle/privs_for_obo)'
        },
        {
            key: '增量同步准备',
            desc: '文档：[OceanBase for Oracle 4.x 增量同步准备](../../datasource_func/ObForOracle/prepare_for_obo_4x)'
        },
        {
            key: '网络准备',
            desc: '迁移同步节点（sidecar）可连接 OceanBase SQL 端口（如 2881 / 2883）；4.x 直连 CDC 需连通各 OBServer RPC 端口（默认 2882，无需 LogProxy）；3.x LogProxy 模式需连通 LogProxy 端口（如 2983）'
        }
    ],
    params: [
        {
            key: 'needJsonEscape',
            desc: '将 json 中特殊字符进行转义，以写入到对端'
        },
        {
            key: 'fullDataSqlConditionEnabled',
            desc: '将过滤条件拼入 SQL 中进行源端数据扫描，此参数只针对全量迁移有效'
        },
        {
            key: 'eventStoreSize',
            desc: '缓存解析完毕的增量事件缓存大小'
        },
        {
            key: 'clusterUrl',
            desc: 'OceanBase 集群地址服务(类 name server)'
        },
        {
            key: 'obLogProxyHost',
            desc: 'LogProxy 服务地址，常见格式为 <b>ip:2983</b>，LogProxy 增量模式必填项'
        },
        {
            key: 'rpcPortList',
            desc: 'OceanBase server 节点 RPC 端口，如 host 参数为 ip1;ip2, 则此参数对应为 port1;port2, 常见端口 <b>2882</b> ,LogProxy 增量模式必填项'
        },
        {
            key: 'syncAccount',
            desc: 'LogProxy 连接 OceanBase server 的账号（可选）'
        },
        {
            key: 'syncPwd',
            desc: 'LogProxy 连接 OceanBase server 的密码（可选）'
        },
        {
            key: 'tenant',
            desc: '需要订阅表所在的 tenant'
        },
        {
            key: 'clusterName',
            desc: 'OceanBase 集群名称'
        },
        {
            key: 'workingMode',
            desc: 'LogProxy 依赖的 libobcdc 参数，默认值为 <b>storage</b>'
        },
        {
            key: 'cdcRpcEndpointMapping',
            desc: '4.x 直连 CDC 模式下 OBServer 内部 RPC 地址到可达地址的映射，格式为 <b>内网IP:2882=可达IP:端口</b>，多个以分号分隔（NAT/容器场景按需配置）'
        }
    ],
    examples: [],
    master_function: [
        {
            key: '基于原生直连 CDC 模式的增量同步（4.x）',
            desc: 'OceanBase for Oracle 4.x 原生直连 OBServer RPC（2882）解析 PALF 日志，无需部署 OBLogProxy，支持多节点高可用切主、动态 LS 增删与 Tablet Transfer'
        },
        {
            key: '基于 LogProxy 模式的增量同步（3.x）',
            desc: '支持基于 [OceanBase LogProxy](https://github.com/oceanbase/oblogproxy) 进行增量数据同步'
        }
    ]
}
