import { Todo } from '../types/todo';

export interface TodoRepository {
  create(title: string): Promise<Todo>;
  findAll(): Promise<Todo[]>;
  findById(id: string): Promise<Todo | null>;
  update(id: string, data: Partial<Pick<Todo, 'completed'>>): Promise<Todo | null>;
  remove(id: string): Promise<boolean>;
}
