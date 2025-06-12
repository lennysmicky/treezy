
'use client';

import { useAuth } from '@/hooks/useAuth';
import { mockTrees, mockSpecies } from '@/lib/mockData';
import type { Tree, HealthStatus } from '@/types/plant';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Leaf, AlertTriangle, ShieldCheck, PlusCircle, ListTree, Settings } from 'lucide-react';
import Image from 'next/image';
import { useMemo } from 'react';

export default function ClientDashboardPage() {
  const { user, loading } = useAuth();

  // Call all useMemo hooks unconditionally before any conditional returns.
  // The logic within useMemo callbacks will handle cases where `user` might be null.
  const userTrees = useMemo(() => {
    if (!user) return [];
    return mockTrees.filter(tree => tree.userId === user.id);
  }, [user]);
  
  const totalTrees = userTrees.length;

  const healthyTrees = useMemo(() => userTrees.filter(tree => tree.healthStatus === 'Healthy').length, [userTrees]);
  const attentionTrees = useMemo(() => userTrees.filter(tree => tree.healthStatus === 'Requires Attention').length, [userTrees]);
  const diseasedTrees = useMemo(() => userTrees.filter(tree => tree.healthStatus === 'Diseased').length, [userTrees]);

  const healthData = useMemo(() => [
    { name: 'Healthy', count: healthyTrees, fill: 'hsl(var(--chart-1))' },
    { name: 'Needs Attention', count: attentionTrees, fill: 'hsl(var(--chart-4))' },
    { name: 'Diseased', count: diseasedTrees, fill: 'hsl(var(--chart-5))' },
  ], [healthyTrees, attentionTrees, diseasedTrees]);

  const speciesData = useMemo(() => {
    const speciesCounts = userTrees.reduce((acc, tree) => {
      const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
      const speciesName = speciesInfo ? speciesInfo.commonName : tree.species;
      acc[speciesName] = (acc[speciesName] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(speciesCounts).map(([name, count], index) => ({
      name,
      count,
      fill: `hsl(var(--chart-${(index % 5) + 1}))`
    }));
  }, [userTrees]);

  const recentTrees = useMemo(() => 
    [...userTrees].sort((a,b) => new Date(b.lastCheckedAt || 0).getTime() - new Date(a.lastCheckedAt || 0).getTime()).slice(0,3)
  , [userTrees]);

  // Conditional rendering based on loading state or user existence
  if (loading) {
    return <div className="text-center py-10">Loading dashboard...</div>;
  }

  if (!user) {
    // This should ideally be handled by a layout or middleware redirecting to login
    return <div className="text-center py-10">Please log in to view your dashboard.</div>;
  }

  // Render the main dashboard content if not loading and user exists
  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row justify-between items-center gap-4 p-6 bg-card rounded-lg shadow">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome back, {user.name || user.email}!</h1>
          <p className="text-muted-foreground">Here&apos;s an overview of your arboreal collection.</p>
        </div>
        <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href="/client/trees/add" className="flex items-center gap-2">
            <PlusCircle size={20} /> Add New Tree
          </Link>
        </Button>
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Leaf className="text-primary" />} title="Total Trees" value={totalTrees.toString()} />
        <StatCard icon={<ShieldCheck className="text-green-500" />} title="Healthy" value={healthyTrees.toString()} />
        <StatCard icon={<AlertTriangle className="text-yellow-500" />} title="Needs Attention" value={attentionTrees.toString()} />
        <StatCard icon={<AlertTriangle className="text-red-500" />} title="Diseased" value={diseasedTrees.toString()} />
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Tree Health Overview</CardTitle>
            <CardDescription>Distribution of your trees by health status.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {totalTrees > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={healthData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {healthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-center pt-10">No trees tracked yet. Add a tree to see health data.</p>}
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Species Distribution</CardTitle>
            <CardDescription>Breakdown of your trees by common species name.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
           {totalTrees > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speciesData} layout="vertical" margin={{ right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={100} interval={0} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Number of Trees">
                  {speciesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-center pt-10">No trees tracked yet. Add a tree to see species data.</p>}
          </CardContent>
        </Card>
      </section>
      
      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">Recently Checked Trees</h2>
        {recentTrees.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentTrees.map(tree => {
            const speciesDetails = mockSpecies.find(s => s.scientificName === tree.species);
            return (
              <Card key={tree.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  {speciesDetails?.imageUrl && 
                    <div className="relative h-40 w-full mb-2 rounded-md overflow-hidden">
                       <Image src={speciesDetails.imageUrl} alt={tree.name} layout="fill" objectFit="cover" data-ai-hint={`${speciesDetails.commonName} tree`} />
                    </div>
                  }
                  <CardTitle className="font-headline">{tree.name}</CardTitle>
                  <CardDescription>{speciesDetails?.commonName || tree.species} - {tree.healthStatus}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Last checked: {new Date(tree.lastCheckedAt || Date.now()).toLocaleDateString()}</p>
                  <Button variant="link" asChild className="p-0 h-auto mt-2 text-primary">
                    <Link href={`/client/trees/${tree.id}`}>View Details</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
        ) : (
          <p className="text-muted-foreground">No trees have been checked recently.</p>
        )}
      </section>

      <section className="text-center py-6">
        <div className="space-x-4">
            <Button variant="outline" asChild>
                <Link href="/client/trees" className="flex items-center gap-2">
                    <ListTree size={18}/> View All Trees
                </Link>
            </Button>
            <Button variant="outline" asChild>
                <Link href="/client/settings" className="flex items-center gap-2">
                    <Settings size={18}/> Account Settings
                </Link>
            </Button>
        </div>
      </section>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
}

function StatCard({ icon, title, value }: StatCardProps) {
  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium font-headline">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
