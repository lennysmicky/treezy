'use client';

import type { FC } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getTreeDiagnosis } from '@/app/actions/diagnoseActions';
import type { DiagnoseTreeHealthOutput } from '@/ai/flows/diagnose-tree-health';
import { BrainCircuit, Lightbulb, AlertOctagon, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from '@/components/ui/skeleton';

interface DiagnosisFormProps {
  treeName?: string;
}

const DiagnosisForm: FC<DiagnosisFormProps> = ({ treeName }) => {
  const [description, setDescription] = useState('');
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnoseTreeHealthOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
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
        <CardTitle className="font-headline flex items-center"><BrainCircuit className="mr-2 h-6 w-6 text-primary"/>AI-Powered Tree Diagnosis</CardTitle>
        <CardDescription>
          Describe your tree&apos;s symptoms, and our AI will provide potential issues and care tips.
          {treeName && ` For your tree: ${treeName}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              placeholder="e.g., Leaves are yellowing and have brown spots. Some branches seem brittle..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
              minLength={10}
              className="bg-background"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Provide as much detail as possible for a better diagnosis.
            </p>
          </div>
          <Button type="submit" disabled={isLoading || description.length < 10} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
            {isLoading ? (
              <>
                <Sparkles className="mr-2 h-4 w-4 animate-spin" /> Diagnosing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" /> Get Diagnosis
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
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {diagnosisResult && !isLoading && (
          <div className="mt-6 space-y-6 p-4 border rounded-md bg-primary/5">
            <h3 className="text-xl font-semibold font-headline text-primary flex items-center">
              <Lightbulb className="mr-2 h-5 w-5" /> AI Diagnosis Result:
            </h3>
            <div>
              <h4 className="text-lg font-medium mb-1 font-headline text-accent">Potential Problems:</h4>
              <p className="text-sm whitespace-pre-wrap">{diagnosisResult.diagnosis.potentialProblems}</p>
            </div>
            <div>
              <h4 className="text-lg font-medium mb-1 font-headline text-accent">Care Tips:</h4>
              <p className="text-sm whitespace-pre-wrap">{diagnosisResult.diagnosis.careTips}</p>
            </div>
            <p className="text-xs text-muted-foreground">
                Disclaimer: This AI diagnosis is for informational purposes only and should not replace professional arborist advice.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DiagnosisForm;
