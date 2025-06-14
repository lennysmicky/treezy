
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import TreeCard from '@/components/client/TreeCard';
import { mockTrees, mockSpecies, initialMockAdminUsersData } from '@/lib/mockData';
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

const translations = {
  en: {
    loadingGrove: "Loading your grove...",
    loginPrompt: "Please log in to manage your trees.",
    loginButton: "Login",
    yourTreesTitle: "Your Trees",
    yourTreesDescription: "Browse, search, and manage your tracked trees.",
    allTreesTitleAdmin: "All Trees Overview",
    allTreesDescriptionAdmin: "Browse, search, and manage all trees in the system, separated by creator type.",
    addNewTreeButton: "Add New Tree",
    searchPlaceholder: "Search trees by name, species, or location...",
    filterSpeciesLabel: "Filter by species",
    allSpeciesOption: "All Species",
    filterHealthLabel: "Filter by health",
    allHealthOption: "All Health Statuses",
    noTreesMatchFilters: "No trees match your current filters in this section.",
    noTreesYet: "You haven't added any trees yet.",
    addFirstTreeButton: "Add Your First Tree",
    adminTreesSectionTitle: "Trees Added by Administrators",
    userTreesSectionTitle: "Trees Added by Users",
    noTreesInThisSection: "No trees found in this section for the current filters.",
    noTreesAtAllAdmin: "No trees have been added to the system yet.",
    unknownUser: "Unknown User", // New translation
  },
  fr: {
    loadingGrove: "Chargement de votre bosquet...",
    loginPrompt: "Veuillez vous connecter pour gérer vos arbres.",
    loginButton: "Connexion",
    yourTreesTitle: "Vos Arbres",
    yourTreesDescription: "Parcourez, recherchez et gérez les arbres que vous suivez.",
    allTreesTitleAdmin: "Aperçu de Tous les Arbres",
    allTreesDescriptionAdmin: "Parcourez, recherchez et gérez tous les arbres du système, séparés par type de créateur.",
    addNewTreeButton: "Ajouter un Nouvel Arbre",
    searchPlaceholder: "Rechercher des arbres par nom, espèce ou lieu...",
    filterSpeciesLabel: "Filtrer par espèce",
    allSpeciesOption: "Toutes les Espèces",
    filterHealthLabel: "Filtrer par état de santé",
    allHealthOption: "Tous les États de Santé",
    noTreesMatchFilters: "Aucun arbre ne correspond à vos filtres actuels dans cette section.",
    noTreesYet: "Vous n'avez pas encore ajouté d'arbres.",
    addFirstTreeButton: "Ajoutez Votre Premier Arbre",
    adminTreesSectionTitle: "Arbres Ajoutés par les Administrateurs",
    userTreesSectionTitle: "Arbres Ajoutés par les Utilisateurs",
    noTreesInThisSection: "Aucun arbre trouvé dans cette section pour les filtres actuels.",
    noTreesAtAllAdmin: "Aucun arbre n'a encore été ajouté au système.",
    unknownUser: "Utilisateur Inconnu", // New translation
  }
};

export default function TreesListPage() {
  const { user, loading: authLoading, language } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [allFilteredTrees, setAllFilteredTrees] = useState<Tree[]>([]);
  const [adminFilteredTrees, setAdminFilteredTrees] = useState<Tree[]>([]);
  const [userFilteredTrees, setUserFilteredTrees] = useState<Tree[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterSpecies, setFilterSpecies] = useState<string>("all");
  const [filterHealth, setFilterHealth] = useState<string>("all");

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  const baseTreeList = useMemo(() => {
    if (!user) return [];
    return user.isAdmin ? [...mockTrees] : mockTrees.filter(tree => tree.userId === user.id);
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) {
      let trees = baseTreeList;

      if (searchTerm) {
        trees = trees.filter(tree =>
          tree.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tree.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tree.location.address && tree.location.address.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (mockSpecies.find(s => s.scientificName === tree.species)?.commonName.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      }
      if (filterSpecies !== "all") {
        trees = trees.filter(tree => tree.species === filterSpecies);
      }
      if (filterHealth !== "all") {
        trees = trees.filter(tree => tree.healthStatus === filterHealth);
      }
      
      setAllFilteredTrees(trees); 

      if (user.isAdmin) {
        const adminUserIds = new Set(initialMockAdminUsersData.filter(u => u.isAdmin).map(u => u.id));
        setAdminFilteredTrees(trees.filter(tree => adminUserIds.has(tree.userId)));
        setUserFilteredTrees(trees.filter(tree => !adminUserIds.has(tree.userId)));
      } else {
        setUserFilteredTrees(trees); 
        setAdminFilteredTrees([]); 
      }
      setIsLoading(false);
    }
  }, [searchTerm, baseTreeList, authLoading, filterSpecies, filterHealth, user]);
  
  const uniqueSpecies = useMemo(() => {
      const sourceList = user?.isAdmin ? mockTrees : baseTreeList; 
      return Array.from(new Set(sourceList.map(t => {
          const speciesInfo = mockSpecies.find(s => s.scientificName === t.species);
          return { value: t.species, label: speciesInfo ? `${speciesInfo.commonName} (${t.species})` : t.species };
      })));
  }, [baseTreeList, user?.isAdmin]);

  const healthStatuses = useMemo(() => {
      const sourceList = user?.isAdmin ? mockTrees : baseTreeList; 
      return Array.from(new Set(sourceList.filter(t => t.healthStatus).map(t => t.healthStatus!)));
  }, [baseTreeList, user?.isAdmin]);


  if (authLoading || isLoading) {
    return <div className="text-center py-10">{t('loadingGrove')}</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">{t('loginPrompt')}</p>
        <Button asChild><Link href="/auth/login">{t('loginButton')}</Link></Button>
      </div>
    );
  }

  const renderTreeList = (trees: Tree[], sectionTitle: string, noTreesMsgKey: keyof typeof translations.en) => (
    <section className="mt-8">
      <h2 className="text-2xl font-semibold font-headline mb-4">{sectionTitle}</h2>
      {trees.length > 0 ? (
        <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {trees.map(tree => {
            let addedByInfo = t('unknownUser');
            if (user.isAdmin) { // Only admins see "added by" info for now
                const creator = initialMockAdminUsersData.find(u => u.id === tree.userId);
                addedByInfo = creator ? (creator.name || creator.email) : t('unknownUser');
            }
            return <TreeCard key={tree.id} tree={tree} addedBy={user.isAdmin ? addedByInfo : undefined} />;
          })}
        </div>
      ) : (
        <div className="text-center py-6 bg-card rounded-lg shadow">
          <p className="text-lg text-muted-foreground">
            {t(noTreesMsgKey)}
          </p>
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row justify-between items-center gap-4 p-6 bg-card rounded-lg shadow">
        <div>
          <h1 className="text-3xl font-bold font-headline">
            {user.isAdmin ? t('allTreesTitleAdmin') : t('yourTreesTitle')}
          </h1>
          <p className="text-muted-foreground">
            {user.isAdmin ? t('allTreesDescriptionAdmin') : t('yourTreesDescription')}
          </p>
        </div>
        <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href="/client/trees/add" className="flex items-center gap-2">
            <PlusCircle size={20}/> {t('addNewTreeButton')}
          </Link>
        </Button>
      </section>

      <section className="space-y-4 p-4 border rounded-lg shadow bg-card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t('searchPlaceholder')}
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={filterSpecies} onValueChange={setFilterSpecies}>
              <SelectTrigger className="w-full md:w-[220px]">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder={t('filterSpeciesLabel')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allSpeciesOption')}</SelectItem>
                {uniqueSpecies.map(species => (
                  <SelectItem key={species.value} value={species.value}>{species.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterHealth} onValueChange={setFilterHealth}>
              <SelectTrigger className="w-full md:w-[220px]">
                 <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder={t('filterHealthLabel')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allHealthOption')}</SelectItem>
                {healthStatuses.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {user.isAdmin ? (
        <>
          {mockTrees.length === 0 ? (
             <div className="text-center py-10 bg-card rounded-lg shadow">
                <p className="text-xl text-muted-foreground">{t('noTreesAtAllAdmin')}</p>
             </div>
          ) : (
            <>
            {renderTreeList(adminFilteredTrees, t('adminTreesSectionTitle'), 'noTreesInThisSection')}
            {renderTreeList(userFilteredTrees, t('userTreesSectionTitle'), 'noTreesInThisSection')}
            </>
          )}
        </>
      ) : ( // Non-admin view (only their trees)
        allFilteredTrees.length > 0 ? ( 
          <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allFilteredTrees.map(tree => (
              <TreeCard key={tree.id} tree={tree} /> // No addedBy prop for non-admins
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-card rounded-lg shadow">
            <p className="text-xl text-muted-foreground">
              {searchTerm || filterSpecies !== "all" || filterHealth !== "all" ? t('noTreesMatchFilters') : 
               (baseTreeList.length === 0 ? t('noTreesYet') : t('noTreesMatchFilters'))
              }
            </p>
            {!searchTerm && filterSpecies === "all" && filterHealth === "all" && baseTreeList.length === 0 && (
               <Button asChild className="mt-4 bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Link href="/client/trees/add">{t('addFirstTreeButton')}</Link>
               </Button>
            )}
          </div>
        )
      )}
    </div>
  );
}

