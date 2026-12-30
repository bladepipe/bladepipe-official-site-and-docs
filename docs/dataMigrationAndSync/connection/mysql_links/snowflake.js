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
            desc: 'Reset positions by file position or timestamp. Allow re-consumption of incremental data logs in a past period or since a specific Binlog file and position.'
        },
        {
            key: 'Table Name Mapping',
            desc: 'Support the mapping rules, namely, <b>keeping the name the same as that in Source</b>, <b>converting the text to lowercase</b>, <b>converting the text to uppercase</b>, <b>truncating the name by "_digit" suffix</b>.'
        },
        {
            key: 'DDL Sync',
            desc: '\n- ALTER TABLE ADD COLUMN, MODIFY COLUMN, RENAME COLUMN, DROP COLUMN \n- RENAME TABLE \n- CREATE TABLE (whole database sync) \n- DROP TABLE (whole database sync)'
        },
        {
            key: 'Metadata Retrieval',
            desc: 'Retrieve the target metadata with filtering conditions or target primary keys set from the source table.'
        }
    ],
    master_function: [
        {
            key: 'Online DDL Compatibility',
            desc: 'Supports synchronization for <b>GH-OST</b>, <b>PT-OSC</b>, <b>Aliyun DMS Online DDL</b>, and <b>PT_GHOST</b>.'
        },
        {
            key: 'Regex Table Name',
            desc: 'Support migrating and syncing tables matched by regular expressions to automatically handle table additions and removals. For more information, see [Regex Table Subscription](../../../operation/job_manage/create_job/create_regex_table_job).'
        },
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
            desc: 'Mapping and synchronization of VECTOR columns are not supported.'
        }
    ],
    examples: [],
    faq: [],
    mapping: [
        { source: 'BIT', target: 'BOOLEAN' },
        { source: 'TINYINT', target: 'BYTEINT' },
        { source: 'SMALLINT', target: 'SMALLINT' },
        { source: 'MEDIUMINT', target: 'INT' },
        { source: 'INT', target: 'INT' },
        { source: 'BIGINT', target: 'BIGINT' },
        { source: 'DECIMAL', target: 'NUMBER' },
        { source: 'FLOAT', target: 'FLOAT' },
        { source: 'DOUBLE', target: 'FLOAT' },
        { source: 'DATE', target: 'DATE' },
        { source: 'DATETIME', target: 'TIMESTAMP_NTZ' },
        { source: 'TIMESTAMP', target: 'TIMESTAMP_NTZ' },
        { source: 'TIME', target: 'TIME' },
        { source: 'YEAR', target: 'INT' },
        { source: 'CHAR', target: 'CHAR' },
        { source: 'VARCHAR', target: 'VARCHAR' },
        { source: 'BINARY', target: 'BINARY' },
        { source: 'VARBINARY', target: 'VARBINARY' },
        { source: 'TINYBLOB', target: 'VARBINARY' },
        { source: 'BLOB', target: 'VARBINARY' },
        { source: 'MEDIUMBLOB', target: 'VARBINARY' },
        { source: 'LONGBLOB', target: 'VARBINARY' },
        { source: 'TINYTEXT', target: 'VARCHAR' },
        { source: 'TEXT', target: 'VARCHAR' },
        { source: 'MEDIUMTEXT', target: 'VARCHAR' },
        { source: 'LONGTEXT', target: 'VARCHAR' },
        { source: 'ENUM', target: 'VARCHAR' },
        { source: 'SET', target: 'VARCHAR' },
        { source: 'JSON', target: 'VARIANT' },
        { source: 'GEOMETRY', target: 'VARCHAR' },
        { source: 'POINT', target: 'VARCHAR' },
        { source: 'LINESTRING', target: 'VARCHAR' },
        { source: 'POLYGON', target: 'VARCHAR' },
        { source: 'MULTIPOINT', target: 'VARCHAR' },
        { source: 'GEOMETRY_COLLECTION', target: 'VARCHAR' },
        { source: 'MULTILINESTRING', target: 'VARCHAR' },
        { source: 'MULTIPOLYGON', target: 'VARCHAR' }
    ]
}
