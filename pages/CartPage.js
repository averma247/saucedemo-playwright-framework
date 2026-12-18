class CartPage {
  constructor(page) {
    this.page = page;
    this.cartItems = page.locator('[data-test="inventory-item"]');
  }

  getProduct(name) {
    return this.cartItems.filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  async getProductNames() {
    return this.cartItems.locator('[data-test="inventory-item-name"]').allTextContents();
  }

  getProductQuantity(name) {
    return this.getProduct(name).locator('[data-test="item-quantity"]');
  }
}

export default CartPage;
