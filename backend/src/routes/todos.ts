import { Router, Request, Response, NextFunction } from 'express';
import { SqliteTodoRepository } from '../repository/sqliteTodoRepository';
import { validateBody } from '../middleware/validateBody';
import { createTodoSchema, updateTodoSchema } from '../schemas/todoSchemas';

const router = Router();
const repository = new SqliteTodoRepository();

// POST /api/todos - Create a new task
router.post('/api/todos', validateBody(createTodoSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const todo = await repository.create(req.body.title);
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
});

// GET /api/todos - List all tasks
router.get('/api/todos', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const todos = await repository.findAll();
    res.json(todos);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/todos/:id - Update completion status
router.patch('/api/todos/:id', validateBody(updateTodoSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const todo = await repository.update(req.params.id as string, { completed: req.body.completed });
    if (!todo) {
      res.status(404).json({ error: 'Todo not found', statusCode: 404 });
      return;
    }
    res.json(todo);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/todos/:id - Delete a task
router.delete('/api/todos/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const removed = await repository.remove(req.params.id as string);
    if (!removed) {
      res.status(404).json({ error: 'Todo not found', statusCode: 404 });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
