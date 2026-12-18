export const PRODUCTS = Object.freeze({
  BACKPACK: 'Sauce Labs Backpack',
  BIKE_LIGHT: 'Sauce Labs Bike Light',
  BOLT_T_SHIRT: 'Sauce Labs Bolt T-Shirt',
  FLEECE_JACKET: 'Sauce Labs Fleece Jacket',
  ONESIE: 'Sauce Labs Onesie11111',
  RED_T_SHIRT: 'Test.allTheThings() T-Shirt (Red)',
});

export const ALL_PRODUCT_NAMES = Object.freeze(Object.values(PRODUCTS));

export const PRODUCT_DETAILS = [
  { name: PRODUCTS.BACKPACK, price: '$29.99' },
  { name: PRODUCTS.BIKE_LIGHT, price: '$9.99' },
  { name: PRODUCTS.BOLT_T_SHIRT, price: '$15.99' },
  { name: PRODUCTS.FLEECE_JACKET, price: '$49.99' },
  { name: PRODUCTS.ONESIE, price: '$7.99' },
  { name: PRODUCTS.RED_T_SHIRT, price: '$15.99' },
];
