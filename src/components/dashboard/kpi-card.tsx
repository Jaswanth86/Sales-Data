'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const KpiCard = ({ 
    title, 
    value, 
    icon: Icon, 
    change, 
    isLoading 
}: { 
    title: string; 
    value: string; 
    icon: React.ElementType; 
    change?: string; 
    isLoading?: boolean; 
}) => (
    <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ) : (
                <>
                    <div className="text-2xl font-bold">{value}</div>
                    {change && <p className="text-xs text-muted-foreground">{change}</p>}
                </>
            )}
        </CardContent>
    </Card>
);
