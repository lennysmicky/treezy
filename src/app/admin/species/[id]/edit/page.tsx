
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { mockSpecies } from '@/lib/mockData'; 
import { useAuth } from '@/hooks/useAuth';
import { useCallback } from 'react';

const translations = {
  en: {
    pageTitle: (speciesName: string) => `Edit Species: ${speciesName}`,
    cardTitle: "Update Species Information",
    commonNameLabel: "Common Name",
    scientificNameLabel: "Scientific Name",
    descriptionLabel: "Description",
    imageUrlLabel: "Image URL",
    careTipsWateringLabel: "Care Tips: Watering",
    updateButton: "Update Species",
    notFoundMessage: (id: string) => `Species with ID: ${id} not found.`,
    backButtonSrText: "Back to Species",
  },
  fr: {
    pageTitle: (speciesName: string) => `Modifier l'Espèce : ${speciesName}`,
    cardTitle: "Mettre à Jour les Informations sur l'Espèce",
    commonNameLabel: "Nom Commun",
    scientificNameLabel: "Nom Scientifique",
    descriptionLabel: "Description",
    imageUrlLabel: "URL de l'Image",
    careTipsWateringLabel: "Conseils d'Entretien : Arrosage",
    updateButton: "Mettre à Jour l'Espèce",
    notFoundMessage: (id: string) => `Espèce avec ID : ${id} non trouvée.`,
    backButtonSrText: "Retour aux Espèces",
  }
};

export default function AdminEditSpeciesPage({ params }: { params: { id: string } }) {
  const { language } = useAuth();
  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  const species = mockSpecies.find(s => s.id === params.id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" asChild>
            <Link href="/admin/species">
                <ArrowLeft className="h-4 w-4"/>
                <span className="sr-only">{t('backButtonSrText')}</span>
            </Link>
         </Button>
         <h1 className="text-2xl font-bold font-headline">{t('pageTitle', species?.commonName || params.id)}</h1>
      </div>
      
      {species ? (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('cardTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="commonName">{t('commonNameLabel')}</Label>
              <Input id="commonName" defaultValue={species.commonName} />
            </div>
            <div>
              <Label htmlFor="scientificName">{t('scientificNameLabel')}</Label>
              <Input id="scientificName" defaultValue={species.scientificName} />
            </div>
            <div>
              <Label htmlFor="description">{t('descriptionLabel')}</Label>
              <Textarea id="description" defaultValue={species.description} />
            </div>
            <div>
              <Label htmlFor="imageUrl">{t('imageUrlLabel')}</Label>
              <Input id="imageUrl" defaultValue={species.imageUrl} />
            </div>
            <div>
                <Label htmlFor="careTipsWatering">{t('careTipsWateringLabel')}</Label>
                <Textarea id="careTipsWatering" defaultValue={species.careTips?.watering} />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">{t('updateButton')}</Button>
          </CardFooter>
        </Card>
      ) : (
        <p className="text-destructive">{t('notFoundMessage', params.id)}</p>
      )}
    </div>
  );
}
