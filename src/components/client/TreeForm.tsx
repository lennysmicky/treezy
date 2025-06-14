
'use client';

import type { FC } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Tree, Species, Location as TreeLocation, TreeImage as TreeImageType } from '@/types/plant';
import { HealthStatus } from '@/types/plant';
import { mockSpecies } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import MapComponent from '@/components/common/MapComponent';
import { useEffect, useState, useRef, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { UploadCloud, Camera, ImageIcon, Trash2, VideoOff, CheckCircle } from 'lucide-react';
import Image from 'next/image';

const translations = {
  en: {
    basicInfoTitle: "Basic Information",
    treeNameLabel: "Tree Name",
    treeNamePlaceholder: "e.g., Old Oaky, Backyard Apple",
    speciesLabel: "Species",
    speciesPlaceholder: "Select species",
    otherSpeciesOption: "Other (Specify if not listed)",
    plantedAtLabel: "Planting Date",
    plantedAtPlaceholder: "YYYY-MM-DD",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Notes about the tree, its history, or appearance.",
    healthStatusLabel: "Health Status",
    healthStatusPlaceholder: "Select health status",
    locationTitle: "Location",
    locationDescription: "Enter coordinates manually. Address can be auto-filled (feature not implemented).",
    latitudeLabel: "Latitude",
    latitudePlaceholder: "e.g., 40.7128",
    longitudeLabel: "Longitude",
    longitudePlaceholder: "e.g., -74.0060",
    addressLabel: "Address (Optional)",
    addressPlaceholder: "e.g., 123 Main St, Anytown",
    manageImagesTitle: "Manage Tree Images",
    uploadImageButton: "Upload Image",
    takePictureButton: "Take Photo with Camera",
    currentImagesSubtitle: "Current Images:",
    noImagesYet: "No images added yet.",
    removeImageLabel: "Remove image",
    cameraModalTitle: "Take a Photo",
    startCameraButton: "Start Camera",
    captureButton: "Capture Photo",
    closeButton: "Close",
    cameraPreviewTitle: "Camera Preview",
    noCameraPermissionTitle: "Camera Access Denied",
    noCameraPermissionDescription: "Please enable camera permissions in your browser settings to use this feature.",
    cameraErrorTitle: "Camera Error",
    cameraErrorDescription: "Could not access the camera. Please ensure it's not in use by another application.",
    imageAddedToast: "Image added to form.",
    imageRemovedToast: "Image removed from form.",
    savingText: "Saving...",
    errorNameMin: "Name must be at least 3 characters",
    errorSpeciesRequired: "Species is required",
    errorPlantedAtRequired: "Planting date is required",
    errorPlantedAtInvalid: "Invalid date format for planting date.",
    errorLatMinMax: "Latitude must be between -90 and 90",
    errorLonMinMax: "Longitude must be between -180 and 180",
  },
  fr: {
    basicInfoTitle: "Informations de Base",
    treeNameLabel: "Nom de l'arbre",
    treeNamePlaceholder: "ex: Vieux Chêne, Pommier du Jardin",
    speciesLabel: "Espèce",
    speciesPlaceholder: "Sélectionner une espèce",
    otherSpeciesOption: "Autre (Spécifier si non listé)",
    plantedAtLabel: "Date de Plantation",
    plantedAtPlaceholder: "AAAA-MM-JJ",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Notes sur l'arbre, son histoire, ou son apparence.",
    healthStatusLabel: "État de Santé",
    healthStatusPlaceholder: "Sélectionner l'état de santé",
    locationTitle: "Emplacement",
    locationDescription: "Entrez les coordonnées manuellement. L'adresse peut être remplie automatiquement (fonctionnalité non implémentée).",
    latitudeLabel: "Latitude",
    latitudePlaceholder: "ex: 40.7128",
    longitudeLabel: "Longitude",
    longitudePlaceholder: "ex: -74.0060",
    addressLabel: "Adresse (Optionnel)",
    addressPlaceholder: "ex: 123 Rue Principale, Quelqueville",
    manageImagesTitle: "Gérer les Images de l'Arbre",
    uploadImageButton: "Télécharger une Image",
    takePictureButton: "Prendre une Photo",
    currentImagesSubtitle: "Images Actuelles :",
    noImagesYet: "Aucune image ajoutée pour l'instant.",
    removeImageLabel: "Supprimer l'image",
    cameraModalTitle: "Prendre une Photo",
    startCameraButton: "Démarrer la Caméra",
    captureButton: "Capturer la Photo",
    closeButton: "Fermer",
    cameraPreviewTitle: "Aperçu Caméra",
    noCameraPermissionTitle: "Accès Caméra Refusé",
    noCameraPermissionDescription: "Veuillez activer les permissions de la caméra dans les paramètres de votre navigateur pour utiliser cette fonctionnalité.",
    cameraErrorTitle: "Erreur Caméra",
    cameraErrorDescription: "Impossible d'accéder à la caméra. Assurez-vous qu'elle n'est pas utilisée par une autre application.",
    imageAddedToast: "Image ajoutée au formulaire.",
    imageRemovedToast: "Image supprimée du formulaire.",
    savingText: "Enregistrement...",
    errorNameMin: "Le nom doit comporter au moins 3 caractères",
    errorSpeciesRequired: "L'espèce est requise",
    errorPlantedAtRequired: "La date de plantation est requise",
    errorPlantedAtInvalid: "Format de date invalide pour la date de plantation.",
    errorLatMinMax: "La latitude doit être entre -90 et 90",
    errorLonMinMax: "La longitude doit être entre -180 et 180",
  }
};

const treeFormSchema = z.object({
  name: z.string().min(3, { message: translations.en.errorNameMin }),
  species: z.string().min(1, { message: translations.en.errorSpeciesRequired }),
  plantedAt: z.string()
    .min(1, { message: translations.en.errorPlantedAtRequired })
    .refine((val) => !isNaN(Date.parse(val)), { message: translations.en.errorPlantedAtInvalid }),
  description: z.string().optional(),
  healthStatus: z.nativeEnum(HealthStatus).optional(),
  latitude: z.coerce.number().min(-90, { message: translations.en.errorLatMinMax }).max(90, { message: translations.en.errorLatMinMax }),
  longitude: z.coerce.number().min(-180, { message: translations.en.errorLonMinMax }).max(180, { message: translations.en.errorLonMinMax }),
  address: z.string().optional(),
  images: z.array(z.object({
    id: z.string(),
    url: z.string(), // Can be data URI or actual URL
    caption: z.string().optional(),
    uploadedAt: z.string(),
    dataAiHint: z.string().optional(),
  })).optional(),
});

export type TreeFormData = z.infer<typeof treeFormSchema>;

interface TreeFormProps {
  onSubmit: (data: TreeFormData) => void;
  initialData?: Partial<Tree>;
  isLoading?: boolean;
  submitButtonText?: string;
}

const TreeForm: FC<TreeFormProps> = ({ onSubmit, initialData, isLoading, submitButtonText }) => {
  const { language } = useAuth();
  const { toast } = useToast();

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);
  
  const { register, handleSubmit, control, formState: { errors }, setValue, watch, getValues } = useForm<TreeFormData>({
    resolver: zodResolver(treeFormSchema),
    defaultValues: {
      name: initialData?.name || '',
      species: initialData?.species || '',
      plantedAt: initialData?.plantedAt || new Date().toISOString().split('T')[0],
      description: initialData?.description || '',
      healthStatus: initialData?.healthStatus || undefined,
      latitude: initialData?.location?.latitude || 0,
      longitude: initialData?.location?.longitude || 0,
      address: initialData?.location?.address || '',
      images: initialData?.images || [],
    },
  });

  // const [selectedLocation, setSelectedLocation] = useState<TreeLocation | null>(initialData?.location || null);
  const [internalImages, setInternalImages] = useState<TreeImageType[]>(initialData?.images || []);

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // const watchedLatitude = watch("latitude");
  // const watchedLongitude = watch("longitude");

  useEffect(() => {
    setValue('images', internalImages);
  }, [internalImages, setValue]);

  // Location handling logic is simplified as MapComponent is now for display primarily in form
  // useEffect(() => {
  //   if (selectedLocation) {
  //     setValue('latitude', selectedLocation.latitude, { shouldValidate: true });
  //     setValue('longitude', selectedLocation.longitude, { shouldValidate: true });
  //   }
  // }, [selectedLocation, setValue]);
  
  // useEffect(() => {
  //   if (selectedLocation?.latitude !== watchedLatitude || selectedLocation?.longitude !== watchedLongitude) {
  //     if (typeof watchedLatitude === 'number' && typeof watchedLongitude === 'number' && 
  //         !isNaN(watchedLatitude) && !isNaN(watchedLongitude)) {
  //       setSelectedLocation({latitude: watchedLatitude, longitude: watchedLongitude});
  //     }
  //   }
  // }, [watchedLatitude, watchedLongitude, selectedLocation]);

  // const handleLocationSelect = (location: { latitude: number; longitude: number }) => {
  //   setSelectedLocation(location);
  // };

  const handleFileSelect = (file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage: TreeImageType = {
          id: `file-${Date.now()}`,
          url: reader.result as string,
          caption: file.name,
          uploadedAt: new Date().toISOString(),
          dataAiHint: 'uploaded tree',
        };
        setInternalImages(prev => [...prev, newImage]);
        toast({ title: t('imageAddedToast') });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartCamera = async () => {
    setHasCameraPermission(null); 
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setCameraStream(stream);
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: t('cameraErrorTitle'),
          description: (error as Error).name === 'NotAllowedError' ? t('noCameraPermissionDescription') : t('cameraErrorDescription'),
        });
      }
    } else {
       setHasCameraPermission(false);
       toast({ variant: 'destructive', title: t('cameraErrorTitle'), description: "Camera API not supported in this browser."});
    }
  };

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current && cameraStream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        const newImage: TreeImageType = {
          id: `cam-${Date.now()}`,
          url: dataUrl,
          caption: `Photo from camera ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          uploadedAt: new Date().toISOString(),
          dataAiHint: 'camera tree',
        };
        setInternalImages(prev => [...prev, newImage]);
        toast({ title: t('imageAddedToast') });
        handleCloseCamera();
      }
    }
  };

  const handleCloseCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraStream(null);
    setShowCameraModal(false);
  };

  const removeImage = (imageId: string) => {
    setInternalImages(prev => prev.filter(img => img.id !== imageId));
    toast({ title: t('imageRemovedToast') });
  };
  
  const processSubmit = (data: TreeFormData) => {
    onSubmit({...data, images: internalImages});
  };
  
  const getErrorMessage = (fieldError: any) => {
    if (!fieldError || !fieldError.message) return undefined;
    const errorKeyMap: Record<string, keyof typeof translations.en> = {
        [translations.en.errorNameMin]: 'errorNameMin',
        [translations.en.errorSpeciesRequired]: 'errorSpeciesRequired',
        [translations.en.errorPlantedAtRequired]: 'errorPlantedAtRequired',
        [translations.en.errorPlantedAtInvalid]: 'errorPlantedAtInvalid',
        [translations.en.errorLatMinMax]: 'errorLatMinMax',
        [translations.en.errorLonMinMax]: 'errorLonMinMax',
    };
    const key = errorKeyMap[fieldError.message] || fieldError.message as keyof typeof translations.en;
    return t(key as keyof typeof translations.en); 
  };


  return (
    <form onSubmit={handleSubmit(processSubmit)} className="space-y-6" id="tree-form">
      <Card>
        <CardHeader><CardTitle className="font-headline">{t('basicInfoTitle')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">{t('treeNameLabel')}</Label>
            <Input id="name" {...register('name')} placeholder={t('treeNamePlaceholder')} />
            {errors.name && <p className="text-sm text-destructive">{getErrorMessage(errors.name)}</p>}
          </div>

          <div>
            <Label htmlFor="species">{t('speciesLabel')}</Label>
            <Controller
              name="species"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('speciesPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {mockSpecies.map((s: Species) => (
                      <SelectItem key={s.id} value={s.scientificName}>
                        {s.commonName} ({s.scientificName})
                      </SelectItem>
                    ))}
                    <SelectItem value="Other">{t('otherSpeciesOption')}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.species && <p className="text-sm text-destructive">{getErrorMessage(errors.species)}</p>}
          </div>

          <div>
            <Label htmlFor="plantedAt">{t('plantedAtLabel')}</Label>
            <Input id="plantedAt" type="date" {...register('plantedAt')} placeholder={t('plantedAtPlaceholder')} />
            {errors.plantedAt && <p className="text-sm text-destructive">{getErrorMessage(errors.plantedAt)}</p>}
          </div>

          <div>
            <Label htmlFor="description">{t('descriptionLabel')}</Label>
            <Textarea id="description" {...register('description')} placeholder={t('descriptionPlaceholder')} />
            {errors.description && <p className="text-sm text-destructive">{getErrorMessage(errors.description)}</p>}
          </div>

          <div>
            <Label htmlFor="healthStatus">{t('healthStatusLabel')}</Label>
            <Controller
              name="healthStatus"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('healthStatusPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(HealthStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.healthStatus && <p className="text-sm text-destructive">{getErrorMessage(errors.healthStatus)}</p>}
          </div>
        </CardContent>
      </Card>

      <Card id="images">
        <CardHeader>
            <CardTitle className="font-headline">{t('manageImagesTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
                <Label 
                    htmlFor="tree-image-upload-input"
                    className="cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                >
                    <UploadCloud /> {t('uploadImageButton')}
                </Label>
                <Input
                  id="tree-image-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileSelect(e.target.files ? e.target.files[0] : null)}
                  className="sr-only" 
                />
                <Button type="button" variant="outline" onClick={() => setShowCameraModal(true)} className="flex items-center gap-2">
                    <Camera /> {t('takePictureButton')}
                </Button>
            </div>
            {internalImages.length > 0 && (
            <div className="space-y-3 pt-4 border-t mt-4">
              <h3 className="text-md font-medium">{t('currentImagesSubtitle')}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {internalImages.map(img => (
                  <div key={img.id} className="relative group aspect-square border rounded-md overflow-hidden bg-muted">
                    <Image src={img.url} alt={img.caption || 'Tree image'} layout="fill" objectFit="cover" data-ai-hint={img.dataAiHint || 'tree form image'}/>
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      type="button"
                      className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      onClick={() => removeImage(img.id)}
                      aria-label={t('removeImageLabel')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    {img.caption && <p className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate z-0" title={img.caption}>{img.caption}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
           {internalImages.length === 0 && <p className="text-sm text-muted-foreground mt-2">{t('noImagesYet')}</p>}
        </CardContent>
      </Card>
      
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <Dialog open={showCameraModal} onOpenChange={(isOpen) => { if (!isOpen) handleCloseCamera(); else setShowCameraModal(true);}}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="font-headline">{t('cameraModalTitle')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
             {!cameraStream && !hasCameraPermission && (
                 <Button onClick={handleStartCamera} className="w-full">
                    <Camera className="mr-2"/> {t('startCameraButton')}
                </Button>
            )}
            {hasCameraPermission === false && (
              <Alert variant="destructive">
                <VideoOff className="h-4 w-4" />
                <AlertTitle>{t('noCameraPermissionTitle')}</AlertTitle>
                <AlertDescription>{t('noCameraPermissionDescription')}</AlertDescription>
              </Alert>
            )}
             <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                {!cameraStream && hasCameraPermission !== false && (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                        {hasCameraPermission === null ? t('cameraPreviewTitle') : ''}
                    </div>
                )}
            </div>
          </div>
          <DialogFooter className="sm:justify-between gap-2 mt-2">
            <DialogClose asChild>
                <Button type="button" variant="outline" onClick={handleCloseCamera}>
                  {t('closeButton')}
                </Button>
            </DialogClose>
            {cameraStream && hasCameraPermission && (
              <Button type="button" onClick={handleCapturePhoto} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <CheckCircle className="mr-2"/>{t('captureButton')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <Card>
        <CardHeader>
            <CardTitle className="font-headline">{t('locationTitle')}</CardTitle>
            <CardDescription>{t('locationDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* MapComponent for location selection can be added here if a visual selection method is desired in the future */}
          {/* For now, focusing on manual input as MapComponent primarily shows info */}
          {/* <MapComponent 
            interactive 
            onLocationSelect={handleLocationSelect} 
            center={ selectedLocation ? {latitude: watchedLatitude, longitude: watchedLongitude} : undefined}
            containerStyle={{ height: '300px', width: '100%' }}
          /> */}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="latitude">{t('latitudeLabel')}</Label>
              <Input id="latitude" type="number" step="any" {...register('latitude')} placeholder={t('latitudePlaceholder')} />
              {errors.latitude && <p className="text-sm text-destructive">{getErrorMessage(errors.latitude)}</p>}
            </div>
            <div>
              <Label htmlFor="longitude">{t('longitudeLabel')}</Label>
              <Input id="longitude" type="number" step="any" {...register('longitude')} placeholder={t('longitudePlaceholder')} />
              {errors.longitude && <p className="text-sm text-destructive">{getErrorMessage(errors.longitude)}</p>}
            </div>
          </div>
          <div>
            <Label htmlFor="address">{t('addressLabel')}</Label>
            <Input id="address" {...register('address')} placeholder={t('addressPlaceholder')} />
            {errors.address && <p className="text-sm text-destructive">{getErrorMessage(errors.address)}</p>}
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isLoading} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
        {isLoading ? t('savingText') : (submitButtonText || (language === 'fr' ? "Sauvegarder l'Arbre" : "Save Tree"))}
      </Button>
    </form>
  );
};

export default TreeForm;
