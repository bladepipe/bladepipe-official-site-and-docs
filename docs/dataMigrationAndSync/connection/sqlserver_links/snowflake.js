export const Snowflake = {
    main_function: [
        {
            key: 'Schema Migration',
            desc: 'If the target schema does not exist, BladePipe will automatically generate and execute CREATE statements based on the source metadata and the mapping rule.'
        },
        {
            key: 'Full Data Migration',
            desc: 'Migrate data by sequentially scanning data in tables and writing it in batches to the target database.'
        },
        {
            key: 'Incremental Data Sync',
            desc: 'Sync of common DML like <b>INSERT</b>, <b>UPDATE</b>, <b>DELETE</b> is supported, with both <b>CDC</b> and <b>Cycle Full (CYCLE_FULL)</b> incremental modes. <br /> UPDATE and DELETE for tables without primary keys are not synced by default (manual selection required).'
        },
        {
            key: 'Data Verification and Correction',
            desc: 'Verify all existing data. Optionally, you can correct the inconsistent data based on verification results. Scheduled DataTasks are supported. <br /> For more information, see [Create Verification and Correction DataJob](../../../operation/job_manage/create_job/create_period_verification_correction_job).'
        },
        {
            key: 'Subscription Modification',
            desc: 'Add, delete, or modify the subscribed tables with support for historical data migration. For more information, see [Modify Subscription](../../../operation/job_manage/job_op/edit_job).'
        },
        {
            key: 'Table Name Mapping',
            desc: 'Support the mapping rules, namely, <b>keeping the name the same as that in Source</b>, <b>converting the text to lowercase</b>, <b>converting the text to uppercase</b>, <b>truncating the name by "_digit" suffix</b>.'
        },
        {
            key: 'DDL Sync',
            desc: '\n- ALTER TABLE ADD COLUMN, DROP COLUMN'
        },
        {
            key: 'Metadata Retrieval',
            desc: 'Retrieve the target metadata with filtering conditions or target primary keys set from the source table.'
        }
    ],
    master_function: [
        {
            key: 'Scheduled Full Data Migration',
            desc: 'For more information, see [Create Scheduled Full Data DataJob](../../../operation/job_manage/create_job/create_period_full_job).'
        },
        {
            key: 'Cycle Full Sync',
            desc: 'Support Cycle Full (CYCLE_FULL) sync based on time columns (DATE, DATETIME, DATETIME2, SMALLDATETIME) and pre-action target table truncation (TRUNCATE_TARGET, cannot be configured together with a cycle field).'
        },
        {
            key: 'Custom Code',
            desc: 'For more information, see [Custom Code Processing](../../../operation/job_manage/create_job/create_process_job), [Debug Custom Code](../../../operation/job_manage/job_op/debug_customer_code) and [Logging in Custom Code](../../../operation/job_manage/job_op/log_in_customer_code).'
        },
        {
            key: 'Setting Target Primary Key',
            desc: 'Change the primary key to another field to facilitate data aggregation and other operations.'
        },
        {
            key: 'Data Filtering Conditions',
            desc: 'Support data filtering using WHERE conditions, with SQL-92 as the SQL language. For more information, see [Data Filtering](../../../operation/job_manage/create_job/create_data_filter_job).'
        }
    ],
    notice: [
        {
            key: 'Unsupported Data Types',
            desc: 'Mapping and synchronization of HIERARCHYID, SQL_VARIANT, GEOMETRY, and GEOGRAPHY columns are not supported.'
        }
    ],
    examples: [],
    faq: [],
    mapping: [
        { source: 'BIT', target: 'BOOLEAN' },
        { source: 'TINYINT', target: 'SMALLINT' },
        { source: 'SMALLINT', target: 'SMALLINT' },
        { source: 'INT', target: 'INT' },
        { source: 'BIGINT', target: 'BIGINT' },
        { source: 'DECIMAL', target: 'NUMBER' },
        { source: 'NUMERIC', target: 'NUMBER' },
        { source: 'SMALLMONEY', target: 'NUMBER' },
        { source: 'MONEY', target: 'NUMBER' },
        { source: 'FLOAT', target: 'FLOAT' },
        { source: 'REAL', target: 'FLOAT' },
        { source: 'DATE', target: 'DATE' },
        { source: 'DATETIME', target: 'TIMESTAMP_NTZ' },
        { source: 'DATETIME2', target: 'TIMESTAMP_NTZ' },
        { source: 'SMALLDATETIME', target: 'TIMESTAMP_NTZ' },
        { source: 'DATETIMEOFFSET', target: 'TIMESTAMP_TZ' },
        { source: 'TIME', target: 'TIME' },
        { source: 'CHAR', target: 'VARCHAR' },
        { source: 'VARCHAR', target: 'VARCHAR' },
        { source: 'TEXT', target: 'VARCHAR' },
        { source: 'NCHAR', target: 'VARCHAR' },
        { source: 'NVARCHAR', target: 'VARCHAR' },
        { source: 'NTEXT', target: 'VARCHAR' },
        { source: 'SYSNAME', target: 'VARCHAR' },
        { source: 'UNIQUEIDENTIFIER', target: 'VARCHAR' },
        { source: 'XML', target: 'VARCHAR' },
        { source: 'BINARY', target: 'BINARY' },
        { source: 'VARBINARY', target: 'VARBINARY' },
        { source: 'IMAGE', target: 'VARBINARY' },
        { source: 'TIMESTAMP', target: 'BIGINT' },
        { source: 'ROWVERSION', target: 'BIGINT' }
    ]
}
