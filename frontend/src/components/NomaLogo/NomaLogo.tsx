import styles from './NomaLogo.module.css';

export function NomaLogo() {
  return (
    <div className={styles.logoWrap}>
      <svg
        className={styles.mark}
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="28" height="28" rx="7" fill="currentColor" />
        <path
          d="M8.5 14.5L12 18L19.5 10.5"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.checkPath}
        />
      </svg>
      <span className={styles.wordmark}>noma</span>
    </div>
  );
}
