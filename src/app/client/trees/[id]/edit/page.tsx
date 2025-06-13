
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react'; // Added useCallback
import Link from 'next/link';
import TreeForm, { type TreeFormData } from '@/components/client/TreeForm';
import type { Tree, TreeImage as TreeImageType } from '@/types/plant';
import { mockTrees } from '@/lib/mockData';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import ImageUpload from '@/components/client/ImageUpload';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, UploadCloud, Trash2 } from 'lucide-react';
import Image from 'next/image';

const translations = {
  en: {
    loadingEditor: "Loading tree editor...",
    notFoundTitle: "Not Found",
    notFoundDescription: "Tree not found or you don't have access.",
    loginPrompt: "Please log in to edit this tree.",
    loginButton: "Login",
    backToTreeDetailsSr: "Back to Tree Details",
    editPageTitlePrefix: "Edit:",
    manageImagesTitle: "Manage Images",
    currentImagesSubtitle: "Current Images:",
    imageAddedToastTitle: "Image Added (Preview)",
    imageAddedToastDesc: "Image added. Save changes to persist.",
    imageRemovedToastTitle: "Image Removed (Preview)",
    imageRemovedToastDesc: "Image removed. Save changes to persist.",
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
    manageImagesTitle: "Gérer les Images",
    currentImagesSubtitle: "Images Actuelles :",
    imageAddedToastTitle: "Image Ajoutée (Aperçu)",
    imageAddedToastDesc: "Image ajoutée. Enregistrez les modifications pour la conserver.",
    imageRemovedToastTitle: "Image Supprimée (Aperçu)",
    imageRemovedToastDesc: "Image supprimée. Enregistrez les modifications pour confirmer.",
    treeUpdateSuccessTitle: "Arbre Mis à Jour !",
    treeUpdateSuccessDesc: (name: string) => `${name} a été mis à jour avec succès.`,
    treeUpdateFailedTitle: "Échec de la Mise à Jour",
    treeUpdateFailedDesc: (error?: string) => error || "Impossible de mettre à jour l'arbre. Veuillez réessayer.",
    saveChangesButton: "Enregistrer les Modifications",
    treeNotFoundOrAccessDenied: "Arbre non trouvé ou accès refusé.",
  }
};


// This would be an API call in a real app
const getTreeById = async (id: string, userId: string): Promise<Tree | undefined> => {
  await new Promise(resolve => setTimeout(resolve, 300)); 
  return mockTrees.find(t => t.id === id && t.userId === userId);
};

// This would typically be a server action
async function updateTree(treeId: string, treeData: TreeFormData, newImages: TreeImageType[], userId: string) {
  console.log('Simulating update for tree:', treeId, treeData, 'for user:', userId, 'with images:', newImages);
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
    images: newImages, 
    lastCheckedAt: new Date().toISOString(),
  };
  console.log("Tree updated in mockTrees:", mockTrees[treeIndex]);
  return { success: true, treeId };
}

export default function EditTreePage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading, language } = useAuth(); // Added language
  const { toast } = useToast();
  const [tree, setTree] = useState<Tree | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<TreeImageType[]>([]);

  const treeId = typeof params.id === 'string' ? params.id : undefined;

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  }, [language]);

  useEffect(() => {
    if (treeId && user) {
      setIsLoading(true);
      getTreeById(treeId, user.id).then(fetchedTree => {
        if (fetchedTree) {
          setTree(fetchedTree);
          setImages(fetchedTree.images || []);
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
      const result = await updateTree(tree.id, data, images, user.id);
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

  const handleImageUpload = (file: File | null) => {
    if (file && tree) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage: TreeImageType = {
          id: `img-${Date.now()}`,
          url: reader.result as string, 
          caption: file.name,
          uploadedAt: new Date().toISOString(),
        };
        setImages(prev => [...prev, newImage]);
        toast({title: t('imageAddedToastTitle'), description: t('imageAddedToastDesc')});
      };
      reader.readAsDataURL(file);
    }
  };
  
  const removeImage = (imageId: string) => {
    setImages(prev => prev.filter(img => img.id !== imageId));
    toast({title: t('imageRemovedToastTitle'), description: t('imageRemovedToastDesc')});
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
      
      <TreeForm onSubmit={handleSubmit} initialData={tree} isLoading={isSubmitting} submitButtonText={t('saveChangesButton')} />
      
      <Card id="images">
        <CardHeader>
          <CardTitle className="font-headline flex items-center"><UploadCloud className="mr-2 h-5 w-5 text-primary"/>{t('manageImagesTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ImageUpload onImageSelect={handleImageUpload} />
          {images.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t('currentImagesSubtitle')}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {images.map(img => (
                  <div key={img.id} className="relative group aspect-square border rounded-md overflow-hidden">
                    <Image src={img.url} alt={img.caption || 'Tree image'} layout="fill" objectFit="cover" data-ai-hint="tree image thumbnail"/>
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeImage(img.id)}
                      aria-label={`Remove image ${img.caption || ''}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    {img.caption && <p className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate" title={img.caption}>{img.caption}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
