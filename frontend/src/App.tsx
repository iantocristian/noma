import { useTodos } from './hooks/useTodos';
import { NomaLogo } from './components/NomaLogo/NomaLogo';
import { TaskInput } from './components/TaskInput/TaskInput';
import { TaskList } from './components/TaskList/TaskList';
import { EmptyState } from './components/EmptyState/EmptyState';
import { LoadingState } from './components/LoadingState/LoadingState';
import { ErrorState } from './components/ErrorState/ErrorState';
import { UndoToast } from './components/UndoToast/UndoToast';
import styles from './App.module.css';

function App() {
  const {
    todos,
    isLoading,
    error,
    mutationError,
    addTodo,
    toggleTodo,
    deleteTodo,
    undoDelete,
    dismissMutationError,
    retry,
    pendingDelete,
  } = useTodos();

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <NomaLogo />
      </header>
      <main className={styles.main}>
        <div className={styles.inputSection}>
          <TaskInput onAdd={addTodo} />
        </div>
        {mutationError && (
          <div className={styles.mutationError} role="alert">
            <span>{mutationError}</span>
            <button onClick={dismissMutationError} type="button" aria-label="Dismiss error">
              &times;
            </button>
          </div>
        )}
        <div className={styles.content}>
          {isLoading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={retry} />
          ) : todos.length === 0 ? (
            <EmptyState />
          ) : (
            <TaskList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
          )}
        </div>
      </main>
      {pendingDelete && (
        <UndoToast
          message="Task deleted"
          onUndo={undoDelete}
          onDismiss={() => {}}
        />
      )}
    </div>
  );
}

export default App;
