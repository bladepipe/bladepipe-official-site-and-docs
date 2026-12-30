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
            key: 'Position Resetting',
            desc: 'Reset the position by <b>timestamp</b> to consume Oracle Redo Log in a past period again.'
        },
        {
            key: 'Table Name Mapping',
            desc: 'Support the mapping rules, namely, <b>keeping the name the same as that in Source</b>, <b>converting the text to lowercase</b>, <b>converting the text to uppercase</b>, <b>truncating the name by "_digit" suffix</b>.'
        },
        {
            key: 'DDL Sync',
            desc: '\n- ALTER TABLE ADD, MODIFY, DROP COLUMN \n- TRUNCATE TABLE \n- ALTER TABLE RENAME TO \n- CREATE TABLE (whole database sync)'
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
            desc: 'Mapping and synchronization of multimedia types such as ORDAUDIO, ORDDICOM, ORDDOC, ORDIMAGE, ORDVIDEO, and SI_* are not supported.'
        }
    ],
    examples: [],
    faq: [],
    mapping: [
        { source: 'CHAR', target: 'CHAR' },
        { source: 'NCHAR', target: 'CHAR' },
        { source: 'VARCHAR2', target: 'VARCHAR' },
        { source: 'NVARCHAR', target: 'VARCHAR' },
        { source: 'NVARCHAR2', target: 'VARCHAR' },
        { source: 'LONG', target: 'VARCHAR' },
        { source: 'NUMBER_BIGINT', target: 'BIGINT' },
        { source: 'NUMBER_DECIMAL', target: 'NUMBER' },
        { source: 'FLOAT', target: 'FLOAT' },
        { source: 'BINARY_FLOAT', target: 'FLOAT' },
        { source: 'BINARY_DOUBLE', target: 'FLOAT' },
        { source: 'CLOB', target: 'VARCHAR' },
        { source: 'NCLOB', target: 'VARCHAR' },
        { source: 'BLOB', target: 'VARBINARY' },
        { source: 'BFILE', target: 'VARBINARY' },
        { source: 'DATE', target: 'TIMESTAMP_NTZ' },
        { source: 'TIMESTAMP', target: 'TIMESTAMP_NTZ' },
        { source: 'TIMESTAMP_WITH_TIME_ZONE', target: 'TIMESTAMP_TZ' },
        { source: 'TIMESTAMP_WITH_LOCAL_TIME_ZONE', target: 'TIMESTAMP_LTZ' },
        { source: 'INTERVAL_YEAR_TO_MONTH', target: 'VARCHAR' },
        { source: 'INTERVAL_DAY_TO_SECOND', target: 'VARCHAR' },
        { source: 'RAW', target: 'VARBINARY' },
        { source: 'LONG_RAW', target: 'VARBINARY' },
        { source: 'ROWID', target: 'VARCHAR' },
        { source: 'UROWID', target: 'VARCHAR' },
        { source: 'OBJECT', target: 'VARIANT' },
        { source: 'REF', target: 'VARCHAR' },
        { source: 'VARRAY', target: 'VARIANT' },
        { source: 'NESTED_TABLE', target: 'VARIANT' },
        { source: 'PLSQL_BOOLEAN', target: 'BOOLEAN' },
        { source: 'ANYTYPE', target: 'VARIANT' },
        { source: 'ANYDATA', target: 'VARIANT' },
        { source: 'ANYDATASET', target: 'VARIANT' },
        { source: 'XMLTYPE', target: 'VARCHAR' },
        { source: 'HTTPURITYPE', target: 'VARCHAR' },
        { source: 'XDBURITYPE', target: 'VARCHAR' },
        { source: 'DBURITYPE', target: 'VARCHAR' },
        { source: 'SDO_GEOMETRY', target: 'VARCHAR' },
        { source: 'SDO_TOPO_GEOMETRY', target: 'VARCHAR' },
        { source: 'SDO_GEORASTER', target: 'VARCHAR' }
    ]
}
