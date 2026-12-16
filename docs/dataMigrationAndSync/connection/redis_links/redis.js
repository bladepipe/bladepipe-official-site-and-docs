export const Redis = {
    main_function: [
        {
            key: 'Full Migration and Incremental Sync',
            desc: 'You can run full migration and incremental sync as separate jobs. By default, an incremental job uses <b>PSYNC</b> to load existing data from the replication snapshot, then syncs later commands. When <b>skipIncreRdb</b> is true, the task does not write that snapshot to the target.'
        },
        {
            key: 'Position Resetting',
            desc: 'Initialize historical data again by modifying the position.'
        },
        {
            key: 'Supported Deployment',
            desc: 'Support <b>single node</b>, <b>Sentinel</b>, and <b>Redis sharded cluster</b>.'
        },
        {
            key: 'Supported Commands',
            desc: 'Incremental sync supports: ' +
                '\n- <b>SET</b> options written to the target are <b>EX</b>, <b>PX</b>, <b>EXAT</b>, <b>PXAT</b>, or <b>KEEPTTL</b>. <b>NX</b>, <b>XX</b>, and <b>GET</b> are not written. Also supported: <b>SETNX</b>, <b>SETEX</b>, <b>PSETEX</b>, <b>APPEND</b>, <b>GETSET</b>, and <b>MSET</b> ' +
                '\n- <b>HSET</b>, <b>HSETNX</b>, <b>HMSET</b>, <b>HDEL</b>, <b>HINCRBY</b> ' +
                '\n- <b>DEL</b>, <b>UNLINK</b>, <b>RENAME</b> ' +
                '\n- <b>INCR</b>, <b>INCRBY</b>, <b>DECR</b>, <b>DECRBY</b> ' +
                '\n- <b>LPUSH</b>, <b>RPUSH</b>, <b>LSET</b>, <b>LINSERT</b>, <b>LREM</b>, <b>LPOP</b>, <b>RPOP</b>, <b>LTRIM</b>. <b>LPOP</b> and <b>RPOP</b> with <b>COUNT</b> need Redis 6.2 or later' +
                '\n- <b>SADD</b>, <b>SREM</b>, <b>ZADD</b>, <b>ZREM</b>, <b>ZINCRBY</b>, <b>ZREMRANGEBYSCORE</b>, <b>ZREMRANGEBYRANK</b>, <b>ZREMRANGEBYLEX</b> ' +
                '\n- <b>EXPIRE</b>, <b>PEXPIRE</b>, <b>PEXPIREAT</b> ' +
                '\n- <b>EVAL</b>, <b>EVALSHA</b>, <b>SCRIPT LOAD</b>, <b>SCRIPT FLUSH</b>, <b>PUBLISH</b>. <b>PUBLISH</b> stays in the default <b>skipCommands</b> list until you remove it'
        },
    ],
    master_function: [
        {
            key: 'Bidirectional Redis Synchronization',
            desc: 'Bidirectional sync supports the same commands as one-way sync. Enable loop prevention in both directions.'
        }
    ],
    notice: [],
    examples: [
        {
            key: 'Redis Bidirectional Data Synchronization',
            desc: 'See [Redis Bidirectional Data Synchronization](../../../bestPractice/redis_loop_data_sync).'
        }
    ],
    faq: [],
    mapping: []
}

export const ElastiCache = Redis;
