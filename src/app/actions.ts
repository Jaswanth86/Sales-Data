'use server';

import { aggregateSalesReportDataWithAIFiltering } from '@/ai/flows/aggregate-sales-report-data';
import { salesData, products, customers } from '@/lib/data';
import { reports } from '@/lib/reports-data';
import type { AnalyticsData, Report, Customer, TopCustomer } from '@/lib/types';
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
      totalCustomers: 0,
      topSellingProducts: [],
      topCustomers: [],
      salesByDay: [],
      salesByRegion: [],
      salesByCategory: [],
    };
  }

  const salesWithDetails = filteredSales.map(s => {
    const product = products.find(p => p.id === s.productId);
    const customer = customers.find(c => c.id === s.customerId);
    return {
      ...s,
      date: s.date.toISOString(),
      productCategory: product?.category || 'Unknown',
      customerRegion: customer?.region || 'Unknown',
    };
  });

  const aiInput = {
    startDate: from.toISOString(),
    endDate: to.toISOString(),
    salesData: salesWithDetails,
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
    
    const topCustomersWithNames = analytics.topCustomers.map(c => {
        const customerInfo = customers.find(cust => cust.id === c.customerId);
        return {
            ...c,
            name: customerInfo?.name || 'Unknown Customer',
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
      totalCustomers: analytics.totalCustomers,
      topSellingProducts: topProductsWithNames,
      topCustomers: topCustomersWithNames,
      salesByDay: formattedSalesByDay,
      salesByRegion: analytics.salesByRegion,
      salesByCategory: analytics.salesByCategory,
    };
  } catch (error) {
    console.error("AI aggregation failed:", error);
    throw new Error("Failed to generate analytics data.");
  }
}

export async function getReports(): Promise<Report[]> {
    // Return a copy to avoid mutation
    return Promise.resolve([...reports].sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()));
}

export async function saveReport(reportData: AnalyticsData, range: { from: Date, to: Date }): Promise<Report> {
    const newReport: Report = {
        id: `rep_${Date.now()}`,
        generatedAt: new Date(),
        dateRange: { from: range.from, to: range.to },
        totalRevenue: reportData.totalRevenue,
        averageOrderValue: reportData.averageOrderValue,
        topSellingProduct: reportData.topSellingProducts[0]?.name || 'N/A',
    };
    reports.unshift(newReport); // Add to the beginning of the array
    return Promise.resolve(newReport);
}


export async function getCustomers(): Promise<Customer[]> {
    return Promise.resolve(customers);
}

export async function getTopCustomers(): Promise<TopCustomer[]> {
    const customerRevenue: { [customerId: string]: number } = {};
    for (const sale of salesData) {
        if (customerRevenue[sale.customerId]) {
            customerRevenue[sale.customerId] += sale.revenue;
        } else {
            customerRevenue[sale.customerId] = sale.revenue;
        }
    }

    const topCustomersWithNames = Object.entries(customerRevenue)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([customerId, totalRevenue]) => {
            const customerInfo = customers.find(cust => cust.id === customerId);
            return {
                customerId,
                name: customerInfo?.name || 'Unknown Customer',
                totalRevenue,
            };
        });

    return Promise.resolve(topCustomersWithNames);
}
