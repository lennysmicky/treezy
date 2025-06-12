
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockSpecies } from '@/lib/mockData';
import { Search, PlusCircle, Edit, Trash2, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';

const translations = {
  en: {
    pageTitle: "Species Management",
    searchPlaceholder: "Search species...",
    addSpeciesButton: "Add Species",
    headerImage: "Image",
    headerCommonName: "Common Name",
    headerScientificName: "Scientific Name",
    headerDescription: "Description",
    headerActions: "Actions",
    editSpeciesTitle: "Edit Species",
    deleteSpeciesTitle: "Delete Species",
    backToAdminDashboard: "Back to Admin Dashboard",
  },
  fr: {
    pageTitle: "Gestion des Espèces",
    searchPlaceholder: "Rechercher des espèces...",
    addSpeciesButton: "Ajouter une Espèce",
    headerImage: "Image",
    headerCommonName: "Nom Commun",
    headerScientificName: "Nom Scientifique",
    headerDescription: "Description",
    headerActions: "Actions",
    editSpeciesTitle: "Modifier l'Espèce",
    deleteSpeciesTitle: "Supprimer l'Espèce",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
  }
};

export default function AdminSpeciesPage() {
  const { language } = useAuth();
  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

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
            <Input type="search" placeholder={t('searchPlaceholder')} className="pl-8 w-full md:w-[250px]" />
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
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
