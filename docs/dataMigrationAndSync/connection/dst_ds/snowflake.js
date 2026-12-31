export const Snowflake = {
    prepare: [
        {
            key: 'Permissions for Account',
            desc: 'Must have <b>USAGE</b> privileges on the target database, schema, and warehouse, common DML/DDL privileges including <b>CREATE TABLE</b>, <b>SELECT</b>, <b>INSERT</b>, <b>UPDATE</b>, <b>DELETE</b>, and <b>TRUNCATE</b>, and required Snowflake security policies. See [Privileges for Snowflake Sync](../../datasource_func/Snowflake/privs_for_snowflake).'
        },
        {
            key: 'Network Preparation',
            desc: 'The Worker node must be able to access the Snowflake account endpoint over HTTPS (port 443).'
        }
    ],
    params: [
        {
            key: 'warehouse',
            desc: 'The Snowflake warehouse to use for the session'
        },
        {
            key: 'role',
            desc: 'The Snowflake role to activate for the session'
        },
        {
            key: 'timezone',
            desc: 'The IANA timezone name for the Snowflake session, e.g., Asia/Shanghai'
        },
        {
            key: 'limitWriteRps',
            desc: 'The limitation records per-second when write to target'
        },
        {
            key: 'writeParallel',
            desc: 'The write parallel for target'
        },
        {
            key: 'ddlPredict',
            desc: 'The switch of DDL predict'
        },
        {
            key: 'enableTimeZoneProcess',
            desc: 'The switch of process timezone'
        },
        {
            key: 'defaultZeroDate',
            desc: 'Default replace value when time value is \'0000-00-00 00:00:00\' / \'0000-00-00\''
        },
        {
            key: 'asyncFlushIntervalSec',
            desc: 'The interval seconds for moving Snowflake buffered data to the flush queue'
        },
        {
            key: 'realFlushPauseSec',
            desc: 'The pause seconds between Snowflake real flush executions'
        },
        {
            key: 'flushBatchMb',
            desc: 'The max in-memory buffered data size of one Snowflake table, in MB'
        },
        {
            key: 'totalDataInMemMb',
            desc: 'The max in-memory buffered data size of all Snowflake tables, in MB. 0 means unlimited'
        },
        {
            key: 'reservedSize',
            desc: 'Reserve type length for eligible Snowflake columns and skip MODIFY_COL and CHANGE_COL events during DDL synchronization when enabled.'
        },
        {
            key: 'tmpTablePrefix',
            desc: 'The prefix of Snowflake temporary staging tables'
        },
        {
            key: 'mergeRetryCount',
            desc: 'The retry count when a Snowflake MERGE statement fails transiently'
        },
        {
            key: 'mergeRetryWaitMs',
            desc: 'The wait time between Snowflake MERGE retries, in milliseconds'
        }
    ],
    notice: [
        {
            key: 'Primary Key and Merge Writes',
            desc: 'PRIMARY KEY and UNIQUE constraints in Snowflake are informational only and not enforced. Full and incremental writes stage batches into temporary tables and execute MERGE INTO for primary-key-based upsert and delete.'
        },
        {
            key: 'Database and Schema Creation',
            desc: 'Automatic creation of target Databases and Schemas during schema mapping is not supported. Create the target Database and Schema in Snowflake beforehand.'
        }
    ],
    master_function: [
        {
            key: 'Zero-Value Time Handling',
            desc: 'Allow setting zero value for time to different data types to prevent errors when writing to the target.'
        },
        {
            key: 'Column Size Reservation',
            desc: 'Support reserving type length for eligible Snowflake columns via reservedSize and skipping MODIFY_COL and CHANGE_COL events during DDL synchronization.'
        }
    ]
}
