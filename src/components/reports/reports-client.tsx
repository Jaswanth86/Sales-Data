'use client';

import React from 'react';
import Link from 'next/link';
import {
  History,
  LayoutDashboard,
  ShoppingBag,
  Users,
} from 'lucide-react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ReportsClient() {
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
                <SidebarMenuButton>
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
                <SidebarMenuButton isActive>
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
              <h1 className="font-semibold text-lg">Reports History</h1>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-8 overflow-auto">
             <Card>
                <CardHeader>
                    <CardTitle>Previously Generated Reports</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>A table of historical reports will be displayed here.</p>
                </CardContent>
            </Card>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
