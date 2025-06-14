
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useCallback } from 'react';

const translations = {
  en: {
    pageTitle: "Add New Species",
    cardTitle: "Species Information",
    commonNameLabel: "Common Name",
    commonNamePlaceholder: "e.g., English Oak",
    scientificNameLabel: "Scientific Name",
    scientificNamePlaceholder: "e.g., Quercus robur",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Brief description of the species...",
    imageUrlLabel: "Image URL (Optional)",
    imageUrlPlaceholder: "https://example.com/image.png",
    careTipsWateringLabel: "Care Tips: Watering",
    careTipsWateringPlaceholder: "e.g., Water deeply once a week...",
    saveButton: "Save Species",
    backButtonSrText: "Back to Species",
  },
  fr: {
    pageTitle: "Ajouter une Nouvelle Espèce",
    cardTitle: "Informations sur l'Espèce",
    commonNameLabel: "Nom Commun",
    commonNamePlaceholder: "ex: Chêne pédonculé",
    scientificNameLabel: "Nom Scientifique",
    scientificNamePlaceholder: "ex: Quercus robur",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Brève description de l'espèce...",
    imageUrlLabel: "URL de l'Image (Optionnel)",
    imageUrlPlaceholder: "https://exemple.com/image.png",
    careTipsWateringLabel: "Conseils d'Entretien : Arrosage",
    careTipsWateringPlaceholder: "ex: Arroser en profondeur une fois par semaine...",
    saveButton: "Enregistrer l'Espèce",
    backButtonSrText: "Retour aux Espèces",
  }
};

export default function AdminAddSpeciesPage() {
  const { language } = useAuth();
  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" asChild>
            <Link href="/admin/species">
                <ArrowLeft className="h-4 w-4"/>
                <span className="sr-only">{t('backButtonSrText')}</span>
            </Link>
         </Button>
         <h1 className="text-2xl font-bold font-headline">{t('pageTitle')}</h1>
        </div>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">{t('cardTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="commonName">{t('commonNameLabel')}</Label>
            <Input id="commonName" placeholder={t('commonNamePlaceholder')} />
          </div>
          <div>
            <Label htmlFor="scientificName">{t('scientificNameLabel')}</Label>
            <Input id="scientificName" placeholder={t('scientificNamePlaceholder')} />
          </div>
          <div>
            <Label htmlFor="description">{t('descriptionLabel')}</Label>
            <Textarea id="description" placeholder={t('descriptionPlaceholder')} />
          </div>
          <div>
            <Label htmlFor="imageUrl">{t('imageUrlLabel')}</Label>
            <Input id="imageUrl" placeholder={t('imageUrlPlaceholder')} />
          </div>
           <div>
            <Label htmlFor="careTipsWatering">{t('careTipsWateringLabel')}</Label>
            <Textarea id="careTipsWatering" placeholder={t('careTipsWateringPlaceholder')} />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">{t('saveButton')}</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
