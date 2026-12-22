export const Redis = {
    main_function: [
        {
            key: '全量迁移和增量同步',
            desc: '全量迁移和增量同步可分别创建任务。增量任务首次连接时默认通过 <b>PSYNC</b> 先接收复制快照，把已有数据写入对端，再同步后续命令。<b>skipIncreRdb</b> 为 true 时，不把这份快照写入对端'
        },
        {
            key: '回溯位点',
            desc: '支持通过修改位点，重新初始化历史数据'
        },
        {
            key: '部署形态支持',
            desc: '支持 <b>单节点</b>、<b>Sentinel</b>、<b>分片集群 Redis</b>'
        },
        {
            key: '指令支持',
            desc: '增量同步支持以下指令: ' +
                '\n- <b>SET</b> 写出 <b>EX</b>、<b>PX</b>、<b>EXAT</b>、<b>PXAT</b>、<b>KEEPTTL</b>。源端 <b>NX</b>、<b>XX</b>、<b>GET</b> 不会写到对端。还支持 <b>SETNX</b>、<b>SETEX</b>、<b>PSETEX</b>、<b>APPEND</b>、<b>GETSET</b>、<b>MSET</b> ' +
                '\n- <b>HSET</b>、<b>HSETNX</b>、<b>HMSET</b>、<b>HDEL</b>、<b>HINCRBY</b> ' +
                '\n- <b>DEL</b>、<b>UNLINK</b>、<b>RENAME</b> ' +
                '\n- <b>INCR</b>、<b>INCRBY</b>、<b>DECR</b>、<b>DECRBY</b> ' +
                '\n- <b>LPUSH</b>、<b>RPUSH</b>、<b>LSET</b>、<b>LINSERT</b>、<b>LREM</b>、<b>LPOP</b>、<b>RPOP</b>、<b>LTRIM</b>。<b>LPOP</b> 和 <b>RPOP</b> 的 <b>COUNT</b> 需要 Redis 6.2 或更高版本' +
                '\n- <b>SADD</b>、<b>SREM</b>、<b>ZADD</b>、<b>ZREM</b>、<b>ZINCRBY</b>、<b>ZREMRANGEBYSCORE</b>、<b>ZREMRANGEBYRANK</b>、<b>ZREMRANGEBYLEX</b> ' +
                '\n- <b>EXPIRE</b>、<b>PEXPIRE</b>、<b>PEXPIREAT</b> ' +
                '\n- <b>EVAL</b>、<b>EVALSHA</b>、<b>SCRIPT LOAD</b>、<b>SCRIPT FLUSH</b>、<b>PUBLISH</b>。<b>PUBLISH</b> 默认在 <b>skipCommands</b> 中，从列表去掉后才会同步'
        },
    ],
    master_function: [
        {
            key: 'Redis 双向同步',
            desc: '双向同步支持与单向同步相同的指令。两个方向都需开启防循环。'
        }
    ],
    notice: [],
    examples: [
        {
            key: 'Redis 双向数据同步',
            desc: '文档：[Redis 双向数据同步](../../../bestPractice/redis_loop_data_sync)'
        }
    ],
    faq: [],
    mapping: []
}

export const ElastiCache = Redis;
