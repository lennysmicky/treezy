import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { mockSpecies } from '@/lib/mockData'; // For pre-filling form (example)

export default function AdminEditSpeciesPage({ params }: { params: { id: string } }) {
  const species = mockSpecies.find(s => s.id === params.id); // Example: find species to edit

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" asChild>
            <Link href="/admin/species">
                <ArrowLeft className="h-4 w-4"/>
            </Link>
         </Button>
         <h1 className="text-2xl font-bold font-headline">Edit Species: {species?.commonName || params.id}</h1>
      </div>
      
      {species ? (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Update Species Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="commonName">Common Name</Label>
              <Input id="commonName" defaultValue={species.commonName} />
            </div>
            <div>
              <Label htmlFor="scientificName">Scientific Name</Label>
              <Input id="scientificName" defaultValue={species.scientificName} />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" defaultValue={species.description} />
            </div>
            <div>
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input id="imageUrl" defaultValue={species.imageUrl} />
            </div>
            {/* Add fields for care tips */}
            <div>
                <Label htmlFor="careTipsWatering">Care Tips: Watering</Label>
                <Textarea id="careTipsWatering" defaultValue={species.careTips?.watering} />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Update Species</Button>
          </CardFooter>
        </Card>
      ) : (
        <p className="text-destructive">Species with ID: <strong>{params.id}</strong> not found.</p>
      )}
    </div>
  );
}
