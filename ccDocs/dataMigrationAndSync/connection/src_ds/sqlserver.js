const SQLServer = {
    prepare: [
        {
            key: '账号权限',
            desc: '文档：[SQL Server 需要的权限](/docs/dataMigrationAndSync/datasource_func/SqlServer/privs_for_sqlserver)'
        },
        {
            key: '开启 SQL Server CDC',
            desc: '由 DBA 在主库上执行 **sys.sp_cdc_enable_db**，为源数据库启用 CDC。'
        },
        {
            key: '增量表模式',
            desc: '连接主库时，按是否需要同步 DDL [选择 CDC 模式](/docs/dataMigrationAndSync/datasource_func/SqlServer/sync_cdc_cdc)。[从 Always On 备库同步](/docs/dataMigrationAndSync/datasource_func/SqlServer/sqlserver_always_on)时只支持静态 CDC。'
        }
    ],
    notice: [
        {
            key: '表结构变更',
            desc: '目标端为关系型数据库时，参见 [SQL Server 源端表结构变更](/docs/dataMigrationAndSync/datasource_func/SqlServer/sqlserver_ddl)。'
        }
    ],
    params: [
        {
            key: 'maxTxsPerIteration',
            desc: 'SQL Server 增量源端 CDC 每次最大扫描事务数'
        },
        {
            key: 'scanParallel',
            desc: '全量阶段：并发扫描表数量<br/>增量阶段：并发扫描 CDC 表数量'
        },
        {
            key: 'eventStoreSize',
            desc: '缓存解析完毕的增量事件缓存大小'
        }
    ],
    faq: [
        '[出现 TLS10 is not accepted 问题该怎么办?](../../../faq/solve_sqlserver_tls)'
    ]
}

export {
    SQLServer
}
