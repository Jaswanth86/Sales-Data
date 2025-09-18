import { Skeleton } from "@/components/ui/skeleton";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarInset,
} from '@/components/ui/sidebar';
import { ShoppingBag, Package, Users } from "lucide-react";

export default function Loading() {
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
                            <div className="flex items-center gap-2 p-2"><Package className="h-4 w-4" /><Skeleton className="h-4 w-24" /></div>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <div className="flex items-center gap-2 p-2"><Users className="h-4 w-4" /><Skeleton className="h-4 w-24" /></div>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <div className="flex flex-col h-screen">
                    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6 sticky top-0 z-30">
                        <div className="flex-1">
                            <Skeleton className="h-6 w-32" />
                        </div>
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-10 w-[300px]" />
                            <Skeleton className="h-10 w-10" />
                        </div>
                    </header>

                    <main className="flex-1 p-4 md:p-8">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Skeleton className="h-28 rounded-lg" />
                            <Skeleton className="h-28 rounded-lg" />
                            <Skeleton className="h-28 rounded-lg" />
                            <Skeleton className="h-28 rounded-lg" />
                        </div>
                        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-7">
                            <Skeleton className="lg:col-span-4 h-[400px] rounded-lg" />
                            <Skeleton className="lg:col-span-3 h-[400px] rounded-lg" />
                        </div>
                    </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
