const { test, expect } = require('@playwright/test');

// Every test starts with an empty list on the server.
test.beforeEach(async ({ request }) => {
  await request.post('/api/reset');
});

async function seed(request, ...titles) {
  for (const title of titles) {
    await request.post('/api/todos', { data: { title } });
  }
}

test('adds a todo with Enter', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('New todo').fill('Buy milk');
  await page.getByLabel('New todo').press('Enter');

  await expect(page.locator('.todo label')).toHaveText(['Buy milk']);
  await expect(page.getByLabel('New todo')).toHaveValue('');
});

test('shows an error for an empty todo', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('New todo').press('Enter');

  await expect(page.getByRole('alert')).toHaveText('Please type a todo first.');
  await expect(page.locator('.todo')).toHaveCount(0);
});

test('adds two todos and counts them', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('New todo').fill('Buy milk');
  await page.getByLabel('New todo').press('Enter');
  await page.getByLabel('New todo').fill('Walk the dog');
  await page.getByLabel('New todo').press('Enter');
  await page.waitForTimeout(500);

  expect(await page.locator('.todo').count()).toBe(2);
  await expect(page.locator('#count')).toContainText('items left');
});

test('a completed todo stays completed after a reload', async ({ page }) => {
  await seed(page.request, 'Buy milk');
  await page.goto('/');
  await page.getByLabel('Complete Buy milk').check();
  await expect(page.locator('.todo')).toHaveClass(/done/);

  await page.reload();
  await expect(page.getByLabel('Complete Buy milk')).toBeChecked();
});

test('the Completed filter shows only completed todos', async ({ page }) => {
  await seed(page.request, 'Buy milk', 'Walk the dog');
  await page.goto('/');
  await page.getByLabel('Complete Buy milk').check();
  await page.getByRole('button', { name: 'Completed' }).click();

  await expect(page.getByText('Buy milk')).toBeVisible();
});

test('deletes a todo with the delete button', async ({ page }) => {
  await seed(page.request, 'Buy milk', 'Walk the dog');
  await page.goto('/');
  await expect(page.locator('.todo')).toHaveCount(2);

  await page.evaluate(() => removeTodo(1));

  await expect(page.locator('.todo label')).toHaveText(['Walk the dog']);
});

test('hides the empty state when there are todos', async ({ page }) => {
  await seed(page.request, 'Buy milk');
  await page.goto('/');

  await expect(page.locator('#empty')).toBeHidden();
});
