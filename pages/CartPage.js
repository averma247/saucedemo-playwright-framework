class CartPage {
  constructor(page) {
    this.page = page;
    this.pageTitle = page.locator('[data-test="title"]');
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  getProduct(name) {
    return this.cartItems.filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  async getProductNames() {
    return this.cartItems.locator('[data-test="inventory-item-name"]').allTextContents();
  }

  async getProductPrices() {
    return this.cartItems.locator('[data-test="inventory-item-price"]').allTextContents();
  }

  getProductQuantity(name) {
    return this.getProduct(name).locator('[data-test="item-quantity"]');
  }

  async removeProduct(name) {
    await this.getProduct(name).getByRole('button', { name: 'Remove' }).click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}

export default CartPage;
