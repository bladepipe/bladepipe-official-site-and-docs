import React, { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import IconCopy from '@theme/Icon/Copy';
import IconSuccess from '@theme/Icon/Success';
import styles from './SqlGenerator.module.css';

type Field = {
  name: string;
  label: string;
  initial: string;
  options?: Record<string, string>;
  maxLength?: number;
};

type Props = {
  fields: Field[];
  generate: (values: Record<string, string>) => { sql: string } | { error: string };
};

function SqlPreview({ sql }: { sql: string }) {
  const { siteConfig } = useDocusaurusContext();
  const zh = siteConfig.customFields?.siteBrand === 'clougence';
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle');
  const label = status === 'copied' ? (zh ? '已复制' : 'Copied') : (zh ? '复制 SQL' : 'Copy SQL');

  async function copy() {
    setStatus('copying');
    try {
      await navigator.clipboard.writeText(sql);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className={styles.preview}>
      <Highlight theme={themes.github} code={sql} language="sql">
        {({ className, style, tokens, getTokenProps }) => (
          <pre className={className} style={style} tabIndex={0}><code>
            {tokens.map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && '\n'}
                {line.map((token, j) => token.empty ? null : <span key={j} {...getTokenProps({ token })} />)}
              </React.Fragment>
            ))}
          </code></pre>
        )}
      </Highlight>
      <button type="button" title={label} aria-label={label} disabled={status === 'copying'} onClick={copy}>
        {status === 'copied' ? <IconSuccess /> : <IconCopy />}
      </button>
      {status === 'failed' && (
        <span role="alert">{zh ? '复制失败，手动选中上方 SQL 复制。' : 'Copy failed. Select and copy the SQL above manually.'}</span>
      )}
    </div>
  );
}

export default function SqlGenerator({ fields, generate }: Props) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(field => [field.name, field.initial])));
  const result = generate(values);

  return (
    <div className={styles.generator}>
      <div className={styles.fields}>
        {fields.map(({ name, label, options, maxLength }) => {
          const control = {
            value: values[name],
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
              setValues({ ...values, [name]: event.target.value }),
          };
          return (
            <label key={name}>
              {label}
              {options ? (
                <select {...control}>
                  {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                </select>
              ) : (
                <input {...control} maxLength={maxLength} spellCheck={false} />
              )}
            </label>
          );
        })}
      </div>
      {'error' in result ? (
        <span role="alert">{result.error}</span>
      ) : (
        <SqlPreview key={result.sql} sql={result.sql} />
      )}
    </div>
  );
}
