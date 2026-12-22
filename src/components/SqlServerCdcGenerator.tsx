import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import SqlGenerator from './SqlGenerator';

const actions = {
  heartbeat: ['dynamic', 'static'],
  enable: ['lookup', 'enable', 'columns', 'disable'],
  rebuild: ['lookup', 'rebuild', 'columns', 'enable', 'disable'],
  standby: ['lookup', 'enable', 'columns', 'verify'],
} as const;

type Purpose = keyof typeof actions;

const identifier = (name: string) => `[${name.replace(/\]/g, ']]')}]`;
const literal = (name: string) => `N'${name.replace(/'/g, "''")}'`;

function generate({ database, schema, table, action }: Record<string, string>, zh: boolean) {
  if (!database.trim() || !schema.trim() || !table.trim()) {
    return { error: zh ? '请填写数据库名、模式（Schema）和表名。' : 'Enter the database, schema, and table names.' };
  }

  const db = identifier(database);
  const source = `${identifier(schema)}.${identifier(table)}`;
  const lookup = `SELECT capture_instance, role_name FROM cdc.change_tables
WHERE source_object_id = OBJECT_ID(${literal(source)})`;

  if (action === 'lookup') return { sql: `USE ${db};\n${lookup};` };
  if (action === 'columns') {
    return {
      sql: `USE ${db};
SELECT ct.capture_instance, col.column_name
FROM cdc.change_tables AS ct
JOIN cdc.captured_columns AS col ON col.object_id = ct.object_id
WHERE ct.source_object_id = OBJECT_ID(${literal(source)})
ORDER BY ct.capture_instance, col.column_ordinal;`,
    };
  }

  const instance = action === 'dynamic'
    ? `${schema}_${table}_0`
    : `${database}_${schema}_${table}_cc_static`;
  if (instance.length > 100) {
    return { error: zh ? '捕获实例名不能超过 100 个字符。' : 'The capture instance name cannot exceed 100 characters.' };
  }

  if (action === 'verify') {
    return {
      sql: `USE ${db};
SELECT @@SERVERNAME AS instance_name,
       DATABASEPROPERTYEX(DB_NAME(), 'Updateability') AS updateability;

SELECT TOP (1) 1 FROM ${source};

${lookup}
  AND capture_instance = ${literal(instance)};

SELECT TOP (1) [__$start_lsn], [__$operation]
FROM [cdc].${identifier(instance + '_CT')}
ORDER BY [__$start_lsn] DESC, [__$seqval] DESC;`,
    };
  }

  const args = `    @source_schema = ${literal(schema)},
    @source_name = ${literal(table)},
    @capture_instance = ${literal(instance)}`;
  const enable = `EXEC ${db}.sys.sp_cdc_enable_table
${args},
    @role_name = NULL,
    @supports_net_changes = 0;`;

  if (action === 'disable' || action === 'rebuild') {
    const disable = `EXEC ${db}.sys.sp_cdc_disable_table\n${args};`;
    return { sql: action === 'disable' ? disable : `${disable}\nGO\n\n${enable}` };
  }
  return { sql: enable };
}

export default function SqlServerCdcGenerator({ purpose }: { purpose: Purpose }) {
  const { siteConfig } = useDocusaurusContext();
  const zh = siteConfig.customFields?.siteBrand === 'clougence';
  const heartbeat = purpose === 'heartbeat';
  const labels = zh
    ? { dynamic: '动态 CDC', static: '静态 CDC', enable: '启用静态 CDC', lookup: '查询捕获实例', columns: '查询捕获列', disable: '停用静态 CDC', rebuild: '重建静态 CDC', verify: '备库验证' }
    : { dynamic: 'Dynamic CDC', static: 'Static CDC', enable: 'Enable CDC', lookup: 'List instances', columns: 'List columns', disable: 'Disable CDC', rebuild: 'Rebuild CDC', verify: 'Verify reads' };
  const choices = actions[purpose];
  const fields = [
    { name: 'database', label: zh ? '数据库名' : 'Database', initial: heartbeat ? 'cc_test_db' : 'Sales', maxLength: 128 },
    { name: 'schema', label: zh ? '模式（Schema）' : 'Schema', initial: 'dbo', maxLength: 128 },
    { name: 'table', label: zh ? '表名' : 'Table', initial: heartbeat ? 'cc_hb_tab' : 'Orders', maxLength: 128 },
    {
      name: 'action',
      label: heartbeat ? (zh ? 'CDC 模式' : 'CDC mode') : (zh ? '操作' : 'Action'),
      initial: choices[0],
      options: Object.fromEntries(choices.map(key => [key, labels[key]])),
    },
  ];
  return <SqlGenerator fields={fields} generate={values => generate(values, zh)} />;
}
