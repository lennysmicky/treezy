'use server';

import { diagnoseTreeHealth, type DiagnoseTreeHealthInput, type DiagnoseTreeHealthOutput } from '@/ai/flows/diagnose-tree-health';

export async function getTreeDiagnosis(input: DiagnoseTreeHealthInput): Promise<DiagnoseTreeHealthOutput | { error: string }> {
  try {
    // Input validation could be added here if not handled by the flow itself
    if (!input.description || input.description.trim().length < 10) {
        return { error: "Please provide a more detailed description (at least 10 characters)." };
    }
    const result = await diagnoseTreeHealth(input);
    return result;
  } catch (error) {
    console.error("Error in getTreeDiagnosis server action:", error);
    return { error: "Failed to get diagnosis. Please try again later." };
  }
}
