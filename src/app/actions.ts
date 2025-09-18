'use server';

import { aggregateSalesReportDataWithAIFiltering } from '@/ai/flows/aggregate-sales-report-data';
import { salesData, products } from '@/lib/data';
import type { AnalyticsData } from '@/lib/types';
import { z } from 'zod';
import { format } from 'date-fns';

const dateRangeSchema = z.object({
  from: z.date(),
  to: z.date(),
});

export async function getAnalyticsData(range: { from: Date; to: Date }): Promise<AnalyticsData> {
  const validatedRange = dateRangeSchema.safeParse(range);
  if (!validatedRange.success) {
    throw new Error('Invalid date range');
  }

  const { from, to } = validatedRange.data;

  const filteredSales = salesData.filter(sale => {
    const saleDate = new Date(sale.date);
    return saleDate >= from && saleDate <= to;
  });

  if (filteredSales.length === 0) {
    return {
      totalRevenue: 0,
      averageOrderValue: 0,
      topSellingProducts: [],
      salesByDay: [],
    };
  }

  const aiInput = {
    startDate: from.toISOString(),
    endDate: to.toISOString(),
    salesData: filteredSales.map(s => ({...s, date: s.date.toISOString()})),
  };

  try {
    const analytics = await aggregateSalesReportDataWithAIFiltering(aiInput);

    const topProductsWithNames = analytics.topSellingProducts.map(p => {
        const productInfo = products.find(prod => prod.id === p.productId);
        return {
            ...p,
            name: productInfo?.name || 'Unknown Product',
        };
    });

    const salesByDayMap = filteredSales.reduce((acc, sale) => {
        const day = format(new Date(sale.date), 'yyyy-MM-dd');
        if (!acc[day]) {
            acc[day] = 0;
        }
        acc[day] += sale.revenue;
        return acc;
    }, {} as Record<string, number>);

    const formattedSalesByDay = Object.entries(salesByDayMap).map(([date, revenue]) => ({
        date,
        revenue,
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());


    return {
      totalRevenue: analytics.totalRevenue,
      averageOrderValue: analytics.averageOrderValue,
      topSellingProducts: topProductsWithNames,
      salesByDay: formattedSalesByDay,
    };
  } catch (error) {
    console.error("AI aggregation failed:", error);
    throw new Error("Failed to generate analytics data.");
  }
}
