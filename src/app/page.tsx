
'use client'; 

import Image from 'next/image';
import Link from 'next/link';
// import MapComponent from '@/components/common/MapComponent'; // No longer used here
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Leaf, UploadCloud, BrainCircuit, Trees } from 'lucide-react'; // Added Trees icon
import { useAuth } from '@/hooks/useAuth'; 
import { useCallback } from 'react';

const translations = {
  en: {
    welcomeTitle: "Welcome to My Tree",
    welcomeSubtitle: "Your personal digital companion for tracking, understanding, and nurturing the trees around you.",
    signUp: "Sign Up",
    login: "Login",
    visualizeEcosystemTitle: "Visualize Your Green Ecosystem", // Changed title
    visualizeEcosystemDescription: "Understand the spread and diversity of your arboreal collection with rich visual tools and data.", // Changed description
    featureRecordsTitle: "Detailed Tree Records",
    featureRecordsDesc: "Log species, age, health status, and location for every tree you care about.",
    featureUploadsTitle: "Image Uploads & Notes",
    featureUploadsDesc: "Visually track growth and document observations with image uploads and notes.",
    featureAiDiagnosisTitle: "AI-Powered Diagnosis",
    featureAiDiagnosisDesc: "Get insights into potential tree health issues and care tips using our AI.",
    featureCareTitle: "Personalized Care",
    featureCareDesc: "Receive tailored advice to help your trees thrive.",
    readyToGrowTitle: "Ready to Grow With Us?",
    readyToGrowSubtitle: "Join My Tree today and become a better steward of your green companions.",
    createAccount: "Create Your Free Account",
  },
  fr: {
    welcomeTitle: "Bienvenue sur My Tree",
    welcomeSubtitle: "Votre compagnon numérique personnel pour suivre, comprendre et entretenir les arbres qui vous entourent.",
    signUp: "Inscription",
    login: "Connexion",
    visualizeEcosystemTitle: "Visualisez Votre Écosystème Vert", // Changed title
    visualizeEcosystemDescription: "Comprenez la répartition et la diversité de votre collection arboricole grâce à des outils visuels et des données riches.", // Changed description
    featureRecordsTitle: "Dossiers Détaillés des Arbres",
    featureRecordsDesc: "Enregistrez l'espèce, la date de plantation, l'état de santé et l'emplacement de chaque arbre qui vous est cher.",
    featureUploadsTitle: "Téléchargements d'Images & Notes",
    featureUploadsDesc: "Suivez visuellement la croissance et documentez les observations avec des images et des notes.",
    featureAiDiagnosisTitle: "Diagnostic par IA",
    featureAiDiagnosisDesc: "Obtenez des informations sur les problèmes de santé potentiels des arbres et des conseils d'entretien grâce à notre IA.",
    featureCareTitle: "Soins Personnalisés",
    featureCareDesc: "Recevez des conseils sur mesure pour aider vos arbres à prospérer.",
    readyToGrowTitle: "Prêt à Grandir Avec Nous ?",
    readyToGrowSubtitle: "Rejoignez My Tree aujourd'hui et devenez un meilleur gardien de vos compagnons verts.",
    createAccount: "Créez Votre Compte Gratuit",
  }
};

export default function HomePage() {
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
    <div className="space-y-12">
      <section className="text-center py-12 bg-gradient-to-br from-primary/10 via-background to-accent/10 rounded-lg shadow-lg">
        <h1 className="text-5xl font-bold text-primary mb-4">{t('welcomeTitle')}</h1>
        <p className="text-xl text-foreground/80 mb-8 max-w-2xl mx-auto">
          {t('welcomeSubtitle')}
        </p>
        <div className="space-x-4">
          <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/auth/register">{t('signUp')}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="border-primary text-primary hover:bg-primary/10">
            <Link href="/auth/login">{t('login')}</Link>
          </Button>
        </div>
      </section>

      <section>
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-semibold">{t('visualizeEcosystemTitle')}</CardTitle>
            <CardDescription>
              {t('visualizeEcosystemDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center items-center p-4">
            <div className="relative w-full max-w-3xl aspect-[16/9] rounded-lg overflow-hidden bg-muted">
              <Image 
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTJ48wfyCrgAckVJ59QRgcxqXTN6E2lRR0I6z7v2TUFYvvPRY30s6YI2yYdCxXFaZbDg4&usqp=CAU" 
                alt="Illustration of a vibrant green ecosystem or landscape" 
                layout="fill" 
                objectFit="contain" 
                data-ai-hint="forest ecosystem"
                priority={true}
              />
               <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Trees className="w-24 h-24 text-white/70" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FeatureCard
          icon={<Leaf className="w-10 h-10 text-primary" />}
          title={t('featureRecordsTitle')}
          description={t('featureRecordsDesc')}
        />
        <FeatureCard
          icon={<UploadCloud className="w-10 h-10 text-primary" />}
          title={t('featureUploadsTitle')}
          description={t('featureUploadsDesc')}
        />
        <FeatureCard
          icon={<BrainCircuit className="w-10 h-10 text-primary" />}
          title={t('featureAiDiagnosisTitle')}
          description={t('featureAiDiagnosisDesc')}
        />
        <FeatureCard
          icon={<CheckCircle className="w-10 h-10 text-primary" />}
          title={t('featureCareTitle')}
          description={t('featureCareDesc')}
        />
      </section>

      <section className="text-center py-10">
        <h2 className="text-3xl font-semibold mb-4">{t('readyToGrowTitle')}</h2>
        <p className="text-lg text-foreground/80 mb-6 max-w-xl mx-auto">
          {t('readyToGrowSubtitle')}
        </p>
        <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href="/auth/register">{t('createAccount')}</Link>
        </Button>
      </section>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <Card className="text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
          {icon}
        </div>
        <CardTitle className="font-headline text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
