import { test, expect } from '@playwright/test';
import CartPage from '../pages/CartPage.js';
import CheckoutPage from '../pages/CheckoutPage.js';
import InventoryPage from '../pages/InventoryPage.js';
import { loginAsStandardUser } from './helpers/loginAsStandardUser.js';
import { ALL_PRODUCT_NAMES, PRODUCT_DETAILS, PRODUCTS } from './test-data/products.js';

async function openCartWithProducts(page, productNames = [PRODUCTS.BACKPACK]) {
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  for (const productName of productNames) {
    await inventoryPage.addProduct(productName);
  }

  await inventoryPage.openCart();

  return { cartPage, inventoryPage };
}

async function openCheckoutWithProducts(page, productNames = [PRODUCTS.BACKPACK]) {
  const { cartPage, inventoryPage } = await openCartWithProducts(page, productNames);

  await cartPage.checkout();

  return { cartPage, checkoutPage: new CheckoutPage(page), inventoryPage };
}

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

    const expectedPrices = [PRODUCTS.BACKPACK, PRODUCTS.BIKE_LIGHT].map(
      (name) => PRODUCT_DETAILS.find((product) => product.name === name).price,
    );
    expect(await cartPage.getProductPrices()).toEqual(expectedPrices);
  });

  test('Open an empty cart page', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.openCart();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.pageTitle).toHaveText('Your Cart');
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.continueShoppingButton).toBeVisible();
    await expect(cartPage.checkoutButton).toBeVisible();
  });

  test('Remove the only product from the cart page', async ({ page }) => {
    const { cartPage } = await openCartWithProducts(page);

    await cartPage.removeProduct(PRODUCTS.BACKPACK);

    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.cartBadge).toHaveCount(0);
    await expect(page).toHaveURL(/cart\.html/);
  });

  test('Remove a product from the cart page while keeping another', async ({ page }) => {
    const { cartPage } = await openCartWithProducts(page, [
      PRODUCTS.BACKPACK,
      PRODUCTS.BIKE_LIGHT,
    ]);

    await cartPage.removeProduct(PRODUCTS.BACKPACK);

    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.getProduct(PRODUCTS.BACKPACK)).toHaveCount(0);
    await expect(cartPage.getProduct(PRODUCTS.BIKE_LIGHT)).toBeVisible();
    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('Continue shopping from the cart and retain cart contents', async ({ page }) => {
    const { cartPage, inventoryPage } = await openCartWithProducts(page);

    await cartPage.continueShopping();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test.describe('Checkout scenarios', () => {
    test('Require a first name before continuing checkout', async ({ page }) => {
      const { checkoutPage } = await openCheckoutWithProducts(page);

      await checkoutPage.continueToOverview();

      await expect(checkoutPage.errorMessage).toHaveText('Error: First Name is required');
    });

    test('Require a last name before continuing checkout', async ({ page }) => {
      const { checkoutPage } = await openCheckoutWithProducts(page);

      await checkoutPage.fillInformation('Ajay', '', '12345');
      await checkoutPage.continueToOverview();

      await expect(checkoutPage.errorMessage).toHaveText('Error: Last Name is required');
    });

    test('Require a postal code before continuing checkout', async ({ page }) => {
      const { checkoutPage } = await openCheckoutWithProducts(page);

      await checkoutPage.fillInformation('Ajay', 'Verma', '');
      await checkoutPage.continueToOverview();

      await expect(checkoutPage.errorMessage).toHaveText('Error: Postal Code is required');
    });

    test('Verify items and totals in the checkout overview', async ({ page }) => {
      const { checkoutPage } = await openCheckoutWithProducts(page, [
        PRODUCTS.BACKPACK,
        PRODUCTS.BIKE_LIGHT,
      ]);

      await checkoutPage.fillInformation('Ajay', 'Verma', '12345');
      await checkoutPage.continueToOverview();

      await expect(page).toHaveURL(/checkout-step-two\.html/);
      await expect(checkoutPage.summaryItems).toHaveCount(2);
      expect(await checkoutPage.summaryProductNames.allTextContents()).toEqual([
        PRODUCTS.BACKPACK,
        PRODUCTS.BIKE_LIGHT,
      ]);
      expect(await checkoutPage.summaryProductPrices.allTextContents()).toEqual([
        '$29.99',
        '$9.99',
      ]);
      await expect(checkoutPage.subtotalLabel).toHaveText('Item total: $39.98');
      await expect(checkoutPage.taxLabel).toHaveText('Tax: $3.20');
      await expect(checkoutPage.totalLabel).toHaveText('Total: $43.18');
    });

    test('E2E-01: Complete a two-product purchase and verify totals', async ({ page }) => {
      const selectedProductNames = [PRODUCTS.BACKPACK, PRODUCTS.BIKE_LIGHT];
      const selectedProductDetails = selectedProductNames.map((name) =>
        PRODUCT_DETAILS.find((product) => product.name === name),
      );
      const expectedProductPrices = selectedProductDetails.map((product) => product.price);
      const expectedSubtotalCents = selectedProductDetails.reduce((subtotal, { price }) => {
        const priceMatch = price.match(/^\$(\d+)\.(\d{2})$/);
        expect(priceMatch).not.toBeNull();

        return subtotal + Number(priceMatch[1]) * 100 + Number(priceMatch[2]);
      }, 0);
      const inventoryPage = new InventoryPage(page);
      const cartPage = new CartPage(page);

      await inventoryPage.addProduct(PRODUCTS.BACKPACK);
      await inventoryPage.openCart();

      await expect(page).toHaveURL(/cart\.html/);
      await expect(cartPage.cartItems).toHaveCount(1);
      await expect(cartPage.getProduct(PRODUCTS.BACKPACK)).toBeVisible();

      await cartPage.continueShopping();
      await expect(page).toHaveURL(/inventory\.html/);

      await inventoryPage.addProduct(PRODUCTS.BIKE_LIGHT);
      await inventoryPage.openCart();

      await expect(page).toHaveURL(/cart\.html/);
      await expect(cartPage.cartItems).toHaveCount(selectedProductNames.length);
      expect(await cartPage.getProductNames()).toEqual(selectedProductNames);
      expect(await cartPage.getProductPrices()).toEqual(expectedProductPrices);

      await cartPage.checkout();
      const checkoutPage = new CheckoutPage(page);
      await checkoutPage.fillInformation('Ajay', 'Verma', '110087');
      await checkoutPage.continueToOverview();

      await expect(page).toHaveURL(/checkout-step-two\.html/);
      await expect(checkoutPage.summaryItems).toHaveCount(selectedProductNames.length);
      expect(await checkoutPage.summaryProductNames.allTextContents()).toEqual(
        selectedProductNames,
      );
      expect(await checkoutPage.summaryProductPrices.allTextContents()).toEqual(
        expectedProductPrices,
      );

      const subtotalMatch = (await checkoutPage.subtotalLabel.innerText())
        .match(/\$(\d+)\.(\d{2})$/);
      const taxMatch = (await checkoutPage.taxLabel.innerText())
        .match(/\$(\d+)\.(\d{2})$/);
      const totalMatch = (await checkoutPage.totalLabel.innerText())
        .match(/\$(\d+)\.(\d{2})$/);
      expect(subtotalMatch).not.toBeNull();
      expect(taxMatch).not.toBeNull();
      expect(totalMatch).not.toBeNull();

      const displayedSubtotalCents = Number(subtotalMatch[1]) * 100
        + Number(subtotalMatch[2]);
      const displayedTaxCents = Number(taxMatch[1]) * 100 + Number(taxMatch[2]);
      const displayedTotalCents = Number(totalMatch[1]) * 100 + Number(totalMatch[2]);
      expect(displayedSubtotalCents).toBe(expectedSubtotalCents);
      expect(displayedTotalCents).toBe(displayedSubtotalCents + displayedTaxCents);

      await checkoutPage.finish();

      await expect(page).toHaveURL(/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.backHomeButton).toBeVisible();
      await checkoutPage.backHomeButton.click();

      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.cartBadge).toHaveCount(0);
      for (const productName of selectedProductNames) {
        await expect(
          inventoryPage.getProduct(productName)
            .getByRole('button', { name: 'Add to cart' }),
        ).toBeVisible();
      }
    });

    test('Cancel checkout information and return to the cart', async ({ page }) => {
      const { cartPage, checkoutPage } = await openCheckoutWithProducts(page);

      await checkoutPage.cancel();

      await expect(page).toHaveURL(/cart\.html/);
      await expect(cartPage.getProduct(PRODUCTS.BACKPACK)).toBeVisible();
      await expect(cartPage.cartBadge).toHaveText('1');
    });

    test('Cancel the checkout overview and return to inventory', async ({ page }) => {
      const { checkoutPage, inventoryPage } = await openCheckoutWithProducts(page);

      await checkoutPage.fillInformation('Ajay', 'Verma', '12345');
      await checkoutPage.continueToOverview();
      await checkoutPage.cancel();

      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(
        inventoryPage.getProduct(PRODUCTS.BACKPACK)
          .getByRole('button', { name: 'Remove' }),
      ).toBeVisible();
    });

    test('Complete checkout successfully', async ({ page }) => {
      const { checkoutPage, inventoryPage } = await openCheckoutWithProducts(page);

      await checkoutPage.fillInformation('Ajay', 'Verma', '110087');
      await checkoutPage.continueToOverview();
      await checkoutPage.finish();

      await expect(page).toHaveURL(/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.backHomeButton).toBeVisible();

      await checkoutPage.backHomeButton.click();

      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.cartBadge).toHaveCount(0);
      await expect(
        inventoryPage.getProduct(PRODUCTS.BACKPACK)
          .getByRole('button', { name: 'Add to cart' }),
      ).toBeVisible();
    });
  });
});
