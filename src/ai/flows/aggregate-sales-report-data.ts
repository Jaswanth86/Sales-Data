'use server';

/**
 * @fileOverview Aggregates sales data and intelligently determines whether to incorporate edge cases using an AI tool.
 *
 * - aggregateSalesReportDataWithAIFiltering - A function that handles the sales data aggregation process with AI-based edge case filtering.
 * - AggregateSalesReportDataWithAIFilteringInput - The input type for the aggregateSalesReportDataWithAIFiltering function.
 * - AggregateSalesReportDataWithAIFilteringOutput - The return type for the aggregateSalesReportDataWithAIFiltering function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AggregateSalesReportDataWithAIFilteringInputSchema = z.object({
  startDate: z.string().describe('The start date for the sales data aggregation period.'),
  endDate: z.string().describe('The end date for the sales data aggregation period.'),
  salesData: z.array(z.any()).describe('The sales data to be aggregated.'),
});
export type AggregateSalesReportDataWithAIFilteringInput = z.infer<typeof AggregateSalesReportDataWithAIFilteringInputSchema>;

const AggregateSalesReportDataWithAIFilteringOutputSchema = z.object({
  totalRevenue: z.number().describe('The total revenue for the specified period.'),
  averageOrderValue: z.number().describe('The average order value for the specified period.'),
  totalCustomers: z.number().describe('The total number of unique customers for the specified period.'),
  topSellingProducts: z.array(z.object({
    productId: z.string(),
    totalSales: z.number(),
  })).describe('The top selling products for the specified period.'),
  topCustomers: z.array(z.object({
    customerId: z.string(),
    totalRevenue: z.number(),
  })).describe('The top customers by revenue for the specified period.'),
  salesByRegion: z.array(z.object({
    region: z.string(),
    totalSales: z.number(),
  })).describe('Region-wise sales statistics.'),
    salesByCategory: z.array(z.object({
    category: z.string(),
    totalSales: z.number(),
  })).describe('Category-wise performance metrics.'),
});
export type AggregateSalesReportDataWithAIFilteringOutput = z.infer<typeof AggregateSalesReportDataWithAIFilteringOutputSchema>;

export async function aggregateSalesReportDataWithAIFiltering(input: AggregateSalesReportDataWithAIFilteringInput): Promise<AggregateSalesReportDataWithAIFilteringOutput> {
  return aggregateSalesReportDataWithAIFilteringFlow(input);
}

const shouldIncludeEdgeCase = ai.defineTool({
  name: 'shouldIncludeEdgeCase',
  description: 'Determines whether an edge case in sales data should be included in the aggregation, providing a reason for the decision.',
  inputSchema: z.object({
    salesRecord: z.any().describe('The sales record to be evaluated.'),
    reason: z.string().optional().describe('The reason why this sales record is being considered an edge case.')
  }),
  outputSchema: z.boolean().describe('Whether the edge case should be included in the aggregation.'),
}, async (input) => {
  // In a real implementation, this would use an AI model to determine whether to include the edge case.
  // This is a placeholder implementation that always returns true.
  console.log(`Checking edge case: ${JSON.stringify(input.salesRecord)}`);
  return true;
});

const aggregateSalesReportDataWithAIFilteringPrompt = ai.definePrompt({
  name: 'aggregateSalesReportDataWithAIFilteringPrompt',
  tools: [shouldIncludeEdgeCase],
  input: {schema: z.object({
    startDate: z.string(),
    endDate: z.string(),
    salesData: z.array(z.any()),
    totalRevenue: z.number(),
    averageOrderValue: z.number(),
    totalCustomers: z.number(),
    topSellingProducts: z.array(z.object({
      productId: z.string(),
      totalSales: z.number(),
    })),
    topCustomers: z.array(z.object({
        customerId: z.string(),
        totalRevenue: z.number(),
    })),
    salesByRegion: z.array(z.object({
      region: z.string(),
      totalSales: z.number(),
    })),
    salesByCategory: z.array(z.object({
      category: z.string(),
      totalSales: z.number(),
    })),
  })},
  output: {schema: AggregateSalesReportDataWithAIFilteringOutputSchema},
  prompt: `You are a sales data analyst. You are provided with aggregated sales data for a specific period.
  
Your task is to return this aggregated data in the specified output format.

Start Date: {{{startDate}}}
End Date: {{{endDate}}}

Aggregated Data:
- Total Revenue: {{{totalRevenue}}}
- Average Order Value: {{{averageOrderValue}}}
- Total Customers: {{{totalCustomers}}}
- Top Selling Products: {{#each topSellingProducts}}{{this.productId}}: {{this.totalSales}} units sold{{/each}}
- Top Customers: {{#each topCustomers}}{{this.customerId}}: {{this.totalRevenue}} total spending{{/each}}
- Sales by Region: {{#each salesByRegion}}{{this.region}}: {{this.totalSales}} units sold{{/each}}
- Sales by Category: {{#each salesByCategory}}{{this.category}}: {{this.totalSales}} units sold{{/each}}
`,
});

const aggregateSalesReportDataWithAIFilteringFlow = ai.defineFlow(
  {
    name: 'aggregateSalesReportDataWithAIFilteringFlow',
    inputSchema: AggregateSalesReportDataWithAIFilteringInputSchema,
    outputSchema: AggregateSalesReportDataWithAIFilteringOutputSchema,
  },
  async (input, context) => {
    let totalRevenue = 0;
    const orderValues: number[] = [];
    const productSales: {[productId: string]: number} = {};
    const customerIds = new Set<string>();
    const salesByRegion: {[region: string]: number} = {};
    const salesByCategory: {[category: string]: number} = {};
    const customerRevenue: {[customerId: string]: number} = {};

    for (const record of input.salesData) {
      const include = await shouldIncludeEdgeCase({
        salesRecord: record,
        reason: `Sales record from ${input.startDate} to ${input.endDate}`
      });

      if (include) {
        totalRevenue += record.revenue;
        orderValues.push(record.revenue);
        customerIds.add(record.customerId);

        if (productSales[record.productId]) {
          productSales[record.productId] += record.quantity;
        } else {
          productSales[record.productId] = record.quantity;
        }

        if (salesByRegion[record.customerRegion]) {
            salesByRegion[record.customerRegion] += record.quantity;
        } else {
            salesByRegion[record.customerRegion] = record.quantity;
        }

        if (salesByCategory[record.productCategory]) {
            salesByCategory[record.productCategory] += record.quantity;
        } else {
            salesByCategory[record.productCategory] = record.quantity;
        }
        
        if (customerRevenue[record.customerId]) {
            customerRevenue[record.customerId] += record.revenue;
        } else {
            customerRevenue[record.customerId] = record.revenue;
        }
      }
    }

    const averageOrderValue = orderValues.length > 0 ? totalRevenue / orderValues.length : 0;
    const totalCustomers = customerIds.size;

    const topSellingProducts = Object.entries(productSales)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([productId, totalSales]) => ({
        productId,
        totalSales,
      }));

    const topCustomers = Object.entries(customerRevenue)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([customerId, totalRevenue]) => ({
            customerId,
            totalRevenue,
        }));

    const formattedSalesByRegion = Object.entries(salesByRegion).map(([region, totalSales]) => ({
        region,
        totalSales,
    }));
    
    const formattedSalesByCategory = Object.entries(salesByCategory).map(([category, totalSales]) => ({
        category,
        totalSales,
    }));


    const {output} = await aggregateSalesReportDataWithAIFilteringPrompt({
      ...input,
      totalRevenue,
      averageOrderValue,
      totalCustomers,
      topSellingProducts,
      topCustomers,
      salesByRegion: formattedSalesByRegion,
      salesByCategory: formattedSalesByCategory,
    });
    
    return output!;
  }
);
