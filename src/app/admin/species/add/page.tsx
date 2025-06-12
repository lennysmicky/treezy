import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';

export default function AdminAddSpeciesPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" asChild>
            <Link href="/admin/species">
                <ArrowLeft className="h-4 w-4"/>
            </Link>
         </Button>
         <h1 className="text-2xl font-bold font-headline">Add New Species</h1>
        </div>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">Species Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="commonName">Common Name</Label>
            <Input id="commonName" placeholder="e.g., English Oak" />
          </div>
          <div>
            <Label htmlFor="scientificName">Scientific Name</Label>
            <Input id="scientificName" placeholder="e.g., Quercus robur" />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Brief description of the species..." />
          </div>
          <div>
            <Label htmlFor="imageUrl">Image URL (Optional)</Label>
            <Input id="imageUrl" placeholder="https://example.com/image.png" />
          </div>
          {/* Add fields for care tips if needed */}
           <div>
            <Label htmlFor="careTipsWatering">Care Tips: Watering</Label>
            <Textarea id="careTipsWatering" placeholder="e.g., Water deeply once a week..." />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Save Species</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
