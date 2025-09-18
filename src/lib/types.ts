export type AnalyticsData = {
  totalRevenue: number;
  averageOrderValue: number;
  topSellingProducts: {
    productId: string;
    totalSales: number;
    name: string;
  }[];
  salesByDay: {
    date: string;
    revenue: number;
  }[];
};
