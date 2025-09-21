'use client';

import React, { useState, useEffect, useTransition } from 'react';
import type { DateRange } from 'react-day-picker';
import { subDays } from 'date-fns';
import {
  DollarSign,
  Package,
  Printer,
  ShoppingBag,
  Users,
  LayoutDashboard,
  History,
  Map,
  ClipboardList
} from 'lucide-react';
import Link from 'next/link';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAnalyticsData, saveReport } from '@/app/actions';
import { DateRangePicker } from './date-range-picker';
import type { AnalyticsData } from '@/lib/types';
import { SalesChart } from './sales-chart';
import { TopProductsTable } from './top-products-table';
import { useToast } from '@/hooks/use-toast';
import { KpiCard } from './kpi-card';
import { SalesPieChart } from './sales-pie-chart';
import { TopCustomersTable } from './top-customers-table';

export function DashboardClient() {
  const [isPending, startTransition] = useTransition();
  const [isSaving, startSavingTransition] = useTransition();
  const { toast } = useToast();
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    if (date?.from && date?.to) {
      startTransition(async () => {
        try {
            const result = await getAnalyticsData({ from: date.from!, to: date.to! });
            setData(result);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to load analytics data. Please try again.',
            });
            console.error(error);
        }
      });
    }
  }, [date, toast]);
  
  const handleGenerateReport = () => {
    if (data && date?.from && date?.to) {
        startSavingTransition(async () => {
            try {
                await saveReport(data, { from: date.from!, to: date.to! });
                toast({
                    title: 'Report Saved',
                    description: 'The current dashboard view has been saved to the reports history.',
                });
                // Also trigger print
                setTimeout(() => window.print(), 300);
            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Failed to save the report.',
                });
                console.error(error);
            }
        });
    } else {
        toast({
            variant: 'destructive',
            title: 'No data',
            description: 'Cannot generate a report without data.',
        });
    }
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
                <ShoppingBag className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-semibold">Sales Insights</h1>
            </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
             <SidebarMenuItem>
                <Link href="/dashboard" className="w-full">
                    <SidebarMenuButton isActive>
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/customers" className="w-full">
                    <SidebarMenuButton>
                        <Users className="h-4 w-4" />
                        Customers
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/reports" className="w-full">
                    <SidebarMenuButton>
                        <History className="h-4 w-4" />
                        Reports History
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen bg-background">
          <header className="flex h-14 items-center gap-4 border-b bg-card px-4 sm:px-6 sticky top-0 z-30">
            <SidebarTrigger className="md:hidden" />
            <div className="flex-1">
                <h1 className="font-semibold text-lg">Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
                <DateRangePicker date={date} setDate={setDate} />
                <Button variant="outline" size="icon" onClick={handleGenerateReport} disabled={isSaving}>
                    <Printer className="h-4 w-4" />
                    <span className="sr-only">Generate Report</span>
                </Button>
            </div>
          </header>

          <main id="print-area" className="flex-1 p-4 md:p-8 overflow-auto">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                title="Total Revenue"
                value={`$${(data?.totalRevenue || 0).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}`}
                icon={DollarSign}
                isLoading={isPending}
              />
              <KpiCard
                title="Average Order Value"
                value={`$${(data?.averageOrderValue || 0).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}`}
                icon={ShoppingBag}
                isLoading={isPending}
              />
              <KpiCard
                title="Top Product Sales"
                value={(data?.topSellingProducts[0]?.totalSales || 0).toLocaleString('en-US')}
                icon={Package}
                change={data?.topSellingProducts[0]?.name}
                isLoading={isPending}
              />
               <KpiCard
                title="Total Customers"
                value={(data?.totalCustomers || 0).toLocaleString('en-US')}
                icon={Users}
                change="in selected period"
                isLoading={isPending}
              />
            </div>

            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Sales Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <SalesChart data={data?.salesByDay || []} isLoading={isPending} />
                    </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Top Selling Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <TopProductsTable data={data?.topSellingProducts || []} isLoading={isPending} />
                    </CardContent>
                </Card>
            </div>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Map className="h-5 w-5" />
                            Sales by Region
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <SalesPieChart data={data?.salesByRegion || []} nameKey="region" dataKey="totalSales" isLoading={isPending} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardList className="h-5 w-5" />
                            Sales by Category
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <SalesPieChart data={data?.salesByCategory || []} nameKey="category" dataKey="totalSales" isLoading={isPending} />
                    </CardContent>
                </Card>
            </div>
            <div className="mt-8">
                 <Card>
                    <CardHeader>
                        <CardTitle>Top Customers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <TopCustomersTable data={data?.topCustomers || []} isLoading={isPending} />
                    </CardContent>
                </Card>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
