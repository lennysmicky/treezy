
'use client';

import { useState, useCallback } from 'react';
import TreeForm, { type TreeFormData } from '@/components/client/TreeForm';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast'; 
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { mockTrees } from '@/lib/mockData';
import type { Tree } from '@/types/plant';

const translations = {
  en: {
    loginPrompt: "Please log in to add a new tree.",
    loginButton: "Login",
    backToTreesSr: "Back to Trees",
    pageTitle: "Add a New Tree",
    pageDescription: "Fill in the details below to add a new tree to your collection. Use the map to pinpoint its location or enter coordinates manually. You can also upload images or take a photo with your camera.",
    errorMustBeLoggedIn: "You must be logged in to add a tree.",
    treeAddedSuccess: (name: string) => `${name} has been successfully added to your collection.`,
    treeAddedTitle: "Tree Added!",
    saveFailedError: "Could not add the tree. Please try again.",
    saveFailedTitle: "Save Failed",
    addTreeButtonText: "Add Tree",
  },
  fr: {
    loginPrompt: "Veuillez vous connecter pour ajouter un nouvel arbre.",
    loginButton: "Connexion",
    backToTreesSr: "Retour aux Arbres",
    pageTitle: "Ajouter un Nouvel Arbre",
    pageDescription: "Remplissez les détails ci-dessous pour ajouter un nouvel arbre à votre collection. Utilisez la carte pour indiquer son emplacement ou entrez les coordonnées manuellement. Vous pouvez également télécharger des images ou prendre une photo avec votre appareil photo.",
    errorMustBeLoggedIn: "Vous devez être connecté pour ajouter un arbre.",
    treeAddedSuccess: (name: string) => `${name} a été ajouté avec succès à votre collection.`,
    treeAddedTitle: "Arbre Ajouté !",
    saveFailedError: "Impossible d'ajouter l'arbre. Veuillez réessayer.",
    saveFailedTitle: "Échec de l'Enregistrement",
    addTreeButtonText: "Ajouter l'Arbre",
  }
};

// This would typically be a server action
async function saveTree(treeData: TreeFormData, userId: string) {
  console.log('Simulating save for tree:', treeData, 'for user:', userId);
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
    images: treeData.images || [], 
    notes: [],   
    userId: userId,
    plantedAt: new Date().toISOString(), 
    lastCheckedAt: new Date().toISOString(),
  };

  mockTrees.push(newTree);
  console.log("Tree added to mockTrees, current count:", mockTrees.length, newTree);

  return { success: true, treeId: newTreeId };
}

export default function AddTreePage() {
  const { user, language } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    // Ensure we have a valid language source, defaulting to 'en'
    const currentLanguageTranslations = translations[lang] || translations.en;
    // Get the specific translation entry
    let entry = currentLanguageTranslations[key];

    // If the key is not in the current language, try falling back to English explicitly
    if (entry === undefined && lang !== 'en') {
      entry = translations.en[key];
    }

    if (typeof entry === 'function') {
      return entry(param); // Call the function with the parameter
    }
    // If not a function, or if entry is undefined after fallbacks, return it or the key
    return entry || key.toString();
  }, [language]);

  const handleSubmit = async (data: TreeFormData) => {
    if (!user) {
      toast({ title: "Error", description: t('errorMustBeLoggedIn'), variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const result = await saveTree(data, user.id);
      if (result.success) {
        toast({ title: t('treeAddedTitle'), description: t('treeAddedSuccess', data.name) });
        router.push(`/client/trees/${result.treeId}`);
      } else {
        throw new Error("Failed to save tree");
      }
    } catch (error) {
      toast({ title: t('saveFailedTitle'), description: t('saveFailedError'), variant: "destructive" });
      console.error("Failed to add tree:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">{t('loginPrompt')}</p>
        <Button asChild><Link href="/auth/login">{t('loginButton')}</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/client/trees">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">{t('backToTreesSr')}</span>
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">{t('pageTitle')}</h1>
      </div>
      <p className="text-muted-foreground">
        {t('pageDescription')}
      </p>
      <TreeForm 
        onSubmit={handleSubmit} 
        isLoading={isLoading} 
        submitButtonText={t('addTreeButtonText')} 
      />
    </div>
  );
}
