const SQLServer = {
    prepare: [
        {
            key: 'Permissions for Account',
            desc: 'See [Required Permissions for SQL Server](/docs/dataMigrationAndSync/datasource_func/SqlServer/privs_for_sqlserver/).'
        },
        {
            key: 'Enable SQL Server CDC',
            desc: 'Have a DBA run **sys.sp_cdc_enable_db** on the primary to enable CDC for the source database.'
        },
        {
            key: 'Incremental Table Mode',
            desc: 'On the primary, [choose a CDC mode](/docs/dataMigrationAndSync/datasource_func/SqlServer/sync_cdc_mode/) based on your DDL requirements. An [Always On readable secondary](/docs/dataMigrationAndSync/datasource_func/SqlServer/sqlserver_always_on/) requires static CDC.'
        }
    ],
    notice: [
        {
            key: 'Schema Changes',
            desc: 'For relational targets, see [SQL Server Source Schema Changes](/docs/dataMigrationAndSync/datasource_func/SqlServer/sqlserver_ddl/).'
        }
    ],
    params: [
        {
            key: 'maxTxsPerIteration',
            desc: 'Maximum number of transactions to scan each time in incremental data sync.'
        },
        {
            key: 'scanParallel',
            desc: 'Full data stage: The number of tables to be scanned in parallel.<br/>Incremental stage: The number of CDC tables to be scanned in parallel.'
        },
        {
            key: 'eventStoreSize',
            desc: 'Size of the cache for parsed incremental events.'
        }
    ],
    faq: [
        '[What should I do if TLS10 is not accepted?](../../../faq/solve_sqlserver_tls)'
    ]
}

export {
    SQLServer
}
