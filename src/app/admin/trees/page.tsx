
'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Edit, Trash2, Eye, ArrowLeft } from 'lucide-react';
import { mockTrees as mockTreesData, mockSpecies } from '@/lib/mockData'; 
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import type { HealthStatus } from '@/types/plant';
import { useState, useEffect, useCallback } from 'react';

const translations = {
  en: {
    pageTitle: "All Trees Management",
    searchPlaceholder: "Search trees by name, species, or location...",
    filterButton: "Filter",
    headerName: "Name",
    headerSpecies: "Species",
    headerUserId: "User ID",
    headerHealthStatus: "Health Status",
    headerLocation: "Location",
    headerActions: "Actions",
    healthStatusHealthy: "Healthy",
    healthStatusDiseased: "Diseased",
    healthStatusRequiresAttention: "Requires Attention",
    healthStatusUnknown: "Unknown",
    viewTreeTitle: "View Tree",
    editTreeTitle: "Edit Tree (Admin)",
    deleteTreeTitle: "Delete Tree",
    backToAdminDashboard: "Back to Admin Dashboard",
    noTreesFound: "No trees match your search.",
  },
  fr: {
    pageTitle: "Gestion de Tous les Arbres",
    searchPlaceholder: "Rechercher des arbres par nom, espèce ou lieu...",
    filterButton: "Filtrer",
    headerName: "Nom",
    headerSpecies: "Espèce",
    headerUserId: "ID Utilisateur",
    headerHealthStatus: "État de Santé",
    headerLocation: "Emplacement",
    headerActions: "Actions",
    healthStatusHealthy: "Sain",
    healthStatusDiseased: "Malade",
    healthStatusRequiresAttention: "Nécessite Attention",
    healthStatusUnknown: "Inconnu",
    viewTreeTitle: "Voir l'Arbre",
    editTreeTitle: "Modifier l'Arbre (Admin)",
    deleteTreeTitle: "Supprimer l'Arbre",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
    noTreesFound: "Aucun arbre ne correspond à votre recherche.",
  }
};

export default function AdminTreesPage() {
  const { language } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTrees, setFilteredTrees] = useState(mockTreesData);

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const newFilteredTrees = mockTreesData.filter(tree => {
      const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
      const speciesCommonName = speciesInfo?.commonName.toLowerCase() || '';
      const speciesScientificName = tree.species.toLowerCase();
      const locationAddress = tree.location.address?.toLowerCase() || '';

      return (
        tree.name.toLowerCase().includes(lowercasedFilter) ||
        speciesCommonName.includes(lowercasedFilter) ||
        speciesScientificName.includes(lowercasedFilter) ||
        locationAddress.includes(lowercasedFilter)
      );
    });
    setFilteredTrees(newFilteredTrees);
  }, [searchTerm]);

  const getHealthStatusText = useCallback((status?: HealthStatus): string => {
    if (!status) return t('healthStatusUnknown');
    switch (status) {
      case 'Healthy': return t('healthStatusHealthy');
      case 'Diseased': return t('healthStatusDiseased');
      case 'Requires Attention': return t('healthStatusRequiresAttention');
      default: return t('healthStatusUnknown');
    }
  }, [t]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/admin/dashboard">
                    <ArrowLeft className="h-4 w-4"/>
                    <span className="sr-only">{t('backToAdminDashboard')}</span>
                </Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline">{t('pageTitle')}</h1>
        </div>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder={t('searchPlaceholder')} 
              className="pl-8 w-full md:w-[300px]" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" /> {t('filterButton')}
          </Button>
        </div>
      </div>
      
      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('headerName')}</TableHead>
              <TableHead>{t('headerSpecies')}</TableHead>
              <TableHead>{t('headerUserId')}</TableHead>
              <TableHead>{t('headerHealthStatus')}</TableHead>
              <TableHead>{t('headerLocation')}</TableHead>
              <TableHead className="text-right">{t('headerActions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTrees.length > 0 ? (
              filteredTrees.map((tree) => {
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
                        {getHealthStatusText(tree.healthStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell>{tree.location.address || `${tree.location.latitude.toFixed(2)}, ${tree.location.longitude.toFixed(2)}`}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" asChild title={t('viewTreeTitle')}>
                        <Link href={`/client/trees/${tree.id}`}> 
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" title={t('editTreeTitle')}>
                          <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" title={t('deleteTreeTitle')}>
                          <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">{t('noTreesFound')}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
