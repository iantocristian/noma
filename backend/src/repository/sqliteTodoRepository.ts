import { eq, desc } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { todos } from '../db/schema';
import { TodoRepository } from './todoRepository';
import { Todo } from '../types/todo';
import { getDb } from '../db/connection';

export class SqliteTodoRepository implements TodoRepository {
  async create(title: string): Promise<Todo> {
    const db = getDb();
    const now = new Date().toISOString();
    const id = uuidv7();

    const newTodo = {
      id,
      title,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    db.insert(todos).values(newTodo).run();

    return newTodo;
  }

  async findAll(): Promise<Todo[]> {
    const db = getDb();
    return db.select().from(todos).orderBy(desc(todos.createdAt)).all();
  }

  async findById(id: string): Promise<Todo | null> {
    const db = getDb();
    const result = db.select().from(todos).where(eq(todos.id, id)).get();
    return result ?? null;
  }

  async update(id: string, data: Partial<Pick<Todo, 'completed'>>): Promise<Todo | null> {
    const db = getDb();
    const existing = await this.findById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    db.update(todos)
      .set({ ...data, updatedAt: now })
      .where(eq(todos.id, id))
      .run();

    return this.findById(id);
  }

  async remove(id: string): Promise<boolean> {
    const db = getDb();
    const existing = await this.findById(id);
    if (!existing) return false;

    db.delete(todos).where(eq(todos.id, id)).run();
    return true;
  }
}
