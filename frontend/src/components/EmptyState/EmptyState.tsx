import styles from './EmptyState.module.css';

export function EmptyState() {
  return (
    <div className={styles.container} role="status" aria-label="No tasks">
      <div className={styles.icon} aria-hidden="true">✨</div>
      <h2 className={styles.title}>All clear</h2>
      <p className={styles.message}>Add your first task above to get started.</p>
    </div>
  );
}
