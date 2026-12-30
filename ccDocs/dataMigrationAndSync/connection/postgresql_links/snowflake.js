export const Snowflake = {
    main_function: [
        {
            key: '结构迁移',
            desc: '如目标不存在所选表，则自动根据源端元数据，结合映射生成对端创建语句并执行创建'
        },
        {
            key: '全量数据迁移',
            desc: '逻辑迁移，通过顺序扫描表数据，将数据分批写入到对端数据库'
        },
        {
            key: '增量实时同步',
            desc: '支持 <b>INSERT</b>, <b>UPDATE</b>, <b>DELETE</b> 常见 DML 同步'
        },
        {
            key: '数据校验',
            desc: '全量数据校验，并支持定时'
        },
        {
            key: '修改订阅',
            desc: '新增、删除、修改订阅表，支持历史数据迁移，文档：[修改订阅](../../../operation/job_manage/job_op/edit_job)'
        },
        {
            key: '表名映射',
            desc: '支持 <b>和源端保持一致</b>, <b>转小写</b>, <b>转大写</b>, <b>以\'_数字\'后缀截取</b>'
        },
        {
            key: 'DDL 同步',
            desc: 'PostgreSQL DDL 同步基于 <b>触发器</b> 实现，需具备相应的 <b>触发器</b> 和 <b>表</b> 权限。文档：[PostgreSQL 需要的权限](/docs/dataMigrationAndSync/datasource_func/PostgreSQL/privs_for_pg/)'
        },
        {
            key: '元数据检索',
            desc: '从源端表查对端，查询设置过过滤条件的，查询设置过对端主键的'
        }
    ],
    master_function: [
        {
            key: '定时全量迁移',
            desc: '文档1：[创建定时全量任务](../../../operation/job_manage/create_job/create_period_full_job) <br /> 文档2：[定时全量实现增量数据迁移](../../../bestPractice/time_schedule_full)'
        },
        {
            key: '自定义代码',
            desc: '文档1：[创建自定义代码任务](../../../operation/job_manage/create_job/create_process_job) <br />文档2：[自定义代码任务 debug](../../../operation/job_manage/job_op/debug_customer_code) <br />文档3：[在自定义代码中打日志](../../../operation/job_manage/job_op/log_in_customer_code)'
        },
        {
            key: '设置目标主键',
            desc: '变更主键为其他字段，方便数据聚合等操作'
        },
        {
            key: '数据过滤条件',
            desc: '支持 WHERE 条件进行数据过滤，内容为 SQL 92 子集，文档：[创建数据过滤任务](../../../operation/job_manage/create_job/create_data_filter_job)'
        }
    ],
    notice: [
        {
            key: '不支持的数据类型',
            desc: '不支持 OID、BIT、BIT VARYING、TSVECTOR、TSQUERY、RANGE 以及数组（ARRAY）字段类型的映射与同步。'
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
