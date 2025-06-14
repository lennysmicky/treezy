
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockSpecies as mockSpeciesData } from '@/lib/mockData'; 
import { Search, PlusCircle, Edit, Trash2, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect, useCallback } from 'react';

const translations = {
  en: {
    pageTitle: "Species Management",
    searchPlaceholder: "Search species by name or description...",
    addSpeciesButton: "Add Species",
    headerImage: "Image",
    headerCommonName: "Common Name",
    headerScientificName: "Scientific Name",
    headerDescription: "Description",
    headerActions: "Actions",
    editSpeciesTitle: "Edit Species",
    deleteSpeciesTitle: "Delete Species",
    backToAdminDashboard: "Back to Admin Dashboard",
    noSpeciesFound: "No species match your search.",
  },
  fr: {
    pageTitle: "Gestion des Espèces",
    searchPlaceholder: "Rechercher des espèces par nom ou description...",
    addSpeciesButton: "Ajouter une Espèce",
    headerImage: "Image",
    headerCommonName: "Nom Commun",
    headerScientificName: "Nom Scientifique",
    headerDescription: "Description",
    headerActions: "Actions",
    editSpeciesTitle: "Modifier l'Espèce",
    deleteSpeciesTitle: "Supprimer l'Espèce",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
    noSpeciesFound: "Aucune espèce ne correspond à votre recherche.",
  }
};

export default function AdminSpeciesPage() {
  const { language } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredSpecies, setFilteredSpecies] = useState(mockSpeciesData);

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
    const newFilteredSpecies = mockSpeciesData.filter(species => {
      return (
        species.commonName.toLowerCase().includes(lowercasedFilter) ||
        species.scientificName.toLowerCase().includes(lowercasedFilter) ||
        (species.description && species.description.toLowerCase().includes(lowercasedFilter))
      );
    });
    setFilteredSpecies(newFilteredSpecies);
  }, [searchTerm]);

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
              className="pl-8 w-full md:w-[250px]" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/admin/species/add">
              <PlusCircle className="mr-2 h-4 w-4" /> {t('addSpeciesButton')}
            </Link>
          </Button>
        </div>
      </div>
      
      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">{t('headerImage')}</TableHead>
              <TableHead>{t('headerCommonName')}</TableHead>
              <TableHead>{t('headerScientificName')}</TableHead>
              <TableHead>{t('headerDescription')}</TableHead>
              <TableHead className="text-right">{t('headerActions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSpecies.length > 0 ? (
              filteredSpecies.map((species) => (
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
                    <Button variant="ghost" size="icon" asChild title={t('editSpeciesTitle')}>
                      <Link href={`/admin/species/${species.id}/edit`}>
                        <Edit className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" title={t('deleteSpeciesTitle')}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">{t('noSpeciesFound')}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
