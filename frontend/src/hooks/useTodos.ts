import { useState, useEffect, useCallback, useRef } from 'react';
import type { Todo } from '../types/todo';
import { todoApi } from '../api/todoApi';
import { useAnnounce } from '../components/LiveAnnouncer/LiveAnnouncer';

export interface PendingDelete {
  todo: Todo;
  timerId: ReturnType<typeof setTimeout>;
}

interface UseTodosReturn {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
  mutationError: string | null;
  addTodo: (title: string) => Promise<void>;
  toggleTodo: (id: string, completed: boolean) => Promise<void>;
  deleteTodo: (id: string) => void;
  undoDelete: () => void;
  dismissMutationError: () => void;
  retry: () => void;
  pendingDelete: PendingDelete | null;
}

export function useTodos(): UseTodosReturn {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const pendingDeleteRef = useRef<PendingDelete | null>(null);
  const announce = useAnnounce();

  const fetchTodos = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await todoApi.getAll();
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  useEffect(() => {
    return () => {
      if (pendingDeleteRef.current) {
        clearTimeout(pendingDeleteRef.current.timerId);
      }
    };
  }, []);

  const addTodo = useCallback(async (title: string) => {
    const optimisticTodo: Todo = {
      id: `temp-${Date.now()}`,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTodos(prev => [optimisticTodo, ...prev]);
    setMutationError(null);

    try {
      const real = await todoApi.create(title);
      setTodos(prev => prev.map(t => t.id === optimisticTodo.id ? real : t));
      announce('Task created');
    } catch (err) {
      setTodos(prev => prev.filter(t => t.id !== optimisticTodo.id));
      setMutationError(err instanceof Error ? err.message : 'Failed to add task');
      announce('Failed to save task');
      throw err;
    }
  }, [announce]);

  const toggleTodo = useCallback(async (id: string, completed: boolean) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed } : t));
    setMutationError(null);

    try {
      const updated = await todoApi.update(id, completed);
      setTodos(prev => prev.map(t => t.id === id ? updated : t));
      announce(completed ? 'Task completed' : 'Task reactivated');
    } catch (err) {
      setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !completed } : t));
      setMutationError(err instanceof Error ? err.message : 'Failed to update task');
      announce('Failed to save task');
    }
  }, [announce]);

  const commitDelete = useCallback(async (todo: Todo) => {
    try {
      await todoApi.remove(todo.id);
    } catch {
      setTodos(prev => {
        const idx = prev.findIndex(t => new Date(t.createdAt) < new Date(todo.createdAt));
        const restored = [...prev];
        restored.splice(idx === -1 ? prev.length : idx, 0, todo);
        return restored;
      });
      setMutationError('Failed to delete task. It has been restored.');
      announce('Failed to delete task');
    }
    setPendingDelete(null);
    pendingDeleteRef.current = null;
  }, [announce]);

  const deleteTodo = useCallback((id: string) => {
    const todoToDelete = todos.find(t => t.id === id);
    if (!todoToDelete) return;

    if (pendingDeleteRef.current) {
      clearTimeout(pendingDeleteRef.current.timerId);
      commitDelete(pendingDeleteRef.current.todo);
    }

    setTodos(prev => prev.filter(t => t.id !== id));
    setMutationError(null);
    announce('Task deleted');

    const timerId = setTimeout(() => {
      commitDelete(todoToDelete);
    }, 5000);

    const pd: PendingDelete = { todo: todoToDelete, timerId };
    setPendingDelete(pd);
    pendingDeleteRef.current = pd;
  }, [todos, commitDelete, announce]);

  const undoDelete = useCallback(() => {
    if (!pendingDeleteRef.current) return;

    clearTimeout(pendingDeleteRef.current.timerId);
    const restored = pendingDeleteRef.current.todo;

    setTodos(prev => {
      const idx = prev.findIndex(t => new Date(t.createdAt) < new Date(restored.createdAt));
      const updated = [...prev];
      updated.splice(idx === -1 ? prev.length : idx, 0, restored);
      return updated;
    });

    setPendingDelete(null);
    pendingDeleteRef.current = null;
    announce('Task restored');
  }, [announce]);

  const dismissMutationError = useCallback(() => setMutationError(null), []);

  return {
    todos,
    isLoading,
    error,
    mutationError,
    addTodo,
    toggleTodo,
    deleteTodo,
    undoDelete,
    dismissMutationError,
    retry: fetchTodos,
    pendingDelete,
  };
}
