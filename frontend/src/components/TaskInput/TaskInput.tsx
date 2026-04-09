import { useState, type FormEvent, useRef } from 'react';
import styles from './TaskInput.module.css';

interface TaskInputProps {
  onAdd: (title: string) => Promise<void>;
}

export function TaskInput({ onAdd }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setError('Task title is required');
      inputRef.current?.focus();
      return;
    }
    if (trimmed.length > 256) {
      setError('Task title must be 256 characters or less');
      inputRef.current?.focus();
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onAdd(trimmed);
      setTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task');
    } finally {
      setIsSubmitting(false);
      inputRef.current?.focus();
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} role="form" aria-label="Add task">
      <div className={styles.inputWrapper}>
        <input
          ref={inputRef}
          type="text"
          className={styles.input}
          value={title}
          onChange={(e) => { setTitle(e.target.value); setError(''); }}
          placeholder="What needs to be done?"
          aria-label="Task title"
          aria-invalid={!!error}
          aria-describedby={error ? 'task-input-error' : undefined}
          disabled={isSubmitting}
          maxLength={256}
          autoFocus
        />
        <button
          type="submit"
          className={styles.button}
          disabled={isSubmitting || !title.trim()}
          aria-label="Add task"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M10 4v12M4 10h12" />
          </svg>
        </button>
      </div>
      {error && (
        <p id="task-input-error" className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
