export type AnalyticsData = {
  totalRevenue: number;
  averageOrderValue: number;
  totalCustomers: number;
  topSellingProducts: {
    productId: string;
    totalSales: number;
    name: string;
  }[];
  topCustomers: {
    customerId: string;
    totalRevenue: number;
    name: string;
  }[];
  salesByDay: {
    date: string;
    revenue: number;
  }[];
  salesByRegion: {
    region: string;
    totalSales: number;
  }[];
  salesByCategory: {
    category: string;
    totalSales: number;
  }[];
};

export type Report = {
  id: string;
  generatedAt: Date;
  dateRange: { from: Date; to: Date };
  totalRevenue: number;
  averageOrderValue: number;
  topSellingProduct: string;
};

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

export type TopCustomer = {
    customerId: string;
    name: string;
    totalRevenue: number;
};

export type Sale = {
  id: string;
  productId: string;
  customerId: string;
  date: Date;
  quantity: number;
  revenue: number;
};
