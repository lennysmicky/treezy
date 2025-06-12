import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockSpecies } from '@/lib/mockData';
import { Search, PlusCircle, Edit, Trash2 } from 'lucide-react';
import Image from 'next/image';

export default function AdminSpeciesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold font-headline">Species Management</h1>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search species..." className="pl-8 w-full md:w-[250px]" />
          </div>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/admin/species/add">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Species
            </Link>
          </Button>
        </div>
      </div>
      
      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Common Name</TableHead>
              <TableHead>Scientific Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockSpecies.map((species) => (
              <TableRow key={species.id}>
                <TableCell>
                  {species.imageUrl && (
                    <div className="w-12 h-12 rounded-md overflow-hidden relative border">
                        <Image src={species.imageUrl} alt={species.commonName} layout="fill" objectFit="cover" data-ai-hint={`${species.commonName} icon`} />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{species.commonName}</TableCell>
                <TableCell>{species.scientificName}</TableCell>
                <TableCell className="max-w-xs truncate">{species.description}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" asChild title="Edit Species">
                    <Link href={`/admin/species/${species.id}/edit`}>
                      <Edit className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" title="Delete Species">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {/* Add pagination controls here if needed */}
    </div>
  );
}
