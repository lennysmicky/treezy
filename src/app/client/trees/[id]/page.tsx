
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { mockTrees, mockSpecies, TreeImageWithHint } from '@/lib/mockData';
import type { Tree, Species, TreeNote, TreeImage as TreeImageType } from '@/types/plant';
import { useAuth } from '@/hooks/useAuth';
import NotesSection from '@/components/client/NotesSection';
import DiagnosisForm from '@/components/client/DiagnosisForm';
// import MapComponent from '@/components/common/MapComponent'; // Removed static import
import { ArrowLeft, Edit3, MapPin, Leaf, CalendarDays, Info, ShieldCheck, AlertTriangle, Camera, MessageSquareText, BrainCircuit } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const MapComponentWithNoSSR = dynamic(() => import('@/components/common/MapComponent'), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-[256px]" />
});

// This would be an API call in a real app
const getTreeById = async (id: string, userId: string): Promise<Tree | undefined> => {
  await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay
  // Find a mutable copy from mockTrees if it's being updated, otherwise a new object.
  const tree = mockTrees.find(t => t.id === id && t.userId === userId);
  return tree ? { ...tree } : undefined; // Return a copy to avoid direct state mutation issues if needed elsewhere
};

const getSpeciesByName = (name: string): Species | undefined => {
  return mockSpecies.find(s => s.scientificName === name || s.commonName === name);
}

export default function TreeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tree, setTree] = useState<Tree | null>(null);
  const [speciesInfo, setSpeciesInfo] = useState<Species | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const treeId = typeof params.id === 'string' ? params.id : undefined;

  useEffect(() => {
    if (treeId && user) {
      setIsLoading(true);
      getTreeById(treeId, user.id).then(fetchedTree => {
        if (fetchedTree) {
          setTree(fetchedTree);
          const spInfo = getSpeciesByName(fetchedTree.species);
          if (spInfo) setSpeciesInfo(spInfo);
        } else {
          toast({ title: "Not Found", description: "Tree not found or you don't have access.", variant: "destructive" });
          router.push('/client/trees'); 
        }
        setIsLoading(false);
      });
    } else if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [treeId, user, authLoading, router, toast]);

  const handleAddNote = (text: string) => {
    if (tree && user) {
      const newNote: TreeNote = { id: Date.now().toString(), text, createdAt: new Date().toISOString() };
      
      // Update local state for immediate UI feedback
      const updatedNotesForState = [newNote, ...(tree.notes || [])].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setTree(prevTree => prevTree ? { ...prevTree, notes: updatedNotesForState } : null);

      // Update mockTrees for session "persistence"
      const treeIndex = mockTrees.findIndex(t => t.id === tree.id && t.userId === user.id);
      if (treeIndex !== -1) {
        const existingNotes = mockTrees[treeIndex].notes || [];
        mockTrees[treeIndex].notes = [newNote, ...existingNotes].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        console.log("Note added to mockTrees for tree:", tree.id);
         toast({ title: "Note Added", description: "Your note has been saved for this session." });
      } else {
         console.error("Failed to find tree in mockTrees to save note.");
         toast({ title: "Error", description: "Could not save note to mock data.", variant: "destructive" });
      }
    }
  };

  if (isLoading || authLoading) {
    return <div className="text-center py-10">Loading tree details...</div>;
  }

  if (!tree) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-semibold mb-4">Tree Not Found</h2>
        <p className="text-muted-foreground mb-4">The tree you are looking for does not exist or you do not have permission to view it.</p>
        <Button asChild>
          <Link href="/client/trees">Back to My Trees</Link>
        </Button>
      </div>
    );
  }
  
  const healthStatusIcons: Record<string, React.ReactNode> = {
    "Healthy": <ShieldCheck className="w-5 h-5 text-green-500" />,
    "Requires Attention": <AlertTriangle className="w-5 h-5 text-yellow-500" />,
    "Diseased": <AlertTriangle className="w-5 h-5 text-red-500" />,
    "Unknown": <Info className="w-5 h-5 text-gray-500" />,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" asChild>
              <Link href="/client/trees">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Back to Trees</span>
              </Link>
            </Button>
            <h1 className="text-4xl font-bold font-headline">{tree.name}</h1>
        </div>
        <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href={`/client/trees/${tree.id}/edit`} className="flex items-center gap-2">
            <Edit3 size={18} /> Edit Tree
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-2"><Info size={16}/>Overview</TabsTrigger>
          <TabsTrigger value="gallery" className="flex items-center gap-2"><Camera size={16}/>Gallery</TabsTrigger>
          <TabsTrigger value="notes" className="flex items-center gap-2"><MessageSquareText size={16}/>Notes</TabsTrigger>
          <TabsTrigger value="diagnosis" className="flex items-center gap-2"><BrainCircuit size={16}/>AI Diagnosis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl">Tree Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-foreground/90">
                  <p className="flex items-center"><Leaf className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>Species:</strong> {speciesInfo?.commonName || tree.species} <em>({tree.species})</em></p>
                  {tree.age && <p className="flex items-center"><CalendarDays className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>Age:</strong> {tree.age} years</p>}
                  {tree.healthStatus && (
                    <p className="flex items-center">
                      {healthStatusIcons[tree.healthStatus] || <Info className="w-5 h-5 mr-2 text-gray-500 shrink-0" />}
                      <strong className="ml-2">Health Status:</strong> {tree.healthStatus}
                    </p>
                  )}
                  {tree.plantedAt && <p className="flex items-center"><CalendarDays className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>Planted:</strong> {new Date(tree.plantedAt).toLocaleDateString()}</p>}
                  {tree.lastCheckedAt && <p className="flex items-center"><CalendarDays className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>Last Checked:</strong> {new Date(tree.lastCheckedAt).toLocaleDateString()}</p>}
                  {tree.description && (
                    <div>
                      <strong className="flex items-center"><Info className="w-5 h-5 mr-2 text-primary shrink-0" />Description:</strong>
                      <p className="ml-7 text-sm text-muted-foreground">{tree.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
              {speciesInfo?.careTips && (
                 <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle className="font-headline">General Care Tips for {speciesInfo.commonName}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        {Object.entries(speciesInfo.careTips).map(([key, value]) => value && (
                            <p key={key}><strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong> {value}</p>
                        ))}
                    </CardContent>
                 </Card>
              )}
            </div>
            <div className="space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="font-headline flex items-center"><MapPin className="w-5 h-5 mr-2 text-primary"/>Location</CardTitle>
                  {tree.location.address && <CardDescription>{tree.location.address}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <p className="text-sm">Lat: {tree.location.latitude.toFixed(6)}, Lon: {tree.location.longitude.toFixed(6)}</p>
                  <div className="mt-3 rounded-md overflow-hidden">
                     <MapComponentWithNoSSR 
                        trees={[tree]} 
                        center={tree.location} 
                        zoom={15} 
                        containerStyle={{ width: '100%', height: '256px' }}
                      />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="gallery">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline flex items-center"><Camera className="mr-2 h-5 w-5 text-primary"/>Image Gallery</CardTitle>
              <CardDescription>Visual records of your tree.</CardDescription>
            </CardHeader>
            <CardContent>
              {tree.images && tree.images.length > 0 ? (
                <ScrollArea className="h-[500px] pr-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {tree.images.map(image => {
                    const img = image as TreeImageWithHint;
                    return (
                      <Card key={img.id} className="overflow-hidden">
                        <div className="relative aspect-video">
                           <Image src={img.url} alt={img.caption || tree.name || 'Tree image'} layout="fill" objectFit="cover" data-ai-hint={img.dataAiHint || 'tree detail'}/>
                        </div>
                        <CardFooter className="p-3 text-sm bg-muted/50">
                          {img.caption && <p className="truncate" title={img.caption}>{img.caption}</p>}
                          <p className="text-xs text-muted-foreground ml-auto whitespace-nowrap">{new Date(img.uploadedAt).toLocaleDateString()}</p>
                        </CardFooter>
                      </Card>
                    );
                  })}
                </div>
                </ScrollArea>
              ) : (
                <p className="text-muted-foreground text-center py-4">No images uploaded for this tree yet.</p>
              )}
               <div className="mt-6 text-center">
                    <Button variant="outline" asChild>
                        <Link href={`/client/trees/${tree.id}/edit#images`}>
                            <Camera className="mr-2 h-4 w-4"/> Manage Images
                        </Link>
                    </Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <NotesSection notes={tree.notes || []} onAddNote={handleAddNote} />
        </TabsContent>

        <TabsContent value="diagnosis">
          <DiagnosisForm treeName={tree.name} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
