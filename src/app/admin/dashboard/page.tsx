'use client';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Users, TreePine, ListChecks, BarChart3 } from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading admin dashboard...</p>;
  if (!user || !user.isAdmin) {
    return (
      <div className="text-center py-10">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
        <Button asChild className="mt-4"><Link href="/">Go to Homepage</Link></Button>
      </div>
    );
  }
  
  const stats = [
    { title: "Total Users", value: "125", icon: <Users className="w-6 h-6 text-primary" />, href: "/admin/users" },
    { title: "Total Trees Tracked", value: "876", icon: <TreePine className="w-6 h-6 text-primary" />, href: "/admin/trees" },
    { title: "Species Managed", value: "42", icon: <ListChecks className="w-6 h-6 text-primary" />, href: "/admin/species" },
    { title: "Pending Reports", value: "3", icon: <BarChart3 className="w-6 h-6 text-primary" />, href: "/admin/reports" }, // Assuming admin/reports route
  ];


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
      <p className="text-muted-foreground">Overview of the Arboreal Vista platform.</p>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <Card key={stat.title} className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-headline">{stat.title}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <Button variant="link" asChild className="p-0 h-auto text-xs text-muted-foreground">
                <Link href={stat.href}>View Details</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Recent Activity</CardTitle>
            <CardDescription>Placeholder for recent platform activity.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2">
                <li>User 'john.doe@example.com' registered.</li>
                <li>New species 'Ginkgo Biloba' added.</li>
                <li>Tree 'Majestic Redwood' updated by admin.</li>
                <li>Report generated for 'Central Park Conservation'.</li>
            </ul>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Quick Links</CardTitle>
             <CardDescription>Navigate to key admin sections.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Button variant="outline" asChild><Link href="/admin/users">Manage Users</Link></Button>
            <Button variant="outline" asChild><Link href="/admin/trees">Manage Trees</Link></Button>
            <Button variant="outline" asChild><Link href="/admin/species">Manage Species</Link></Button>
            <Button variant="outline" asChild><Link href="/admin/species/add">Add New Species</Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
