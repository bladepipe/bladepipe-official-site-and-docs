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
            desc: 'Sync of common DML like <b>INSERT</b>, <b>UPDATE</b>, <b>DELETE</b> is supported.'
        },
        {
            key: 'Data Verification',
            desc: 'Verify all existing data. Scheduled DataTasks are supported.'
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
            desc: 'PostgreSQL DDL sync is realized by triggers. The user should have the permissions on triggers and tables. For more information, see [Permissions Required for PostgreSQL](/docs/dataMigrationAndSync/datasource_func/PostgreSQL/privs_for_pg/)'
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
            desc: 'Mapping and synchronization of OID, BIT, BIT VARYING, TSVECTOR, TSQUERY, RANGE, and ARRAY columns are not supported.'
        }
    ],
    examples: [],
    faq: [],
    mapping: [
        { source: 'SMALLSERIAL', target: 'SMALLINT' },
        { source: 'SERIAL', target: 'INT' },
        { source: 'BIGSERIAL', target: 'BIGINT' },
        { source: 'SMALLINT', target: 'SMALLINT' },
        { source: 'INTEGER', target: 'INT' },
        { source: 'BIGINT', target: 'BIGINT' },
        { source: 'NUMERIC', target: 'NUMBER' },
        { source: 'REAL', target: 'FLOAT' },
        { source: 'DOUBLE_PRECISION', target: 'FLOAT' },
        { source: 'MONEY', target: 'NUMBER' },
        { source: 'CHARACTER', target: 'CHAR' },
        { source: 'BPCHAR', target: 'CHAR' },
        { source: 'CHARACTER_VARYING', target: 'VARCHAR' },
        { source: 'TEXT', target: 'VARCHAR' },
        { source: 'NAME', target: 'VARCHAR' },
        { source: 'TIMESTAMP_WITHOUT_TIME_ZONE', target: 'TIMESTAMP_NTZ' },
        { source: 'TIMESTAMP_WITH_TIME_ZONE', target: 'TIMESTAMP_TZ' },
        { source: 'TIME_WITHOUT_TIME_ZONE', target: 'TIME' },
        { source: 'TIME_WITH_TIME_ZONE', target: 'TIME' },
        { source: 'DATE', target: 'DATE' },
        { source: 'INTERVAL', target: 'VARCHAR' },
        { source: 'BOOLEAN', target: 'BOOLEAN' },
        { source: 'XML', target: 'VARCHAR' },
        { source: 'BYTEA', target: 'VARBINARY' },
        { source: 'GEOMETRY', target: 'GEOGRAPHY' },
        { source: 'GEOGRAPHY', target: 'GEOGRAPHY' },
        { source: 'CIDR', target: 'VARCHAR' },
        { source: 'INET', target: 'VARCHAR' },
        { source: 'MACADDR', target: 'VARCHAR' },
        { source: 'MACADDR8', target: 'VARCHAR' },
        { source: 'HSTORE', target: 'VARIANT' },
        { source: 'CITEXT', target: 'VARCHAR' },
        { source: 'UUID', target: 'VARCHAR' },
        { source: 'JSON', target: 'VARIANT' },
        { source: 'JSONB', target: 'VARIANT' }
    ]
}
