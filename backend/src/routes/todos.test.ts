import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import type Database from 'better-sqlite3';
import { createTestDb } from '../../__test-utils__/testDb';

const mockDbState = {
  db: null as ReturnType<typeof createTestDb>['db'] | null,
};

vi.mock('../db/connection', () => ({
  getDb: () => {
    if (!mockDbState.db) {
      throw new Error('Test database not initialized');
    }
    return mockDbState.db;
  },
}));

import todosRouter from '../routes/todos';
import { errorHandler } from '../middleware/errorHandler';

describe('Todo API', () => {
  let testSqlite: Database.Database;
  let api: ReturnType<typeof request>;

  beforeAll(() => {
    const { db, sqlite } = createTestDb();
    mockDbState.db = db;
    testSqlite = sqlite;

    const app = express();
    app.use(express.json({ limit: '64kb' }));
    app.use(todosRouter);
    app.use(errorHandler);
    api = request(app);
  });

  afterAll(() => {
    testSqlite?.close();
    mockDbState.db = null;
  });

  beforeEach(() => {
    testSqlite.exec('DELETE FROM todos');
  });

  describe('POST /api/todos', () => {
    it('creates a todo with valid title', async () => {
      const res = await api.post('/api/todos').send({ title: 'Buy milk' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Buy milk');
      expect(res.body.completed).toBe(false);
      expect(res.body.id).toBeDefined();
      expect(res.body.createdAt).toBeDefined();
      expect(res.body.updatedAt).toBeDefined();
    });

    it('trims whitespace from title', async () => {
      const res = await api.post('/api/todos').send({ title: '  Buy eggs  ' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Buy eggs');
    });

    it('rejects empty title', async () => {
      const res = await api.post('/api/todos').send({ title: '' });
      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
      expect(res.body.statusCode).toBe(400);
    });

    it('rejects missing title', async () => {
      const res = await api.post('/api/todos').send({});
      expect(res.status).toBe(400);
    });

    it('rejects title over 256 characters', async () => {
      const res = await api.post('/api/todos').send({ title: 'a'.repeat(257) });
      expect(res.status).toBe(400);
    });

    it('rejects whitespace-only title', async () => {
      const res = await api.post('/api/todos').send({ title: '   ' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/todos', () => {
    it('returns empty array when no todos', async () => {
      const res = await api.get('/api/todos');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('returns all todos ordered by creation time (newest first)', async () => {
      await api.post('/api/todos').send({ title: 'First' });
      await new Promise((r) => setTimeout(r, 10));
      await api.post('/api/todos').send({ title: 'Second' });

      const res = await api.get('/api/todos');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].title).toBe('Second');
      expect(res.body[1].title).toBe('First');
    });
  });

  describe('PATCH /api/todos/:id', () => {
    it('marks a todo as completed', async () => {
      const created = await api.post('/api/todos').send({ title: 'Test' });
      const res = await api.patch(`/api/todos/${created.body.id}`).send({ completed: true });
      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(true);
      expect(res.body.updatedAt).not.toBe(created.body.updatedAt);
    });

    it('marks a completed todo as active', async () => {
      const created = await api.post('/api/todos').send({ title: 'Test' });
      await api.patch(`/api/todos/${created.body.id}`).send({ completed: true });
      const res = await api.patch(`/api/todos/${created.body.id}`).send({ completed: false });
      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(false);
    });

    it('returns 404 for non-existent id', async () => {
      const res = await api.patch('/api/todos/nonexistent').send({ completed: true });
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Todo not found');
    });

    it('rejects missing completed field', async () => {
      const created = await api.post('/api/todos').send({ title: 'Test' });
      const res = await api.patch(`/api/todos/${created.body.id}`).send({});
      expect(res.status).toBe(400);
    });

    it('rejects non-boolean completed', async () => {
      const created = await api.post('/api/todos').send({ title: 'Test' });
      const res = await api.patch(`/api/todos/${created.body.id}`).send({ completed: 'yes' });
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('deletes an existing todo', async () => {
      const created = await api.post('/api/todos').send({ title: 'Test' });
      const res = await api.delete(`/api/todos/${created.body.id}`);
      expect(res.status).toBe(204);

      const list = await api.get('/api/todos');
      expect(list.body).toHaveLength(0);
    });

    it('returns 404 for non-existent id', async () => {
      const res = await api.delete('/api/todos/nonexistent');
      expect(res.status).toBe(404);
    });
  });
});
