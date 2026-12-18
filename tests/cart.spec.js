import { test, expect } from '@playwright/test';
import CartPage from '../pages/CartPage.js';
import InventoryPage from '../pages/InventoryPage.js';
import { loginAsStandardUser } from './helpers/loginAsStandardUser.js';
import { ALL_PRODUCT_NAMES, PRODUCTS } from './test-data/products.js';

test.describe('Cart scenarios', () => {
  test.beforeEach(async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await loginAsStandardUser(page);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.inventoryItems).toHaveCount(ALL_PRODUCT_NAMES.length);
  });

  test('Verify cart is empty initially', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.cartBadge).toHaveCount(0);
    await expect(
      inventoryPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Add to cart' }),
    ).toBeVisible();
  });

  test('Add a product to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct(PRODUCTS.BACKPACK);

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Add multiple different products to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct(PRODUCTS.BACKPACK);
    await inventoryPage.addProduct(PRODUCTS.BIKE_LIGHT);

    await expect(inventoryPage.cartBadge).toHaveText('2');
    await expect(
      inventoryPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
    await expect(
      inventoryPage.getProduct(PRODUCTS.BIKE_LIGHT)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Remove one product while keeping another in the cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct(PRODUCTS.BACKPACK);
    await inventoryPage.addProduct(PRODUCTS.BIKE_LIGHT);
    await inventoryPage.removeProduct(PRODUCTS.BACKPACK);

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Add to cart' }),
    ).toBeVisible();
    await expect(
      inventoryPage.getProduct(PRODUCTS.BIKE_LIGHT)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Add the last product in the inventory to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct(PRODUCTS.RED_T_SHIRT);

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct(PRODUCTS.RED_T_SHIRT)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Add and remove all products from the cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    for (const productName of ALL_PRODUCT_NAMES) {
      await inventoryPage.addProduct(productName);
    }

    await expect(inventoryPage.cartBadge).toHaveText(String(ALL_PRODUCT_NAMES.length));

    for (const productName of ALL_PRODUCT_NAMES) {
      await inventoryPage.removeProduct(productName);
    }

    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('Verify products and quantities on the cart page', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProduct(PRODUCTS.BACKPACK);
    await inventoryPage.addProduct(PRODUCTS.BIKE_LIGHT);
    await inventoryPage.openCart();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(cartPage.getProductQuantity(PRODUCTS.BACKPACK)).toHaveText('1');
    await expect(cartPage.getProductQuantity(PRODUCTS.BIKE_LIGHT)).toHaveText('1');

    const productNames = await cartPage.getProductNames();
    expect(productNames).toEqual([PRODUCTS.BACKPACK, PRODUCTS.BIKE_LIGHT]);
  });
});
