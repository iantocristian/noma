import { useEffect, useRef } from 'react';
import styles from './UndoToast.module.css';

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  duration?: number;
}

export function UndoToast({ message, onUndo, onDismiss, duration = 5000 }: UndoToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    timerRef.current = setTimeout(onDismiss, duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [onDismiss, duration]);

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  return (
    <div className={styles.toast} role="status" aria-live="assertive">
      <span className={styles.message}>{message}</span>
      <button
        ref={buttonRef}
        className={styles.undoButton}
        onClick={() => {
          if (timerRef.current) clearTimeout(timerRef.current);
          onUndo();
        }}
        type="button"
      >
        Undo
      </button>
    </div>
  );
}
