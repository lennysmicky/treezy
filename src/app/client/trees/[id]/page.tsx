
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import MapComponent from '@/components/common/MapComponent';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { mockTrees, mockSpecies, TreeImageWithHint, mockReports } from '@/lib/mockData';
import type { Tree, Species, TreeNote, TreeImage as TreeImageType, Report } from '@/types/plant';
import { useAuth } from '@/hooks/useAuth';
import NotesSection from '@/components/client/NotesSection';
import DiagnosisForm from '@/components/client/DiagnosisForm';
import { ArrowLeft, Edit3, MapPin, Leaf, CalendarDays, Info, ShieldCheck, AlertTriangle, Camera, MessageSquareText, BrainCircuit, History, AlertCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';


const translations = {
  en: {
    loadingDetails: "Loading tree details...",
    notFoundTitle: "Not Found",
    notFoundDescription: "Tree not found or you don't have access.",
    loginPrompt: "Please log in to view tree details.",
    loginButton: "Login",
    backToTreesSr: "Back to Trees",
    editTreeButton: "Edit Tree",
    tabOverview: "Overview",
    tabGallery: "Gallery",
    tabNotes: "Notes",
    tabDiagnosis: "AI Diagnosis",
    treeInfoTitle: "Tree Information",
    speciesLabel: "Species:",
    currentAgeLabel: "Current Age:",
    healthStatusLabel: "Health Status:",
    plantedLabel: "Planted:",
    lastCheckedLabel: "Last Checked:",
    descriptionLabel: "Description:",
    careTipsTitle: (speciesName: string) => `General Care Tips for ${speciesName}`,
    locationTitle: "Location",
    galleryTitle: "Image Gallery",
    galleryDescription: "Visual records of your tree.",
    noImagesUploaded: "No images uploaded for this tree yet.",
    manageImagesButton: "Manage Images",
    notesTitle: "Notes & Observations",
    notesDescription: "Keep track of your tree's progress and any observations.",
    addNoteSuccess: "Note Added",
    addNoteDescription: "Your note has been saved for this session.",
    addNoteError: "Error",
    addNoteErrorDescription: "Could not save note to mock data.",
    treeNotFoundMessage: "Tree Not Found",
    treeNotFoundDescriptionLong: "The tree you are looking for does not exist or you do not have permission to view it.",
    backToMyTreesButton: "Back to My Trees",
    yearsSuffix: "year(s)",
    monthsSuffix: "month(s)",
    lessThanAMonth: "Less than a month",
    ageUnknown: "Unknown",
    wateringCareTip: "Watering:",
    sunlightCareTip: "Sunlight:",
    soilCareTip: "Soil:",
    pruningCareTip: "Pruning:",
    reportProblemButton: "Report Problem",
    reportFormTitle: "Report a Problem with the Tree",
    reportFormDescription: "Please describe the issue you've observed with this tree.",
    reasonLabel: "Reason for report",
    reasonPlaceholder: "Describe the problem here...",
    submitReportButton: "Submit Report",
    reportSubmittedToastTitle: "Report Submitted",
    reportSubmittedToastDescription: "Your report has been sent to the administration.",
    reportErrorToastTitle: "Report Error",
    reportErrorToastDescription: "Could not submit report. Please try again.",
    addNoteButtonText: "Add Note",
    cancelButton: "Cancel",
    saveButton: "Save Note",
    writeNotePlaceholder: "Write your observation here...",
    noNotesYet: "No notes yet. Click 'Add Note' to start.",
    firstNotePrompt: "Enter your first note above.",
  },
  fr: {
    loadingDetails: "Chargement des détails de l'arbre...",
    notFoundTitle: "Non Trouvé",
    notFoundDescription: "Arbre non trouvé ou vous n'y avez pas accès.",
    loginPrompt: "Veuillez vous connecter pour voir les détails de l'arbre.",
    loginButton: "Connexion",
    backToTreesSr: "Retour aux Arbres",
    editTreeButton: "Modifier l'Arbre",
    tabOverview: "Aperçu",
    tabGallery: "Galerie",
    tabNotes: "Notes",
    tabDiagnosis: "Diagnostic IA",
    treeInfoTitle: "Informations sur l'Arbre",
    speciesLabel: "Espèce :",
    currentAgeLabel: "Âge Actuel :",
    healthStatusLabel: "État de Santé :",
    plantedLabel: "Planté le :",
    lastCheckedLabel: "Vérifié le :",
    descriptionLabel: "Description :",
    careTipsTitle: (speciesName: string) => `Conseils d'Entretien Généraux pour ${speciesName}`,
    locationTitle: "Emplacement",
    galleryTitle: "Galerie d'Images",
    galleryDescription: "Enregistrements visuels de votre arbre.",
    noImagesUploaded: "Aucune image téléchargée pour cet arbre pour le moment.",
    manageImagesButton: "Gérer les Images",
    notesTitle: "Notes et Observations",
    notesDescription: "Suivez les progrès de votre arbre et toutes vos observations.",
    addNoteSuccess: "Note Ajoutée",
    addNoteDescription: "Votre note a été enregistrée pour cette session.",
    addNoteError: "Erreur",
    addNoteErrorDescription: "Impossible d'enregistrer la note dans les données fictives.",
    treeNotFoundMessage: "Arbre Non Trouvé",
    treeNotFoundDescriptionLong: "L'arbre que vous cherchez n'existe pas ou vous n'avez pas la permission de le voir.",
    backToMyTreesButton: "Retour à Mes Arbres",
    yearsSuffix: "an(s)",
    monthsSuffix: "mois",
    lessThanAMonth: "Moins d'un mois",
    ageUnknown: "Inconnu",
    wateringCareTip: "Arrosage :",
    sunlightCareTip: "Ensoleillement :",
    soilCareTip: "Sol :",
    pruningCareTip: "Taille :",
    reportProblemButton: "Signaler un problème",
    reportFormTitle: "Signaler un Problème avec l'Arbre",
    reportFormDescription: "Veuillez décrire le problème que vous avez observé avec cet arbre.",
    reasonLabel: "Raison du signalement",
    reasonPlaceholder: "Décrivez le problème ici...",
    submitReportButton: "Envoyer le Signalement",
    reportSubmittedToastTitle: "Signalement Envoyé",
    reportSubmittedToastDescription: "Votre signalement a été envoyé à l'administration.",
    reportErrorToastTitle: "Erreur de Signalement",
    reportErrorToastDescription: "Impossible d'envoyer le signalement. Veuillez réessayer.",
    addNoteButtonText: "Ajouter une Note",
    cancelButton: "Annuler",
    saveButton: "Enregistrer la Note",
    writeNotePlaceholder: "Écrivez votre observation ici...",
    noNotesYet: "Aucune note pour l'instant. Cliquez sur 'Ajouter une Note' pour commencer.",
    firstNotePrompt: "Entrez votre première note ci-dessus.",
  }
};


const getTreeById = async (id: string, userId?: string, isAdmin?: boolean): Promise<Tree | undefined> => {
  await new Promise(resolve => setTimeout(resolve, 300)); 
  const tree = mockTrees.find(t => t.id === id && (isAdmin || t.userId === userId));
  return tree ? { ...tree } : undefined; 
};

const getSpeciesByName = (name: string): Species | undefined => {
  return mockSpecies.find(s => s.scientificName === name || s.commonName === name);
}

export default function TreeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading, language } = useAuth();
  const [tree, setTree] = useState<Tree | null>(null);
  const [speciesInfo, setSpeciesInfo] = useState<Species | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [reportReason, setReportReason] = useState('');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const treeId = typeof params.id === 'string' ? params.id : undefined;

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    
    if (typeof entry === 'function') {
      return entry(param);
    }
    if (entry === undefined && lang !== 'en') {
      entry = translations.en[key];
      if (typeof entry === 'function') return entry(param);
    }
    if (entry === undefined) {
        return key.toString(); 
    }
    return entry;
  }, [language]);

  useEffect(() => {
    if (treeId && user) {
      setIsLoading(true);
      getTreeById(treeId, user.id, user.isAdmin).then(fetchedTree => {
        if (fetchedTree) {
          setTree(fetchedTree);
          const spInfo = getSpeciesByName(fetchedTree.species);
          if (spInfo) setSpeciesInfo(spInfo);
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

  const handleAddNote = (text: string) => {
    if (tree && user) {
      const newNote: TreeNote = { id: Date.now().toString(), text, createdAt: new Date().toISOString() };
      
      const updatedNotesForState = [newNote, ...(tree.notes || [])].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setTree(prevTree => prevTree ? { ...prevTree, notes: updatedNotesForState } : null);

      const treeIndex = mockTrees.findIndex(t => t.id === tree.id && (user.isAdmin || t.userId === user.id));
      if (treeIndex !== -1) {
        const existingNotes = mockTrees[treeIndex].notes || [];
        mockTrees[treeIndex].notes = [newNote, ...existingNotes].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        toast({ title: t('addNoteSuccess'), description: t('addNoteDescription') });
      } else {
         console.error("Failed to find tree in mockTrees to save note.");
         toast({ title: t('addNoteError'), description: t('addNoteErrorDescription'), variant: "destructive" });
      }
    }
  };

  const calculateAge = useCallback((plantedDateString?: string): string => {
    if (!plantedDateString) return t('ageUnknown');
    const plantedDate = new Date(plantedDateString);
    const today = new Date();
    
    if (isNaN(plantedDate.getTime())) return t('ageUnknown'); 

    let ageYears = today.getFullYear() - plantedDate.getFullYear();
    const monthDiff = today.getMonth() - plantedDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < plantedDate.getDate())) {
      ageYears--;
    }

    if (ageYears < 0) return t('lessThanAMonth'); 

    if (ageYears === 0) {
      let ageMonths = (today.getFullYear() - plantedDate.getFullYear()) * 12;
      ageMonths -= plantedDate.getMonth();
      ageMonths += today.getMonth();
      if (today.getDate() < plantedDate.getDate()) {
          ageMonths--;
      }
      if (ageMonths < 0) ageMonths = 0; 
      return ageMonths <= 0 ? t('lessThanAMonth') : `${ageMonths} ${t('monthsSuffix')}`;
    }
    return `${ageYears} ${t('yearsSuffix')}`;
  }, [t]);

  const handleSubmitReport = () => {
    if (!tree || !user || !reportReason.trim()) {
      toast({ title: t('reportErrorToastTitle'), description: "Reason cannot be empty.", variant: "destructive"});
      return;
    }
    const newReport: Report = {
      id: `report-${Date.now().toString()}`,
      treeId: tree.id,
      treeName: tree.name,
      reportedByUserId: user.id,
      reason: reportReason.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    mockReports.push(newReport);
    toast({ title: t('reportSubmittedToastTitle'), description: t('reportSubmittedToastDescription') });
    setReportReason('');
    setIsReportModalOpen(false);
  };


  if (isLoading || authLoading) {
    return <div className="text-center py-10">{t('loadingDetails')}</div>;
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
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-semibold mb-4">{t('treeNotFoundMessage')}</h2>
        <p className="text-muted-foreground mb-4">{t('treeNotFoundDescriptionLong')}</p>
        <Button asChild>
          <Link href="/client/trees">{t('backToMyTreesButton')}</Link>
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
                <span className="sr-only">{t('backToTreesSr')}</span>
              </Link>
            </Button>
            <h1 className="text-4xl font-bold font-headline">{tree.name}</h1>
        </div>
        <div className="flex gap-2">
          <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive flex items-center gap-2">
                <AlertCircle size={18} /> {t('reportProblemButton')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('reportFormTitle')}</DialogTitle>
                <DialogDescription>
                  {t('reportFormDescription')} ({tree.name})
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="report-reason" className="text-right col-span-1">
                    {t('reasonLabel')}
                  </Label>
                  <Textarea
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder={t('reasonPlaceholder')}
                    className="col-span-3"
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost">{t('cancelButton')}</Button></DialogClose>
                <Button onClick={handleSubmitReport} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">{t('submitReportButton')}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Link href={`/client/trees/${tree.id}/edit`} className="flex items-center gap-2">
              <Edit3 size={18} /> {t('editTreeButton')}
            </Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-2"><Info size={16}/>{t('tabOverview')}</TabsTrigger>
          <TabsTrigger value="gallery" className="flex items-center gap-2"><Camera size={16}/>{t('tabGallery')}</TabsTrigger>
          <TabsTrigger value="notes" className="flex items-center gap-2"><MessageSquareText size={16}/>{t('tabNotes')}</TabsTrigger>
          <TabsTrigger value="diagnosis" className="flex items-center gap-2"><BrainCircuit size={16}/>{t('tabDiagnosis')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl">{t('treeInfoTitle')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-foreground/90">
                  <p className="flex items-center"><Leaf className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>{t('speciesLabel')}</strong> {speciesInfo?.commonName || tree.species} <em>({tree.species})</em></p>
                  <p className="flex items-center"><History className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>{t('currentAgeLabel')}</strong> {calculateAge(tree.plantedAt)}</p>
                  {tree.healthStatus && (
                    <p className="flex items-center">
                      {healthStatusIcons[tree.healthStatus] || <Info className="w-5 h-5 mr-2 text-gray-500 shrink-0" />}
                      <strong className="ml-2">{t('healthStatusLabel')}</strong> {tree.healthStatus}
                    </p>
                  )}
                  {tree.plantedAt && <p className="flex items-center"><CalendarDays className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>{t('plantedLabel')}</strong> {new Date(tree.plantedAt).toLocaleDateString()}</p>}
                  {tree.lastCheckedAt && <p className="flex items-center"><CalendarDays className="w-5 h-5 mr-2 text-primary shrink-0" /> <strong>{t('lastCheckedLabel')}</strong> {new Date(tree.lastCheckedAt).toLocaleDateString()}</p>}
                  {tree.description && (
                    <div>
                      <strong className="flex items-center"><Info className="w-5 h-5 mr-2 text-primary shrink-0" />{t('descriptionLabel')}</strong>
                      <p className="ml-7 text-sm text-muted-foreground">{tree.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
              {speciesInfo?.careTips && (
                 <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle className="font-headline">{t('careTipsTitle', speciesInfo.commonName)}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        {speciesInfo.careTips.watering && <p><strong>{t('wateringCareTip')}</strong> {speciesInfo.careTips.watering}</p>}
                        {speciesInfo.careTips.sunlight && <p><strong>{t('sunlightCareTip')}</strong> {speciesInfo.careTips.sunlight}</p>}
                        {speciesInfo.careTips.soil && <p><strong>{t('soilCareTip')}</strong> {speciesInfo.careTips.soil}</p>}
                        {speciesInfo.careTips.pruning && <p><strong>{t('pruningCareTip')}</strong> {speciesInfo.careTips.pruning}</p>}
                    </CardContent>
                 </Card>
              )}
            </div>
            <div className="space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="font-headline flex items-center"><MapPin className="w-5 h-5 mr-2 text-primary"/>{t('locationTitle')}</CardTitle>
                  {tree.location.address && <CardDescription>{tree.location.address}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <p className="text-sm">Lat: {tree.location.latitude.toFixed(6)}, Lon: {tree.location.longitude.toFixed(6)}</p>
                  <div className="mt-3 rounded-md overflow-hidden">
                     <MapComponent 
                        trees={[{...tree.location, id: tree.id, name: tree.name}]} 
                        center={tree.location} 
                        zoom={15} 
                        containerStyle={{ height: '256px', width: '100%' }}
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
              <CardTitle className="font-headline flex items-center"><Camera className="mr-2 h-5 w-5 text-primary"/>{t('galleryTitle')}</CardTitle>
              <CardDescription>{t('galleryDescription')}</CardDescription>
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
                <p className="text-muted-foreground text-center py-4">{t('noImagesUploaded')}</p>
              )}
               <div className="mt-6 text-center">
                    <Button variant="outline" asChild>
                        <Link href={`/client/trees/${tree.id}/edit#images`}>
                            <Camera className="mr-2 h-4 w-4"/> {t('manageImagesButton')}
                        </Link>
                    </Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <NotesSection 
            notes={tree.notes || []} 
            onAddNote={handleAddNote} 
            title={t('notesTitle')} 
            description={t('notesDescription')}
            addNoteButtonText={t('addNoteButtonText')} 
            cancelButtonText={t('cancelButton')} 
            saveNoteButtonText={t('saveButton')} 
            placeholderText={t('writeNotePlaceholder')} 
            noNotesYetText={t('noNotesYet')} 
            firstNotePrompt={t('firstNotePrompt')} 
            />
        </TabsContent>

        <TabsContent value="diagnosis">
          <DiagnosisForm treeName={tree.name} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

