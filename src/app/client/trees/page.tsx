'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import TreeCard from '@/components/client/TreeCard';
import { mockTrees } from '@/lib/mockData';
import type { Tree } from '@/types/plant';
import { useAuth } from '@/hooks/useAuth';
import { PlusCircle, Search, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"


export default function TreesListPage() {
  const { user, loading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTrees, setFilteredTrees] = useState<Tree[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterSpecies, setFilterSpecies] = useState<string>("all");
  const [filterHealth, setFilterHealth] = useState<string>("all");

  useEffect(() => {
    if (!authLoading && user) {
      const userTrees = mockTrees.filter(tree => tree.userId === user.id);
      let trees = userTrees;
      if (searchTerm) {
        trees = trees.filter(tree =>
          tree.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tree.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tree.location.address?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      if (filterSpecies !== "all") {
        trees = trees.filter(tree => tree.species === filterSpecies);
      }
      if (filterHealth !== "all") {
        trees = trees.filter(tree => tree.healthStatus === filterHealth);
      }
      setFilteredTrees(trees);
      setIsLoading(false);
    } else if (!authLoading && !user) {
      // Handle case where user is not logged in, redirect or show message
      setIsLoading(false);
      setFilteredTrees([]); // Or redirect
    }
  }, [searchTerm, user, authLoading, filterSpecies, filterHealth]);
  
  const uniqueSpecies = Array.from(new Set(mockTrees.filter(t => t.userId === user?.id).map(t => t.species)));
  const healthStatuses = Array.from(new Set(mockTrees.filter(t => t.userId === user?.id).map(t => t.healthStatus))).filter(Boolean);


  if (authLoading || isLoading) {
    return <div className="text-center py-10">Loading your grove...</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to manage your trees.</p>
        <Button asChild>
          <Link href="/auth/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row justify-between items-center gap-4 p-6 bg-card rounded-lg shadow">
        <div>
          <h1 className="text-3xl font-bold font-headline">Your Trees</h1>
          <p className="text-muted-foreground">Browse, search, and manage your tracked trees.</p>
        </div>
        <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href="/client/trees/add" className="flex items-center gap-2">
            <PlusCircle size={20}/> Add New Tree
          </Link>
        </Button>
      </section>

      <section className="space-y-4 p-4 border rounded-lg shadow bg-card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search trees by name, species, or location..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={filterSpecies} onValueChange={setFilterSpecies}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filter by species" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Species</SelectItem>
                {uniqueSpecies.map(species => (
                  <SelectItem key={species} value={species}>{species}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterHealth} onValueChange={setFilterHealth}>
              <SelectTrigger className="w-full md:w-[180px]">
                 <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filter by health" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Health Statuses</SelectItem>
                {healthStatuses.map(status => (
                  <SelectItem key={status} value={status!}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {filteredTrees.length > 0 ? (
        <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTrees.map(tree => (
            <TreeCard key={tree.id} tree={tree} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-card rounded-lg shadow">
          <p className="text-xl text-muted-foreground">
            {searchTerm || filterSpecies !== "all" || filterHealth !== "all" ? "No trees match your current filters." : "You haven't added any trees yet."}
          </p>
          {!searchTerm && filterSpecies === "all" && filterHealth === "all" && (
             <Button asChild className="mt-4">
                <Link href="/client/trees/add">Add Your First Tree</Link>
             </Button>
          )}
        </div>
      )}
    </div>
  );
}
