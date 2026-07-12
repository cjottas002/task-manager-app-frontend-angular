import { expect, Page, test } from '@playwright/test';

const Login = async (page: Page): Promise<void> => {
  await page.goto('/login');
  await page.getByLabel('Usuario').fill('demo');
  await page.getByLabel('Contraseña').fill('demo1234');
  await page.getByRole('button', { name: /Entrar en mi espacio/ }).click();
  await expect(page).toHaveURL(/\/tasks$/);
};
const CreateTask = async (page: Page, title: string): Promise<void> => {
  await page.goto('/tasks/new');
  await page.getByLabel('Título').fill(title);
  await page.getByLabel('Descripción').fill('Creada por la prueba E2E');
  await page.getByRole('button', { name: /Crear tarea/ }).click();
  await expect(page.getByText('Tarea creada.')).toBeVisible();
};

test.describe.serial('Task Manager critical flows', () => {
  test('login', async ({ page }) => {
    // Arrange / Act
    await Login(page);

    // Assert
    await expect(page.getByRole('heading', { name: 'Mis tareas' })).toBeVisible();
  });
  test('create task', async ({ page }) => {
    // Arrange
    await Login(page);
    const title = `Crear E2E ${Date.now()}`;

    // Act
    await CreateTask(page, title);

    // Assert
    await expect(page.getByText(title)).toBeVisible();
  });
  test('complete and filter task', async ({ page }) => {
    // Arrange
    await Login(page);
    const title = `Completar E2E ${Date.now()}`;
    await CreateTask(page, title);
    const card = page.locator('article', { hasText: title });

    // Act
    await card.getByRole('button', { name: `Completar ${title}` }).click();
    await expect(page.getByText('Tarea completada.')).toBeVisible();
    await page.getByLabel('Mostrar').selectOption('COMPLETED');

    // Assert
    await expect(page.locator('article', { hasText: title })).toBeVisible();
  });
  test('edit task', async ({ page }) => {
    // Arrange
    await Login(page);
    const title = `Editar E2E ${Date.now()}`;
    await CreateTask(page, title);
    const edited = `${title} actualizada`;

    // Act
    await page
      .locator('article', { hasText: title })
      .getByRole('button', { name: `Editar ${title}` })
      .click();
    await page.getByLabel('Título').fill(edited);
    await page.getByRole('button', { name: /Guardar cambios/ }).click();

    // Assert
    await expect(page.getByText(edited)).toBeVisible();
  });
  test('delete task', async ({ page }) => {
    // Arrange
    await Login(page);
    const title = `Eliminar E2E ${Date.now()}`;
    await CreateTask(page, title);

    // Act
    await page
      .locator('article', { hasText: title })
      .getByRole('button', { name: `Eliminar ${title}` })
      .click();
    await page.getByRole('button', { name: 'Eliminar', exact: true }).click();

    // Assert
    await expect(page.getByText('Tarea eliminada.')).toBeVisible();
    await expect(page.locator('article', { hasText: title })).toHaveCount(0);
  });
  test('logout', async ({ page }) => {
    // Arrange
    await Login(page);

    // Act
    await page.getByRole('button', { name: /Salir/ }).click();

    // Assert
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
  });
});
