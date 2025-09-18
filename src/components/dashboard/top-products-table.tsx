'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '../ui/skeleton';

interface TopProductsTableProps {
  data: {
    productId: string;
    name: string;
    totalSales: number;
  }[];
  isLoading?: boolean;
}

export function TopProductsTable({ data, isLoading }: TopProductsTableProps) {
    if (isLoading) {
        return (
            <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
        );
    }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead className="text-right">Units Sold</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((product) => (
          <TableRow key={product.productId}>
            <TableCell>
              <div className="font-medium">{product.name}</div>
              <div className="hidden text-sm text-muted-foreground md:inline">
                {product.productId}
              </div>
            </TableCell>
            <TableCell className="text-right">{product.totalSales.toLocaleString()}</TableCell>
          </TableRow>
        ))}
         {data.length === 0 && (
            <TableRow>
                <TableCell colSpan={2} className="h-24 text-center">
                    No top products in this period.
                </TableCell>
            </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
