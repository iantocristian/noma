import styles from './LoadingState.module.css';

export function LoadingState() {
  return (
    <div className={styles.container} role="status" aria-label="Loading tasks">
      <div className={styles.spinner} aria-hidden="true" />
      <p className={styles.text}>Loading tasks...</p>
    </div>
  );
}
