import styles from './LoadingState.module.css';

export function LoadingState() {
  return (
    <div className={styles.container} role="status" aria-label="Loading tasks">
      <div className={styles.dots} aria-hidden="true">
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
      <p className={styles.text}>Loading&hellip;</p>
    </div>
  );
}
