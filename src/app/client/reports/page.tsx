
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { mockTrees, mockSpecies } from '@/lib/mockData';
import { Download, CalendarDays, Leaf, Activity } from 'lucide-react';
// import { DatePickerWithRange } from '@/components/ui/date-picker-with-range'; // Assuming this component exists or will be created
import { useState, useEffect, useMemo } from 'react';
import type { DateRange } from "react-day-picker"
import { Input } from '@/components/ui/input'; // Added missing Input import


// Helper to create a basic date picker if not using shadcn's advanced one
const BasicDatePicker: React.FC<{ date: Date | undefined, onDateChange: (date: Date | undefined) => void, placeholder: string}> = ({date, onDateChange, placeholder}) => {
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (value) {
          const newDate = new Date(value);
          if (!isNaN(newDate.getTime())) {
              onDateChange(newDate);
          } else {
              onDateChange(undefined);
          }
      } else {
          onDateChange(undefined);
      }
    };
    return <Input type="date" value={date ? date.toISOString().split('T')[0] : ''} onChange={handleDateChange} placeholder={placeholder} />;
}

export default function ClientReportsPage() {
  const { user, loading: authLoading } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  if (authLoading) {
    return <div className="text-center py-10">Loading reports...</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to view reports.</p>
        <Button asChild><Link href="/auth/login">Login</Link></Button>
      </div>
    );
  }

  const userTrees = useMemo(() => {
    if (!user) return [];
    return mockTrees.filter(tree => tree.userId === user.id);
  }, [user]);

  // Filter trees by date range if selected
  const filteredTrees = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return userTrees;
    return userTrees.filter(tree => {
        const plantedAt = tree.plantedAt ? new Date(tree.plantedAt) : null;
        return plantedAt && plantedAt >= dateRange.from! && plantedAt <= dateRange.to!;
      });
  }, [userTrees, dateRange]);


  const healthChartData = useMemo(() => {
    const healthData = filteredTrees.reduce((acc, tree) => {
      const status = tree.healthStatus || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(healthData).map(([name, count], index) => ({
      name,
      count,
      fill: `hsl(var(--chart-${(index % 5) + 1}))`
    }));
  }, [filteredTrees]);
  
  const speciesChartData = useMemo(() => {
    const speciesCounts = filteredTrees.reduce((acc, tree) => {
      const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
      const speciesName = speciesInfo ? speciesInfo.commonName : tree.species;
      acc[speciesName] = (acc[speciesName] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(speciesCounts).map(([name, count], index) => ({
      name,
      count,
      fill: `hsl(var(--chart-${(index % 5) + 1}))` // Ensure fill matches chart logic
    }));
  }, [filteredTrees]);


  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <CardTitle className="text-3xl font-headline">Tree Health & Activity Reports</CardTitle>
            <CardDescription>Visualize data about your tracked trees.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {/* Replace with DatePickerWithRange if available and configured */}
            {/* <DatePickerWithRange onDateChange={setDateRange} /> */}
            <div className="flex gap-2">
              <BasicDatePicker date={dateRange?.from} onDateChange={(d) => setDateRange(prev => ({...prev, from: d}))} placeholder="Start Date"/>
              <BasicDatePicker date={dateRange?.to} onDateChange={(d) => setDateRange(prev => ({...prev, to: d}))} placeholder="End Date"/>
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Download size={16} /> Export Report
            </Button>
          </div>
        </CardHeader>
      </Card>

      {filteredTrees.length > 0 ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <ReportChartCard title="Tree Health Distribution" icon={<Activity className="text-primary"/>}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={healthChartData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {healthChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ReportChartCard>

          <ReportChartCard title="Species Breakdown" icon={<Leaf className="text-primary"/>}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={speciesChartData} layout="vertical" margin={{ right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} interval={0} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Number of Trees">
                 {speciesChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ReportChartCard>
        </div>
      ) : (
        <Card className="shadow-md">
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground">
              {userTrees.length === 0 ? "No trees tracked yet. Add some trees to see reports." : "No trees match the selected date range."}
            </p>
            {userTrees.length === 0 && 
              <Button asChild className="mt-4"><Link href="/client/trees/add">Add Tree</Link></Button>
            }
          </CardContent>
        </Card>
      )}

      {/* More report sections can be added here, e.g., activity over time, growth tracking, etc. */}
       <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">More Reports Coming Soon!</CardTitle>
            <CardDescription>We are working on adding more detailed reports and analytics.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Future reports may include growth rate analysis, environmental impact summaries, and more.</p>
          </CardContent>
        </Card>
    </div>
  );
}

interface ReportChartCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const ReportChartCard: React.FC<ReportChartCardProps> = ({ title, icon, children }) => (
  <Card className="shadow-lg">
    <CardHeader>
      <CardTitle className="font-headline flex items-center text-xl">
        {icon} <span className="ml-2">{title}</span>
      </CardTitle>
    </CardHeader>
    <CardContent>
      {children}
    </CardContent>
  </Card>
);

// Dummy DatePickerWithRange component for now (already in file, just for context)
// const DatePickerWithRange: React.FC<{onDateChange:(range: DateRange | undefined) => void}> = ({onDateChange}) => {
// ... (rest of the component is the same)
// };
const DatePickerWithRangeComponent: React.FC<{onDateChange:(range: DateRange | undefined) => void}> = ({onDateChange}) => {
    const [from, setFrom] = useState<Date>();
    const [to, setTo] = useState<Date>();

    useEffect(() => {
        onDateChange({from, to});
    }, [from, to, onDateChange]);
    
    return (
        <div className="flex gap-2 items-center">
             <CalendarDays className="h-5 w-5 text-muted-foreground"/>
             <Input type="date" onChange={(e) => { const d = new Date(e.target.value); if(!isNaN(d.getTime())) setFrom(d); else setFrom(undefined); }} className="w-auto" placeholder="Start date"/>
             <span>-</span>
             <Input type="date" onChange={(e) => { const d = new Date(e.target.value); if(!isNaN(d.getTime())) setTo(d); else setTo(undefined); }} className="w-auto" placeholder="End date"/>
        </div>
    );
};

    