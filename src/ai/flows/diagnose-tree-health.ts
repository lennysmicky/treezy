// 'use server';

/**
 * @fileOverview An AI agent that diagnoses tree health and provides care tips.
 *
 * - diagnoseTreeHealth - A function that handles the tree health diagnosis process.
 * - DiagnoseTreeHealthInput - The input type for the diagnoseTreeHealth function.
 * - DiagnoseTreeHealthOutput - The return type for the diagnoseTreeHealth function.
 */

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiagnoseTreeHealthInputSchema = z.object({
  description: z
    .string()
    .describe('The description of the tree health, including symptoms.'),
});
export type DiagnoseTreeHealthInput = z.infer<typeof DiagnoseTreeHealthInputSchema>;

const DiagnoseTreeHealthOutputSchema = z.object({
  diagnosis: z.object({
    potentialProblems: z.string().describe('Potential problems the tree might have (diseases, pests).'),
    careTips: z.string().describe('Plant care tips to improve the tree health.'),
  }),
});
export type DiagnoseTreeHealthOutput = z.infer<typeof DiagnoseTreeHealthOutputSchema>;

export async function diagnoseTreeHealth(input: DiagnoseTreeHealthInput): Promise<DiagnoseTreeHealthOutput> {
  return diagnoseTreeHealthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnoseTreeHealthPrompt',
  input: {schema: DiagnoseTreeHealthInputSchema},
  output: {schema: DiagnoseTreeHealthOutputSchema},
  prompt: `You are an expert arborist specializing in diagnosing tree illnesses and providing care tips.

You will use the description of the tree's health to diagnose potential problems and suggest care tips.

Description: {{{description}}}`,
});

const diagnoseTreeHealthFlow = ai.defineFlow(
  {
    name: 'diagnoseTreeHealthFlow',
    inputSchema: DiagnoseTreeHealthInputSchema,
    outputSchema: DiagnoseTreeHealthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
