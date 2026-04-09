import styles from './EmptyState.module.css';

export function EmptyState() {
  return (
    <div className={styles.container} role="status" aria-label="No tasks">
      <div className={styles.illustration} aria-hidden="true">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Clipboard body */}
          <rect x="28" y="24" width="64" height="80" rx="8" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" className={styles.clipboard} />
          {/* Clipboard clip */}
          <rect x="44" y="18" width="32" height="14" rx="4" fill="var(--bg)" stroke="var(--border)" strokeWidth="1.5" />
          <circle cx="60" cy="25" r="3" fill="var(--border)" className={styles.dot} />
          {/* Lines placeholder */}
          <rect x="40" y="48" width="40" height="3" rx="1.5" fill="var(--border-subtle)" className={styles.line1} />
          <rect x="40" y="58" width="30" height="3" rx="1.5" fill="var(--border-subtle)" className={styles.line2} />
          <rect x="40" y="68" width="36" height="3" rx="1.5" fill="var(--border-subtle)" className={styles.line3} />
          {/* Floating check */}
          <g className={styles.floatingCheck}>
            <circle cx="86" cy="36" r="12" fill="var(--text-primary)" />
            <path d="M80 36.5L84 40.5L92 32.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.checkDraw} />
          </g>
        </svg>
      </div>
      <h2 className={styles.title}>All clear</h2>
      <p className={styles.message}>Your tasks will appear here.</p>
    </div>
  );
}
