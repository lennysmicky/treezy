import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function AdminUserDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="space-y-6">
        <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" asChild>
            <Link href="/admin/users">
                <ArrowLeft className="h-4 w-4"/>
            </Link>
         </Button>
         <h1 className="text-2xl font-bold font-headline">Admin User Detail: {params.id}</h1>
        </div>
      <p className="text-muted-foreground">This is a placeholder for the admin user detail page.</p>
      <p>Details for user with ID: <strong>{params.id}</strong> would be displayed here, along with editing and management options.</p>
    </div>
  );
}
