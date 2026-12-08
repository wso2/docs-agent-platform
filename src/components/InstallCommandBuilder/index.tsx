import React, {useId, useState} from 'react';
import CodeBlock from '@theme/CodeBlock';
import styles from './styles.module.css';

export interface Option {
  value: string;
  label: string;
}

interface InstallCommandBuilderProps {
  /** Command up to the point where the options are appended. */
  base?: string;
  /**
   * Commands to show instead of `base` with the options appended. Every
   * `{project}` and `{version}` in it is replaced with the reader's choice.
   */
  template?: string;
  /** Registry projects. The reader must pick one; there is no default. */
  projects: Option[];
  /** Versions, newest first. The first one is selected to start with. */
  versions: Option[];
}

/**
 * Builds an install command from the reader's choices, so they do not have to
 * edit placeholders by hand.
 *
 * @example
 * ```mdx
 * import InstallCommandBuilder from '@site/src/components/InstallCommandBuilder';
 *
 * <InstallCommandBuilder
 *   base="curl -fsSL https://example.com/install.sh | bash -s --"
 *   projects={[{value: 'a', label: 'A'}]}
 *   versions={[{value: '1.0.0', label: '1.0.0 (latest)'}]}
 * />
 *
 * <InstallCommandBuilder
 *   template={`export PROJECT="{project}"\nexport VERSION="{version}"`}
 *   projects={[{value: 'a', label: 'A'}]}
 *   versions={[{value: '1.0.0', label: '1.0.0 (latest)'}]}
 * />
 * ```
 */
export default function InstallCommandBuilder({
  base = '',
  template,
  projects,
  versions,
}: InstallCommandBuilderProps) {
  const id = useId();
  const [project, setProject] = useState('');
  const [version, setVersion] = useState(versions[0]?.value ?? '');

  const shownProject = project || '<project>';
  const command = template
    ? template
        .replaceAll('{project}', shownProject)
        .replaceAll('{version}', version)
        .trim()
    : `${base} --project ${shownProject} --version ${version}`;

  return (
    <div className={styles.builder}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor={`${id}-project`}>Project</label>
          <select
            id={`${id}-project`}
            value={project}
            onChange={(e) => setProject(e.target.value)}>
            <option value="" disabled>
              Select a project
            </option>
            {projects.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-version`}>Version</label>
          <select
            id={`${id}-version`}
            value={version}
            onChange={(e) => setVersion(e.target.value)}>
            {versions.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!project && (
        <p className={styles.hint}>Select a project to complete the command.</p>
      )}
      <CodeBlock language="bash">{command}</CodeBlock>
    </div>
  );
}
