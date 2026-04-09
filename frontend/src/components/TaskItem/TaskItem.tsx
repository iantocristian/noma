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
          {completed ? '✓' : ''}
        </span>
        <span className={styles.title}>{title}</span>
      </label>
      <button
        className={styles.deleteButton}
        onClick={() => onDelete(id)}
        aria-label={`Delete "${title}"`}
        type="button"
      >
        ×
      </button>
    </li>
  );
}
