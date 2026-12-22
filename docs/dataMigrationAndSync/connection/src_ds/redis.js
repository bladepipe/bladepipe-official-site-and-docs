export const Redis = {
    notice: [
        {
            key: 'Failover Compatibility',
            desc: 'After a Redis 3.x failover, PSYNC cannot resume, and data can be lost.'
        },
        {
            key: 'Replication Backlog Configuration',
            desc: 'If writes during a disconnect exceed the replication backlog, Redis may be unable to resume from the saved offset. Size <b>repl-backlog-size</b> for the peak write rate and expected downtime.'
        }
    ],
    prepare: [
        {
            key: 'Command Preparation',
            desc: 'The source account must be able to run PSYNC. Some managed Redis services do not offer PSYNC.'
        },
        {
            key: 'Port Preparation',
            desc: 'The sync node must reach every Redis node. With Sentinel, it must also reach the Sentinel nodes.'
        }
    ],
    params: [
        {
            key: 'dbHeartbeatIntervalSec',
            desc: 'Interval for <b>REPLCONF ACK</b> on the replication connection, in seconds. The range is 1 to 60. The default is 1.'
        },
        {
            key: 'dbHeartbeatToleranceStep',
            desc: 'Upper bound on the gap between the offset already read and the source replication offset, in bytes. The default is 20000. The task compares them every 10 seconds. Initial sync never counts as caught up. After initial sync, a gap at or below this value counts as caught up. The task then records the heartbeat time on its position. It sends no Redis command to the target. It reports replication lag when every node returns progress. A missing value or a value below 0 counts as 20000.'
        },
        {
            key: 'deCycle',
            desc: 'When true, bidirectional sync drops incremental events that carry the loop marker.'
        },
        {
            key: 'deCycleMode',
            desc: 'GET_KEY and DEL_KEY both read the marker first. A value filters the event. GET_KEY leaves the marker. DEL_KEY deletes it after the read. TX_SIGN writes the marker inside the transaction and drops commands after that marker in the same transaction. The default is TX_SIGN.'
        },
        {
            key: 'enableDbMapping',
            desc: 'By default, data is written to DB 0 on the target. When enabled, data is written to the target DB with the same index as the source'
        },
        {
            key: 'skipIncreRdb',
            desc: 'When enabled, the incremental task does not write the RDB snapshot to the target on first connection or on reconnect'
        },
        {
            key: 'skipCommands',
            desc: 'Commands to skip, as a JSON array such as ["SET","DEL"]. The default is ["PUBLISH"]. Remove <b>PUBLISH</b> from the list to sync it.'
        },
        {
            key: 'asyncCachedBytes',
            desc: 'Asynchronous read buffer for each replication connection, in bytes. The default is 524288, which is 512 KiB. The range is 1024 to 1048576.'
        },
        {
            key: 'rateLimit',
            desc: 'Replication stream read limit, in bytes per second. 0 means no limit.'
        },
        {
            key: 'deCycleEventExpireSec',
            desc: 'How long a loop marker stays on the target, in seconds. A value above 0 sets that TTL. 0 and any value below 0 set no TTL. The default is -1.'
        },
        {
            key: 'extractorQueueSize',
            desc: 'Queue size for temporarily stored Redis events.'
        },
        {
            key: 'inputStreamBufferSize',
            desc: 'Input buffer size for Redis responses, in bytes.'
        },
        {
            key: 'connAndSoTimeoutMs',
            desc: 'TCP connection parameter <b>SO_TIMEOUT</b>.'
        },
        {
            key: 'receiveBufferSize',
            desc: 'TCP connection parameter <b>SO_RCVBUF</b>.'
        },
        {
            key: 'sendBufferSize',
            desc: 'TCP connection parameter <b>SO_SNDBUF</b>.'
        },
        {
            key: 'isSentinel',
            desc: 'true means Sentinel. false means a single node or a sharded cluster.'
        },
        {
            key: 'sentinelUser',
            desc: 'Username for connecting to Sentinel.'
        },
        {
            key: 'sentinelPassword',
            desc: 'Password for connecting to Sentinel.'
        },
        {
            key: 'sentinelMasterName',
            desc: 'The Master Name in the Sentinel configuration.'
        },
        {
            key: 'enableWriteDeReplay',
            desc: 'When true, non-idempotent incremental commands such as INCR and DECR are wrapped in a replay guard and are not run again on replay. This applies to a Sentinel target or a non-cluster target. A cluster target stays off. The default is false.'
        }
    ]
}
