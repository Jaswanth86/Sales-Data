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

interface TopCustomersTableProps {
  data: {
    customerId: string;
    name: string;
    totalRevenue: number;
  }[];
  isLoading?: boolean;
}

export function TopCustomersTable({ data, isLoading }: TopCustomersTableProps) {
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
          <TableHead>Customer</TableHead>
          <TableHead className="text-right">Total Spent</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((customer) => (
          <TableRow key={customer.customerId}>
            <TableCell>
              <div className="font-medium">{customer.name}</div>
            </TableCell>
            <TableCell className="text-right">
                {customer.totalRevenue.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD',
                })}
            </TableCell>
          </TableRow>
        ))}
         {data.length === 0 && (
            <TableRow>
                <TableCell colSpan={2} className="h-24 text-center">
                    No top customers in this period.
                </TableCell>
            </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
