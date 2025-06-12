import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Edit, Trash2, Eye } from 'lucide-react';
import { mockTrees, mockSpecies } from '@/lib/mockData'; // Using client mock data for now
import Link from 'next/link';

export default function AdminTreesPage() {
  // In a real app, fetch all trees, not just mock data
  const allTrees = mockTrees; 

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold font-headline">All Trees Management</h1>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search all trees..." className="pl-8 w-full md:w-[250px]" />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
        </div>
      </div>
      
      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Species</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Health Status</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allTrees.map((tree) => {
              const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
              return (
                <TableRow key={tree.id}>
                  <TableCell className="font-medium">{tree.name}</TableCell>
                  <TableCell>{speciesInfo?.commonName || tree.species}</TableCell>
                  <TableCell>{tree.userId}</TableCell>
                  <TableCell>
                    <Badge variant={
                        tree.healthStatus === 'Healthy' ? 'default' : 
                        tree.healthStatus === 'Diseased' ? 'destructive' : 'secondary'}
                        className={tree.healthStatus === 'Healthy' ? 'bg-green-500 hover:bg-green-600 text-white' : ''}
                    >
                      {tree.healthStatus || 'Unknown'}
                    </Badge>
                  </TableCell>
                  <TableCell>{tree.location.address || `${tree.location.latitude.toFixed(2)}, ${tree.location.longitude.toFixed(2)}`}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" asChild title="View Tree">
                      {/* Link to a generic tree view, or admin specific if it exists */}
                      <Link href={`/client/trees/${tree.id}`}> 
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon" title="Edit Tree (Admin)">
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" title="Delete Tree">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {/* Add pagination controls here if needed */}
    </div>
  );
}
