export const Snowflake = {
    prepare: [
        {
            key: '账号权限',
            desc: '具备目标数据库、Schema 和 Warehouse 的 <b>USAGE</b> 权限，以及 <b>CREATE TABLE</b>、<b>SELECT</b>、<b>INSERT</b>、<b>UPDATE</b>、<b>DELETE</b>、<b>TRUNCATE</b> 等常见 DML/DDL 权限，并满足 Snowflake 安全策略要求，文档：[Snowflake 需要的权限](../../datasource_func/Snowflake/privs_for_snowflake)'
        },
        {
            key: '网络准备',
            desc: '迁移同步节点（sidecar）可访问 Snowflake 账户服务地址（HTTPS 443 端口）'
        }
    ],
    params: [
        {
            key: 'warehouse',
            desc: 'Snowflake 会话使用的仓库'
        },
        {
            key: 'role',
            desc: 'Snowflake 会话启用的角色'
        },
        {
            key: 'timezone',
            desc: 'Snowflake 会话使用的 IANA 时区名称，例如 Asia/Shanghai'
        },
        {
            key: 'limitWriteRps',
            desc: '对端写入RPS'
        },
        {
            key: 'writeParallel',
            desc: '对端写入并发数，对迁移或者同步性能影响大'
        },
        {
            key: 'ddlPredict',
            desc: '配置开启DDL去重'
        },
        {
            key: 'enableTimeZoneProcess',
            desc: '是否开启时区的处理'
        },
        {
            key: 'defaultZeroDate',
            desc: '当时间为 \'0000-00-00 00:00:00\' / \'0000-00-00\' 值时，默认填充的时间值，空值则表示按源端值写入(可能报错)'
        },
        {
            key: 'asyncFlushIntervalSec',
            desc: 'Snowflake 内存数据放入刷出队列的间隔时间，单位秒'
        },
        {
            key: 'realFlushPauseSec',
            desc: 'Snowflake 两次实际刷出执行之间的停顿时间，单位秒'
        },
        {
            key: 'flushBatchMb',
            desc: 'Snowflake 单张表内存中最大攒批数据大小，单位 MB'
        },
        {
            key: 'totalDataInMemMb',
            desc: 'Snowflake 所有表内存中最大攒批数据大小，单位 MB，值为 0 则不限制'
        },
        {
            key: 'reservedSize',
            desc: '开启后，为符合条件的 Snowflake 列预留类型长度，并在 DDL 同步时过滤 MODIFY_COL 和 CHANGE_COL 事件。'
        },
        {
            key: 'tmpTablePrefix',
            desc: 'Snowflake 临时暂存表名称前缀'
        },
        {
            key: 'mergeRetryCount',
            desc: 'Snowflake MERGE 语句短暂失败后的重试次数'
        },
        {
            key: 'mergeRetryWaitMs',
            desc: 'Snowflake MERGE 重试之间的等待时间，单位毫秒'
        }
    ],
    notice: [
        {
            key: '主键与合并写入',
            desc: 'Snowflake 中的 PRIMARY KEY / UNIQUE 约束仅作元信息声明，不强制唯一性；全量与增量写入通过临时暂存表批量执行 MERGE INTO 完成基于主键的更新与删除。'
        },
        {
            key: '库与 Schema 创建',
            desc: '暂不支持在映射配置阶段自动创建目标 Database 和 Schema，请提前在 Snowflake 中创建好目标库与 Schema。'
        }
    ],
    master_function: [
        {
            key: '0 值时间处理',
            desc: '支持将 0 值时间设置成不同类型的值，防止写入对端报错'
        },
        {
            key: '列长度预留',
            desc: '支持通过 reservedSize 参数为符合条件的 Snowflake 列预留类型长度，并在 DDL 同步时过滤 MODIFY_COL 和 CHANGE_COL 事件'
        }
    ]
}
