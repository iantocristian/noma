import styles from './TaskItem.module.css';

interface TaskItemProps {
  id: string;
  title: string;
  completed: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ id, title, completed, onToggle, onDelete }: TaskItemProps) {
  return (
    <li className={`${styles.item} ${completed ? styles.completed : ''}`}>
      <label className={styles.label}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={completed}
          onChange={() => onToggle(id, !completed)}
          aria-label={`Mark "${title}" as ${completed ? 'active' : 'completed'}`}
        />
        <span className={styles.checkmark} aria-hidden="true">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
            <path
              d="M2 6.5L4.5 9L10 3"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className={styles.title}>{title}</span>
      </label>
      <button
        className={styles.deleteButton}
        onClick={() => onDelete(id)}
        aria-label={`Delete "${title}"`}
        type="button"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8"/>
        </svg>
      </button>
    </li>
  );
}
