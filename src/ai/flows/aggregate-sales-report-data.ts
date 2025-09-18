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
  topSellingProducts: z.array(z.object({
    productId: z.string(),
    totalSales: z.number(),
  })).describe('The top selling products for the specified period.'),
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
  input: {schema: AggregateSalesReportDataWithAIFilteringInputSchema},
  output: {schema: AggregateSalesReportDataWithAIFilteringOutputSchema},
  prompt: `You are a sales data analyst. You are provided with sales data for a specific period and must aggregate this data to calculate key metrics.

You must use the provided tool \`shouldIncludeEdgeCase\` to determine whether to include unusual sales records (edge cases) in the aggregation.

The start date is: {{{startDate}}}
The end date is: {{{endDate}}}

Sales Data:
{{#each salesData}}
  {{this}}
{{/each}}

Based on the sales data, calculate:
- Total Revenue
- Average Order Value
- Top Selling Products

Ensure that any edge cases within the sales data are intelligently assessed using the \`shouldIncludeEdgeCase\` tool to ensure the accuracy of the reported metrics.
`,
});

const aggregateSalesReportDataWithAIFilteringFlow = ai.defineFlow(
  {
    name: 'aggregateSalesReportDataWithAIFilteringFlow',
    inputSchema: AggregateSalesReportDataWithAIFilteringInputSchema,
    outputSchema: AggregateSalesReportDataWithAIFilteringOutputSchema,
  },
  async input => {
    let totalRevenue = 0;
    const orderValues: number[] = [];
    const productSales: {[productId: string]: number} = {};

    for (const record of input.salesData) {
      const include = await shouldIncludeEdgeCase({
        salesRecord: record,
        reason: `Sales record from ${input.startDate} to ${input.endDate}`
      });

      if (include) {
        totalRevenue += record.revenue;
        orderValues.push(record.revenue);

        if (productSales[record.productId]) {
          productSales[record.productId] += record.quantity;
        } else {
          productSales[record.productId] = record.quantity;
        }
      }
    }

    const averageOrderValue = orderValues.length > 0 ? totalRevenue / orderValues.length : 0;

    const topSellingProducts = Object.entries(productSales)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([productId, totalSales]) => ({
        productId,
        totalSales,
      }));

    const {output} = await aggregateSalesReportDataWithAIFilteringPrompt({
      ...input,
      totalRevenue,
      averageOrderValue,
      topSellingProducts,
    });
    return {
      totalRevenue,
      averageOrderValue,
      topSellingProducts
    };
  }
);
