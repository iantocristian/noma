import type { Todo } from '../../types/todo';
import { TaskItem } from '../TaskItem/TaskItem';
import styles from './TaskList.module.css';

interface TaskListProps {
  todos: Todo[];
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

export function TaskList({ todos, onToggle, onDelete }: TaskListProps) {
  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.count} aria-live="polite">
          {activeCount} {activeCount === 1 ? 'task' : 'tasks'} remaining
        </span>
      </div>
      <ul className={styles.list} role="list" aria-label="Tasks">
        {todos.map(todo => (
          <TaskItem
            key={todo.id}
            id={todo.id}
            title={todo.title}
            completed={todo.completed}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  );
}
