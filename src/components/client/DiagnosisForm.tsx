
'use client';

import type { FC } from 'react';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getTreeDiagnosis } from '@/app/actions/diagnoseActions';
import type { DiagnoseTreeHealthOutput } from '@/ai/flows/diagnose-tree-health';
import { BrainCircuit, Lightbulb, AlertOctagon, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';

interface DiagnosisFormProps {
  treeName?: string;
}

const translations = {
  en: {
    formTitle: "AI-Powered Tree Diagnosis",
    formDescription: (treeName?: string) => 
      `Describe your tree's symptoms, and our AI will provide potential issues and care tips.${treeName ? ` For your tree: ${treeName}.` : ''}`,
    textareaPlaceholder: "e.g., Leaves are yellowing and have brown spots. Some branches seem brittle...",
    textareaHelpText: "Provide as much detail as possible for a better diagnosis.",
    submitButton: "Get Diagnosis",
    submitButtonLoading: "Diagnosing...",
    errorAlertTitle: "Error",
    resultTitle: "AI Diagnosis Result:",
    potentialProblemsTitle: "Potential Problems:",
    careTipsTitle: "Care Tips:",
    disclaimerText: "Disclaimer: This AI diagnosis is for informational purposes only and should not replace professional arborist advice.",
    errorMinLength: "Description must be at least 10 characters (excluding leading/trailing spaces).",
  },
  fr: {
    formTitle: "Diagnostic d'Arbre par IA",
    formDescription: (treeName?: string) => 
      `Décrivez les symptômes de votre arbre, et notre IA fournira les problèmes potentiels et des conseils d'entretien.${treeName ? ` Pour votre arbre : ${treeName}.` : ''}`,
    textareaPlaceholder: "ex: Les feuilles jaunissent et ont des taches brunes. Certaines branches semblent cassantes...",
    textareaHelpText: "Fournissez autant de détails que possible pour un meilleur diagnostic.",
    submitButton: "Obtenir le Diagnostic",
    submitButtonLoading: "Diagnostic en cours...",
    errorAlertTitle: "Erreur",
    resultTitle: "Résultat du Diagnostic IA :",
    potentialProblemsTitle: "Problèmes Potentiels :",
    careTipsTitle: "Conseils d'Entretien :",
    disclaimerText: "Avertissement : Ce diagnostic IA est à titre informatif uniquement et ne doit pas remplacer l'avis d'un arboriculteur professionnel.",
    errorMinLength: "La description doit comporter au moins 10 caractères (sans compter les espaces au début et à la fin).",
  }
};

const DiagnosisForm: FC<DiagnosisFormProps> = ({ treeName }) => {
  const { language } = useAuth();
  const [description, setDescription] = useState('');
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnoseTreeHealthOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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
    return entry || key.toString();
  }, [language]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null); // Clear previous errors first

    if (description.trim().length < 10) {
      setError(t('errorMinLength'));
      return;
    }

    setIsLoading(true);
    setDiagnosisResult(null);

    const result = await getTreeDiagnosis({ description });

    if ('error' in result) {
      setError(result.error);
    } else {
      setDiagnosisResult(result);
    }
    setIsLoading(false);
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline flex items-center"><BrainCircuit className="mr-2 h-6 w-6 text-primary"/>{t('formTitle')}</CardTitle>
        <CardDescription>
          {t('formDescription', treeName)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              placeholder={t('textareaPlaceholder')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
              minLength={10} // HTML5 minLength still applies to raw value
              className="bg-background"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {t('textareaHelpText')}
            </p>
          </div>
          <Button type="submit" disabled={isLoading || description.trim().length < 10} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
            {isLoading ? (
              <>
                <Sparkles className="mr-2 h-4 w-4 animate-spin" /> {t('submitButtonLoading')}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" /> {t('submitButton')}
              </>
            )}
          </Button>
        </form>

        {isLoading && (
          <div className="mt-6 space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-8 w-1/3 mt-2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="mt-6">
            <AlertOctagon className="h-4 w-4" />
            <AlertTitle>{t('errorAlertTitle')}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {diagnosisResult && !isLoading && (
          <div className="mt-6 space-y-6 p-4 border rounded-md bg-primary/5">
            <h3 className="text-xl font-semibold font-headline text-primary flex items-center">
              <Lightbulb className="mr-2 h-5 w-5" /> {t('resultTitle')}
            </h3>
            <div>
              <h4 className="text-lg font-medium mb-1 font-headline text-accent">{t('potentialProblemsTitle')}</h4>
              <p className="text-sm whitespace-pre-wrap">{diagnosisResult.diagnosis.potentialProblems}</p>
            </div>
            <div>
              <h4 className="text-lg font-medium mb-1 font-headline text-accent">{t('careTipsTitle')}</h4>
              <p className="text-sm whitespace-pre-wrap">{diagnosisResult.diagnosis.careTips}</p>
            </div>
            <p className="text-xs text-muted-foreground">
                {t('disclaimerText')}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DiagnosisForm;
