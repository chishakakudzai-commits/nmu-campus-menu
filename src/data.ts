export type Item = {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
};

export const diningHallItems: Item[] = [
  { id: 'dh1', name: 'Chicken and rice', price: 45, inStock: true },
  { id: 'dh2', name: 'Beef stew with pap', price: 50, inStock: true },
  { id: 'dh3', name: 'Vegetable curry', price: 40, inStock: false },
  { id: 'dh4', name: 'Fish and chips', price: 55, inStock: true },
];

export const tuckShopItems: Item[] = [
  { id: 'ts1', name: 'Bottled water', price: 12, inStock: true },
  { id: 'ts2', name: 'Chips', price: 15, inStock: true },
  { id: 'ts3', name: 'Chocolate bar', price: 18, inStock: false },
  { id: 'ts4', name: 'Sandwich', price: 30, inStock: true },
];