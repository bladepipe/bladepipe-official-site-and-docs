export const Redis = {
    notice: [
        {
            key: '主备切换兼容性',
            desc: 'Redis 3.x 主备切换后，PSYNC 不能续传，可能丢数据。'
        },
        {
            key: '复制积压缓冲区',
            desc: '如果断线期间的写入量超过复制积压缓冲区的容量，重连时可能无法从原位点续传。根据峰值写入速率和预计断线时长调整 <b>repl-backlog-size</b>。'
        }
    ],
    prepare: [
        {
            key: '指令准备',
            desc: '源端账号要能执行 PSYNC。部分托管云不提供这条命令。'
        },
        {
            key: '网络准备',
            desc: '同步节点要能连接每个 Redis 节点。使用 Sentinel 时，也要能连接 Sentinel 节点。'
        }
    ],
    params: [
        {
            key: 'dbHeartbeatIntervalSec',
            desc: '复制连接发送 <b>REPLCONF ACK</b> 的间隔，单位秒。范围 1 到 60，默认 1'
        },
        {
            key: 'dbHeartbeatToleranceStep',
            desc: '已读位点与源端复制位点的差值上限，单位字节，默认 20000。任务每 10 秒比较一次。初次同步未结束时不算追上。已经离开初次同步，并且差值不大于该值，才算追上。追上后只在任务位点里记录心跳时间，不向目标 Redis 发命令。每个节点都返回进度时上报复制延迟。未设置或小于 0 时用 20000。'
        },
        {
            key: 'deCycle',
            desc: '打开后，双向同步会丢掉带防循环标记的增量事件。'
        },
        {
            key: 'deCycleMode',
            desc: 'GET_KEY 和 DEL_KEY 都先读取标记。读到值就过滤这条事件。GET_KEY 保留标记。DEL_KEY 读完后删除标记。TX_SIGN 在事务里写入标记，并丢掉该事务中标记之后的命令。默认 TX_SIGN。'
        },
        {
            key: 'enableDbMapping',
            desc: '默认写入目标端 DB 0。开启后，数据写入目标端与源端编号相同的 DB'
        },
        {
            key: 'skipIncreRdb',
            desc: '开启后，增量任务在首次连接和重连时都不会将 RDB 快照写入目标端'
        },
        {
            key: 'skipCommands',
            desc: '跳过的命令，使用 JSON 数组，例如 ["SET","DEL"]。默认是 ["PUBLISH"]。从列表去掉 <b>PUBLISH</b> 后才会同步它'
        },
        {
            key: 'asyncCachedBytes',
            desc: '每条复制连接的异步读取缓冲区，单位字节。默认 524288，即 512 KiB。范围 1024 到 1048576'
        },
        {
            key: 'rateLimit',
            desc: '复制流读取限速，单位字节/秒。0 为不限速'
        },
        {
            key: 'deCycleEventExpireSec',
            desc: '防循环标记写入对端后的过期时间，单位秒。大于 0 时按秒过期。0 和小于 0 都不设置过期。默认 -1。'
        },
        {
            key: 'extractorQueueSize',
            desc: '源端队列可暂存的 Redis 事件数'
        },
        {
            key: 'inputStreamBufferSize',
            desc: '读取 Redis 响应的输入流缓冲区大小，单位为字节'
        },
        {
            key: 'connAndSoTimeoutMs',
            desc: 'TCP 连接参数 <b>SO_TIMEOUT</b>'
        },
        {
            key: 'receiveBufferSize',
            desc: 'TCP 连接参数 <b>SO_RCVBUF</b>'
        },
        {
            key: 'sendBufferSize',
            desc: 'TCP 连接参数 <b>SO_SNDBUF</b>'
        },
        {
            key: 'isSentinel',
            desc: 'true 表示 Sentinel。false 表示单节点或分片集群。'
        },
        {
            key: 'sentinelUser',
            desc: '连接 Sentinel 的用户名'
        },
        {
            key: 'sentinelPassword',
            desc: '连接 Sentinel 的密码'
        },
        {
            key: 'sentinelMasterName',
            desc: 'Sentinel 配置里的 Master Name。'
        },
        {
            key: 'enableWriteDeReplay',
            desc: '打开后，INCR、DECR 这类非幂等增量命令会包进防重放脚本，重放时不重复执行。只对 Sentinel 或非分片集群的目标端生效。分片集群目标端不生效。默认 false。'
        }
    ]
}
