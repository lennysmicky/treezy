'use client';

import { useState } from 'react';
import TreeForm, { type TreeFormData } from '@/components/client/TreeForm';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast'; // Shadcn toast
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { mockTrees } from '@/lib/mockData';
import type { Tree } from '@/types/plant';

// This would typically be a server action
async function saveTree(treeData: TreeFormData, userId: string) {
  console.log('Simulating save for tree:', treeData, 'for user:', userId);
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  const newTreeId = Date.now().toString();
  const newTree: Tree = {
    id: newTreeId,
    name: treeData.name,
    species: treeData.species,
    age: treeData.age,
    location: {
      latitude: treeData.latitude,
      longitude: treeData.longitude,
      address: treeData.address,
    },
    description: treeData.description,
    healthStatus: treeData.healthStatus,
    images: [], // New trees start with no images from this form
    notes: [],   // New trees start with no notes
    userId: userId,
    plantedAt: new Date().toISOString(), // Default plantedAt to now
    lastCheckedAt: new Date().toISOString(),
  };

  mockTrees.push(newTree);
  console.log("Tree added to mockTrees, current count:", mockTrees.length);

  return { success: true, treeId: newTreeId };
}

export default function AddTreePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: TreeFormData) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to add a tree.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const result = await saveTree(data, user.id);
      if (result.success) {
        toast({ title: "Tree Added!", description: `${data.name} has been successfully added to your collection.` });
        router.push(`/client/trees/${result.treeId}`);
      } else {
        throw new Error("Failed to save tree");
      }
    } catch (error) {
      toast({ title: "Save Failed", description: "Could not add the tree. Please try again.", variant: "destructive" });
      console.error("Failed to add tree:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to add a new tree.</p>
        <Button asChild>
          <Link href="/auth/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/client/trees">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to Trees</span>
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Add a New Tree</h1>
      </div>
      <p className="text-muted-foreground">
        Fill in the details below to add a new tree to your collection. Use the map to pinpoint its location or enter coordinates manually.
      </p>
      <TreeForm onSubmit={handleSubmit} isLoading={isLoading} submitButtonText="Add Tree" />
    </div>
  );
}
