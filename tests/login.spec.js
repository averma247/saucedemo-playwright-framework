import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';

test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
});

test('Verify successful login', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('standard_user', 'secret_sauce');

  await expect(page).toHaveURL(/inventory.html/);
});

test('Verify locked out user cannot login', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('locked_out_user', 'secret_sauce');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Sorry, this user has been locked out.',
  );
  await expect(page).toHaveURL(/saucedemo\.com\/$/);
});

test('Verify invalid username and password show an error', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('invalid_user', 'invalid_password');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username and password do not match any user in this service',
  );
});

test('Verify username is required', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('', 'secret_sauce');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username is required',
  );
});

test('Verify password is required', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('standard_user', '');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Password is required',
  );
});