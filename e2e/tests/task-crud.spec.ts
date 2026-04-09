import { test, expect } from '@playwright/test';

test.describe('Noma Todo App', () => {
  test.beforeEach(async ({ request }) => {
    const response = await request.get('/api/todos');
    const todos = await response.json();
    for (const todo of todos) {
      await request.delete(`/api/todos/${todo.id}`);
    }
  });

  test('shows empty state when no tasks exist', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('All clear')).toBeVisible();
    await expect(page.getByText('Add your first task above')).toBeVisible();
  });

  test('creates a new task', async ({ page }) => {
    await page.goto('/');
    const input = page.getByLabel('Task title');
    await input.fill('Buy groceries');
    await page.getByRole('button', { name: 'Add task' }).click();

    await expect(page.getByText('Buy groceries')).toBeVisible();
    await expect(page.getByText('1 task remaining')).toBeVisible();
    await expect(input).toHaveValue('');
  });

  test('completes and uncompletes a task', async ({ page }) => {
    await page.goto('/');
    const input = page.getByLabel('Task title');
    await input.fill('Read a book');
    await page.getByRole('button', { name: 'Add task' }).click();

    await expect(page.getByText('1 task remaining')).toBeVisible();

    await page.getByLabel(/Mark "Read a book" as completed/).click({ force: true, position: { x: 0, y: 0 } });
    await expect(page.getByText('0 tasks remaining')).toBeVisible();

    await page.getByLabel(/Mark "Read a book" as active/).click({ force: true, position: { x: 0, y: 0 } });
    await expect(page.getByText('1 task remaining')).toBeVisible();
  });

  test('deletes a task and shows undo toast', async ({ page }) => {
    await page.goto('/');
    const input = page.getByLabel('Task title');
    await input.fill('Clean the house');
    await page.getByRole('button', { name: 'Add task' }).click();
    await expect(page.getByText('Clean the house')).toBeVisible();

    await page.getByRole('button', { name: /Delete "Clean the house"/ }).click({ force: true });

    await expect(page.getByText('Task deleted')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  });

  test('rejects empty title submission', async ({ page }) => {
    await page.goto('/');
    const addButton = page.getByRole('button', { name: 'Add task' });
    await expect(addButton).toBeDisabled();

    const input = page.getByLabel('Task title');
    await input.fill('Valid task');
    await expect(addButton).toBeEnabled();
    await input.fill('');
    await expect(addButton).toBeDisabled();
  });

  test('manages multiple tasks with correct count', async ({ page }) => {
    await page.goto('/');
    const input = page.getByLabel('Task title');

    await input.fill('Task 1');
    await page.getByRole('button', { name: 'Add task' }).click();

    await input.fill('Task 2');
    await page.getByRole('button', { name: 'Add task' }).click();

    await input.fill('Task 3');
    await page.getByRole('button', { name: 'Add task' }).click();

    await expect(page.getByText('3 tasks remaining')).toBeVisible();

    await page.getByLabel(/Mark "Task 2" as completed/).click({ force: true, position: { x: 0, y: 0 } });
    await expect(page.getByText('2 tasks remaining')).toBeVisible();
  });

  test('tasks persist across page reload', async ({ page }) => {
    await page.goto('/');
    const input = page.getByLabel('Task title');
    await input.fill('Persistent task');
    await page.getByRole('button', { name: 'Add task' }).click();
    await expect(page.getByText('Persistent task')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Persistent task')).toBeVisible();
  });

  test('health endpoint returns ok', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('ok');
  });
});
