import styles from './ErrorState.module.css';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.container} role="alert">
      <div className={styles.icon} aria-hidden="true">⚠</div>
      <p className={styles.message}>{message}</p>
      <button className={styles.retryButton} onClick={onRetry} type="button">
        Try again
      </button>
    </div>
  );
}
