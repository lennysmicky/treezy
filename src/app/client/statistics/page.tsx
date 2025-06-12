
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockTrees, mockSpecies } from '@/lib/mockData';
import type { Tree, Species, TreeNote, HealthStatus } from '@/types/plant';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, ClipboardList, CheckCircle } from 'lucide-react';
import { useMemo } from 'react';
import { HealthStatus as HealthStatusEnum } from '@/types/plant';


export default function ClientStatisticsPage() {
  const { user, loading: authLoading } = useAuth();

  const userTrees = useMemo(() => {
    if (!user) return [];
    return mockTrees.filter(tree => tree.userId === user.id);
  }, [user]);

  const growthNotes = useMemo(() => {
    const notes: Array<{ treeName: string; noteText: string; noteDate: string; treeId: string }> = [];
    userTrees.forEach(tree => {
      tree.notes?.forEach(note => {
        if (note.text.toLowerCase().includes('growth') || note.text.toLowerCase().includes('grew')) {
          notes.push({ treeName: tree.name, noteText: note.text, noteDate: note.createdAt, treeId: tree.id });
        }
      });
    });
    return notes.sort((a, b) => new Date(b.noteDate).getTime() - new Date(a.noteDate).getTime());
  }, [userTrees]);

  const healthBySpeciesData = useMemo(() => {
    const speciesHealth: Record<string, Record<HealthStatus, number>> = {};
    userTrees.forEach(tree => {
      const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
      const speciesName = speciesInfo?.commonName || tree.species;
      if (!speciesHealth[speciesName]) {
        speciesHealth[speciesName] = { 
            [HealthStatusEnum.Healthy]: 0, 
            [HealthStatusEnum.RequiresAttention]: 0, 
            [HealthStatusEnum.Diseased]: 0, 
            [HealthStatusEnum.Unknown]: 0 
        };
      }
      const status = tree.healthStatus || HealthStatusEnum.Unknown;
      speciesHealth[speciesName][status]++;
    });

    return Object.entries(speciesHealth).map(([name, counts]) => ({
      name,
      ...counts,
    }));
  }, [userTrees]);

  const healthColors: Record<HealthStatus, string> = {
    [HealthStatusEnum.Healthy]: 'hsl(var(--chart-1))',
    [HealthStatusEnum.RequiresAttention]: 'hsl(var(--chart-4))',
    [HealthStatusEnum.Diseased]: 'hsl(var(--chart-5))',
    [HealthStatusEnum.Unknown]: 'hsl(var(--muted))',
  };

  const maintenanceKeywords = ['pruned', 'fertilized', 'treated', 'watered', 'checked', 'inspected', 'mulched', 'taillé', 'fertilisé', 'traité', 'arrosé', 'inspecté'];
  const maintenanceActivities = useMemo(() => {
    const activities: Array<{ treeName: string; activity: string; date: string; treeId: string }> = [];
    userTrees.forEach(tree => {
      tree.notes?.forEach(note => {
        if (maintenanceKeywords.some(keyword => note.text.toLowerCase().includes(keyword))) {
          activities.push({ treeName: tree.name, activity: note.text, date: note.createdAt, treeId: tree.id });
        }
      });
    });
    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [userTrees]);

  if (authLoading) return <div className="text-center py-10">Loading statistics...</div>;
  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to view statistics.</p>
        <Button asChild><Link href="/auth/login">Login</Link></Button>
      </div>
    );
  }

  if (userTrees.length === 0) {
    return (
      <div className="space-y-8 text-center py-10">
        <h1 className="text-3xl font-bold font-headline">My Tree Statistics</h1>
        <p className="text-muted-foreground mt-4">You haven't added any trees yet. Add some trees to see statistics.</p>
        <Button asChild className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/client/trees/add">Add Your First Tree</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">My Tree Statistics</h1>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><TrendingUp className="text-primary h-6 w-6" /> Observations de Croissance</CardTitle>
          <CardDescription>Notes récentes relatives à la croissance de vos arbres.</CardDescription>
        </CardHeader>
        <CardContent>
          {growthNotes.length > 0 ? (
            <ul className="space-y-3 max-h-80 overflow-y-auto p-1">
              {growthNotes.map((item, index) => (
                <li key={index} className="p-3 border rounded-md bg-card hover:shadow-md transition-shadow">
                  <p className="font-semibold"><Link href={`/client/trees/${item.treeId}`} className="text-primary hover:underline">{item.treeName}</Link></p>
                  <p className="text-sm text-muted-foreground italic">"{item.noteText}"</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(item.noteDate).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted-foreground py-4 text-center">Aucune note relative à la croissance trouvée.</p>}
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><CheckCircle className="text-primary h-6 w-6" /> Santé par Espèce</CardTitle>
          <CardDescription>Répartition de l'état de santé pour chaque espèce d'arbre que vous suivez.</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px] pt-6">
          {healthBySpeciesData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthBySpeciesData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={120} interval={0} tick={{fontSize: 12}}/>
                <Tooltip />
                <Legend wrapperStyle={{fontSize: "12px"}}/>
                <Bar dataKey={HealthStatusEnum.Healthy} stackId="a" fill={healthColors[HealthStatusEnum.Healthy]} name="Sain" />
                <Bar dataKey={HealthStatusEnum.RequiresAttention} stackId="a" fill={healthColors[HealthStatusEnum.RequiresAttention]} name="Nécessite Attention" />
                <Bar dataKey={HealthStatusEnum.Diseased} stackId="a" fill={healthColors[HealthStatusEnum.Diseased]} name="Malade" />
                <Bar dataKey={HealthStatusEnum.Unknown} stackId="a" fill={healthColors[HealthStatusEnum.Unknown]} name="Inconnu" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-muted-foreground py-4 text-center">Aucune donnée d'espèce à afficher.</p>}
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><ClipboardList className="text-primary h-6 w-6" /> Journal de Maintenance</CardTitle>
          <CardDescription>Activités de maintenance récentes déduites de vos notes.</CardDescription>
        </CardHeader>
        <CardContent>
          {maintenanceActivities.length > 0 ? (
            <ul className="space-y-3 max-h-80 overflow-y-auto p-1">
              {maintenanceActivities.map((item, index) => (
                <li key={index} className="p-3 border rounded-md bg-card hover:shadow-md transition-shadow">
                  <p className="font-semibold"><Link href={`/client/trees/${item.treeId}`} className="text-primary hover:underline">{item.treeName}</Link></p>
                  <p className="text-sm text-muted-foreground italic">"{item.activity}"</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(item.date).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted-foreground py-4 text-center">Aucune note relative à la maintenance trouvée. Essayez d'ajouter des notes avec des mots-clés comme 'taillé', 'fertilisé', 'arrosé'.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

