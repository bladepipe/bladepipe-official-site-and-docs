export const ObForOracle = {
    prepare: [
        {
            key: 'Incremental Sync Preparation',
            desc: 'See [Preparation for OceanBase for Oracle 4.x Incremental Sync](../../datasource_func/ObForOracle/prepare_for_obo_4x).'
        },
        {
            key: 'Port Preparation',
            desc: 'Allow the Worker to connect to OceanBase SQL ports (e.g., 2881 / 2883); for 4.x direct CDC, allow access to all OBServer RPC ports (default 2882, no LogProxy required); for 3.x LogProxy mode, allow access to LogProxy ports (e.g., 2983).'
        }
    ],
    params: [
        {
            key: 'needJsonEscape',
            desc: 'Escape special characters in JSON to be written to the target database.'
        },
        {
            key: 'fullDataSqlConditionEnabled',
            desc: 'Add filtering conditions in SQL during source data scanning. It only works in Full Data migration.'
        },
        {
            key: 'eventStoreSize',
            desc: 'Cache size for parsed incremental events.'
        },
        {
            key: 'clusterUrl',
            desc: 'OceanBase cluster URL (similar to a name server).'
        },
        {
            key: 'obLogProxyHost',
            desc: 'LogProxy service address, typically in the format <b>ip:2983</b>. Required for LogProxy incremental mode.'
        },
        {
            key: 'rpcPortList',
            desc: 'RPC ports for OceanBase server nodes. If the host parameter is ip1;ip2, this parameter should be port1;port2. Common port is <b>2882</b>. Required for LogProxy incremental mode.'
        },
        {
            key: 'syncAccount',
            desc: 'Account for LogProxy to connect to OceanBase server (optional).'
        },
        {
            key: 'syncPwd',
            desc: 'Password for LogProxy to connect to OceanBase server (optional).'
        },
        {
            key: 'tenant',
            desc: 'The tenant where the subscribed tables reside.'
        },
        {
            key: 'clusterName',
            desc: 'OceanBase cluster name.'
        },
        {
            key: 'workingMode',
            desc: 'Libobcdc parameter that LogProxy depends on. The default value is <b>storage</b>.'
        },
        {
            key: 'cdcRpcEndpointMapping',
            desc: 'Maps internal OBServer RPC endpoints to Worker-reachable endpoints for 4.x direct CDC in NAT/container environments (format: <b>internalIp:2882=reachableIp:port</b>, semicolon-separated).'
        }
    ],
    examples: [],
    master_function: [
        {
            key: 'Native Direct CDC Incremental Sync (4.x)',
            desc: 'Directly fetches and parses PALF logs via OBServer RPC (2882) for OceanBase for Oracle 4.x without deploying OBLogProxy, supporting multi-node failover, dynamic LS changes, and Tablet Transfer.'
        },
        {
            key: 'LogProxy-based Incremental Sync (3.x)',
            desc: 'Support incremental data synchronization based on [OceanBase LogProxy](https://github.com/oceanbase/oblogproxy).'
        }
    ]
}
