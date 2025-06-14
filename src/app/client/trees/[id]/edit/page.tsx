
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import TreeForm, { type TreeFormData } from '@/components/client/TreeForm';
import type { Tree } from '@/types/plant';
import { mockTrees } from '@/lib/mockData';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const translations = {
  en: {
    loadingEditor: "Loading tree editor...",
    notFoundTitle: "Not Found",
    notFoundDescription: "Tree not found or you don't have access.",
    loginPrompt: "Please log in to edit this tree.",
    loginButton: "Login",
    backToTreeDetailsSr: "Back to Tree Details",
    editPageTitlePrefix: "Edit:",
    treeUpdateSuccessTitle: "Tree Updated!",
    treeUpdateSuccessDesc: (name: string) => `${name} has been successfully updated.`,
    treeUpdateFailedTitle: "Update Failed",
    treeUpdateFailedDesc: (error?: string) => error || "Could not update the tree. Please try again.",
    saveChangesButton: "Save Changes",
    treeNotFoundOrAccessDenied: "Tree not found or access denied.",
  },
  fr: {
    loadingEditor: "Chargement de l'éditeur d'arbre...",
    notFoundTitle: "Non Trouvé",
    notFoundDescription: "Arbre non trouvé ou vous n'y avez pas accès.",
    loginPrompt: "Veuillez vous connecter pour modifier cet arbre.",
    loginButton: "Connexion",
    backToTreeDetailsSr: "Retour aux Détails de l'Arbre",
    editPageTitlePrefix: "Modifier :",
    treeUpdateSuccessTitle: "Arbre Mis à Jour !",
    treeUpdateSuccessDesc: (name: string) => `${name} a été mis à jour avec succès.`,
    treeUpdateFailedTitle: "Échec de la Mise à Jour",
    treeUpdateFailedDesc: (error?: string) => error || "Impossible de mettre à jour l'arbre. Veuillez réessayer.",
    saveChangesButton: "Enregistrer les Modifications",
    treeNotFoundOrAccessDenied: "Arbre non trouvé ou accès refusé.",
  }
};

const getTreeById = async (id: string, userId: string): Promise<Tree | undefined> => {
  await new Promise(resolve => setTimeout(resolve, 300)); 
  return mockTrees.find(t => t.id === id && t.userId === userId);
};

async function updateTree(treeId: string, treeData: TreeFormData, userId: string) {
  console.log('Simulating update for tree:', treeId, treeData, 'for user:', userId);
  await new Promise(resolve => setTimeout(resolve, 1000));

  const treeIndex = mockTrees.findIndex(t => t.id === treeId && t.userId === userId);
  if (treeIndex === -1) {
    return { success: false, error: 'Tree not found or not owned by user' };
  }

  const existingTree = mockTrees[treeIndex];
  mockTrees[treeIndex] = {
    ...existingTree,
    name: treeData.name,
    species: treeData.species,
    age: treeData.age,
    description: treeData.description,
    healthStatus: treeData.healthStatus,
    location: {
      latitude: treeData.latitude,
      longitude: treeData.longitude,
      address: treeData.address,
    },
    images: treeData.images || existingTree.images, 
    lastCheckedAt: new Date().toISOString(),
    // Notes are managed separately on the detail page, so not updated here
  };
  console.log("Tree updated in mockTrees:", mockTrees[treeIndex]);
  return { success: true, treeId };
}

export default function EditTreePage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading, language } = useAuth();
  const { toast } = useToast();
  const [tree, setTree] = useState<Tree | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const treeId = typeof params.id === 'string' ? params.id : undefined;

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

  useEffect(() => {
    if (treeId && user) {
      setIsLoading(true);
      getTreeById(treeId, user.id).then(fetchedTree => {
        if (fetchedTree) {
          setTree(fetchedTree);
        } else {
          toast({ title: t('notFoundTitle'), description: t('notFoundDescription'), variant: "destructive" });
          router.push('/client/trees');
        }
        setIsLoading(false);
      });
    } else if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [treeId, user, authLoading, router, toast, t]);

  const handleSubmit = async (data: TreeFormData) => {
    if (!user || !tree) return;
    setIsSubmitting(true);
    try {
      // Pass the complete 'data' which now includes 'images' from TreeForm
      const result = await updateTree(tree.id, data, user.id);
      if (result.success) {
        toast({ title: t('treeUpdateSuccessTitle'), description: t('treeUpdateSuccessDesc', data.name) });
        router.push(`/client/trees/${tree.id}`);
      } else {
        throw new Error(result.error || "Failed to update tree");
      }
    } catch (error: any) {
      toast({ title: t('treeUpdateFailedTitle'), description: t('treeUpdateFailedDesc', error.message), variant: "destructive" });
      console.error("Failed to update tree:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || authLoading) {
    return <div className="text-center py-10">{t('loadingEditor')}</div>;
  }

  if (!user && !authLoading) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">{t('loginPrompt')}</p>
        <Button asChild><Link href="/auth/login">{t('loginButton')}</Link></Button>
      </div>
    );
  }

  if (!tree) {
    return <div className="text-center py-10">{t('treeNotFoundOrAccessDenied')}</div>;
  }

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href={`/client/trees/${tree.id}`}>
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">{t('backToTreeDetailsSr')}</span>
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">{t('editPageTitlePrefix')} {tree.name}</h1>
      </div>
      
      <TreeForm 
        onSubmit={handleSubmit} 
        initialData={tree} 
        isLoading={isSubmitting} 
        submitButtonText={t('saveChangesButton')} 
      />
      
    </div>
  );
}
