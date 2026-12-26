import { test, expect } from '@playwright/test';
import InventoryPage from '../pages/InventoryPage.js';
import { loginAsStandardUser } from './helpers/loginAsStandardUser.js';
import { ALL_PRODUCT_NAMES } from './test-data/products.js';

test.describe('Authenticated inventory scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);

    await expect(page).toHaveURL(/inventory\.html/);
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.inventoryItems).toHaveCount(ALL_PRODUCT_NAMES.length);
  });

  test('Verify inventory page after login', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.pageTitle).toHaveText('Products');
  });

  test('Logout and prevent access to inventory', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.logout();

    await expect(page.locator('#login-button')).toBeVisible();
    await page.goto('/inventory.html');
    await expect(page.locator('#login-button')).toBeVisible();
    await expect(inventoryPage.inventoryItems).toHaveCount(0);
  });

  test('Verify all products are displayed in default alphabetical order', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    const productNames = await inventoryPage.getProductNames();
    expect([...productNames].sort()).toEqual([...ALL_PRODUCT_NAMES].sort());
    expect(productNames).toEqual(ALL_PRODUCT_NAMES);
  });

  test('Sort products by price low to high', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([
      '$7.99',
      '$9.99',
      '$15.99',
      '$15.99',
      '$29.99',
      '$49.99',
    ]);
  });

  test('Sort products by price high to low', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.sortBy('hilo');

    const prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([
      '$49.99',
      '$29.99',
      '$15.99',
      '$15.99',
      '$9.99',
      '$7.99',
    ]);
  });

  test('Sort products alphabetically A to Z', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.sortBy('az');

    const names = await inventoryPage.getProductNames();
    expect(names).toEqual(ALL_PRODUCT_NAMES);
  });

  test('Sort products alphabetically Z to A', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.sortBy('za');

    const names = await inventoryPage.getProductNames();
    expect(names).toEqual([...ALL_PRODUCT_NAMES].reverse());
  });
});

test('Prevent unauthenticated users from viewing inventory', async ({ page }) => {
  await page.goto('/inventory.html');

  await expect(page.locator('#login-button')).toBeVisible();
  await expect(new InventoryPage(page).inventoryItems).toHaveCount(0);
});
