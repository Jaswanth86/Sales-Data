import { sub } from 'date-fns';

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
};

export type Customer = {
  id: string;
  name: string;
  region: string;
  type: 'Individual' | 'Business';
};

export type Sale = {
  id: string;
  productId: string;
  customerId: string;
  date: Date;
  quantity: number;
  revenue: number;
};

export const products: Product[] = [
  { id: 'prod_1', name: 'Quantum Laptops', category: 'Electronics', price: 1200 },
  { id: 'prod_2', name: 'Nebula Smartphones', category: 'Electronics', price: 800 },
  { id: 'prod_3', name: 'Fusion Desks', category: 'Furniture', price: 350 },
  { id: 'prod_4', name: 'Orbit Chairs', category: 'Furniture', price: 150 },
  { id: 'prod_5', name: 'Galaxy Tablets', category: 'Electronics', price: 600 },
  { id: 'prod_6', name: 'Starlight Keyboards', category: 'Accessories', price: 75 },
  { id: 'prod_7', name: 'Comet Mice', category: 'Accessories', price: 25 },
];

export const customers: Customer[] = [
  { id: 'cust_1', name: 'John Doe', region: 'North', type: 'Individual' },
  { id: 'cust_2', name: 'Jane Smith', region: 'South', type: 'Individual' },
  { id: 'cust_3', name: 'Tech Corp', region: 'West', type: 'Business' },
  { id: 'cust_4', name: 'Innovate LLC', region: 'East', type: 'Business' },
  { id: 'cust_5', name: 'Alice Johnson', region: 'North', type: 'Individual' },
];

const generateSalesData = (): Sale[] => {
  const sales: Sale[] = [];
  const today = new Date();
  const twoYearsAgo = sub(today, { years: 2 });
  const totalDays = Math.floor((today.getTime() - twoYearsAgo.getTime()) / (1000 * 3600 * 24));

  for (let i = 0; i < 500; i++) { // Generate 500 sales records
    const randomDayOffset = Math.floor(Math.random() * totalDays);
    const saleDate = sub(today, { days: randomDayOffset });
    
    const product = products[Math.floor(Math.random() * products.length)];
    const customer = customers[Math.floor(Math.random() * customers.length)];
    const quantity = Math.floor(Math.random() * 5) + 1;
    
    sales.push({
      id: `sale_${i + 1}`,
      productId: product.id,
      customerId: customer.id,
      date: saleDate,
      quantity,
      revenue: product.price * quantity,
    });
  }
  return sales;
};

export const salesData = generateSalesData();
