
import type { FC } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Tree, HealthStatus } from '@/types/plant';
import { mockSpecies, TreeImageWithHint } from '@/lib/mockData';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Leaf, CalendarDays, ShieldCheck, AlertTriangle, History, User } from 'lucide-react'; // Added User icon
import { useAuth } from '@/hooks/useAuth'; 
import { useCallback } from 'react'; 

interface TreeCardProps {
  tree: Tree;
  addedBy?: string; // New prop
}

const healthStatusIcons: Record<HealthStatus, React.ReactNode> = {
  "Healthy": <ShieldCheck className="w-4 h-4 text-green-500" />,
  "Requires Attention": <AlertTriangle className="w-4 h-4 text-yellow-500" />,
  "Diseased": <AlertTriangle className="w-4 h-4 text-red-500" />,
  "Unknown": <AlertTriangle className="w-4 h-4 text-gray-500" />,
};

const translations = {
  en: {
    viewDetails: "View Details",
    plantedOn: "Planted:",
    currentAgePrefix: "Age:",
    yearsSuffix: "year(s)",
    monthsSuffix: "month(s)",
    lessThanAMonth: "Less than a month",
    ageUnknown: "Unknown",
    addedByLabel: "Added by:", // New translation
  },
  fr: {
    viewDetails: "Voir les Détails",
    plantedOn: "Planté le:",
    currentAgePrefix: "Âge :",
    yearsSuffix: "an(s)",
    monthsSuffix: "mois",
    lessThanAMonth: "Moins d'un mois",
    ageUnknown: "Inconnu",
    addedByLabel: "Ajouté par :", // New translation
  }
};

const TreeCard: FC<TreeCardProps> = ({ tree, addedBy }) => {
  const { language } = useAuth();

  const t = useCallback((key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  }, [language]);

  const calculateAge = useCallback((plantedDateString: string): string => {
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

  const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
  const displayImage = (tree.images && tree.images.length > 0 ? tree.images[0] : speciesInfo?.imageUrl) as TreeImageWithHint | string | undefined;
  const imageAiHint = typeof displayImage === 'object' ? displayImage.dataAiHint : speciesInfo?.commonName.toLowerCase() + ' tree';


  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0">
        {displayImage && (
          <div className="relative w-full h-48">
            <Image
              src={typeof displayImage === 'string' ? displayImage : displayImage.url}
              alt={tree.name || 'Tree image'}
              layout="fill"
              objectFit="cover"
              data-ai-hint={imageAiHint || 'tree'}
            />
          </div>
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl mb-1 font-headline">{tree.name}</CardTitle>
        <CardDescription className="text-sm text-primary mb-2 flex items-center">
          <Leaf className="w-4 h-4 mr-1 shrink-0" /> {speciesInfo?.commonName || tree.species}
        </CardDescription>
        
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="flex items-center">
            <MapPin className="w-3 h-3 mr-1.5 shrink-0" /> {tree.location.address || `${tree.location.latitude.toFixed(4)}, ${tree.location.longitude.toFixed(4)}`}
          </p>
          {tree.plantedAt && (
            <p className="flex items-center">
              <CalendarDays className="w-3 h-3 mr-1.5 shrink-0" /> {t('plantedOn')} {new Date(tree.plantedAt).toLocaleDateString()}
            </p>
          )}
          {tree.plantedAt && (
             <p className="flex items-center">
                <History className="w-3 h-3 mr-1.5 shrink-0" /> {t('currentAgePrefix')} {calculateAge(tree.plantedAt)}
            </p>
          )}
          {tree.healthStatus && (
             <p className="flex items-center">
                {healthStatusIcons[tree.healthStatus]}
                <span className="ml-1.5">{tree.healthStatus}</span>
            </p>
          )}
          {addedBy && ( // Display who added the tree if info is available
            <p className="flex items-center">
              <User className="w-3 h-3 mr-1.5 shrink-0" /> {t('addedByLabel')} {addedBy}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t">
        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href={`/client/trees/${tree.id}`}>{t('viewDetails')}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TreeCard;

