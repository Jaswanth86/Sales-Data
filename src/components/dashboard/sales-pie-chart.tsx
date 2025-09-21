'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { Pie, PieChart, ResponsiveContainer, Cell, Legend, Tooltip } from 'recharts';

interface SalesPieChartProps {
    data: { [key: string]: string | number }[];
    nameKey: string;
    dataKey: string;
    isLoading?: boolean;
}

const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
];

export function SalesPieChart({ data, nameKey, dataKey, isLoading }: SalesPieChartProps) {
    if (isLoading) {
        return <Skeleton className="h-[250px] w-full" />;
    }

    if (!data || data.length === 0) {
        return <div className="flex items-center justify-center h-[250px] text-muted-foreground">No data for this period.</div>;
    }

    return (
        <ResponsiveContainer width="100%" height={250}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey={dataKey}
                    nameKey={nameKey}
                    stroke="hsl(var(--background))"
                    
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip
                    cursor={{ fill: 'hsl(var(--accent))', opacity: 0.3 }}
                    contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Legend iconSize={10} />
            </PieChart>
        </ResponsiveContainer>
    );
}
