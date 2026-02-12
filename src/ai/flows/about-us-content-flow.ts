'use server';
/**
 * @fileOverview A Genkit flow for generating an initial draft of the 'About Us' section.
 *
 * - generateAboutUsContent - A function that handles the generation of 'About Us' content.
 * - GenerateAboutUsContentInput - The input type for the generateAboutUsContent function.
 * - GenerateAboutUsContentOutput - The return type for the generateAboutUsContent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateAboutUsContentInputSchema = z.object({
  festName: z.string().describe('The name of the college fest.'),
  purpose: z.string().describe('The main purpose or theme of the college fest.'),
});
export type GenerateAboutUsContentInput = z.infer<typeof GenerateAboutUsContentInputSchema>;

const GenerateAboutUsContentOutputSchema = z.object({
  aboutUsContent: z.string().describe('The generated draft for the "About Us" section.'),
});
export type GenerateAboutUsContentOutput = z.infer<typeof GenerateAboutUsContentOutputSchema>;

export async function generateAboutUsContent(input: GenerateAboutUsContentInput): Promise<GenerateAboutUsContentOutput> {
  return generateAboutUsContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAboutUsContentPrompt',
  input: { schema: GenerateAboutUsContentInputSchema },
  output: { schema: GenerateAboutUsContentOutputSchema },
  prompt: `You are an AI assistant that helps draft content for a college fest's 'About Us' section.

Generate a concise and engaging 'About Us' section based on the following details:

Fest Name: {{{festName}}}
Purpose: {{{purpose}}}

The generated content should be welcoming and informative, highlighting the spirit and objectives of the fest.
Format the output as a JSON object with a single key 'aboutUsContent' containing the generated text.`,
});

const generateAboutUsContentFlow = ai.defineFlow(
  {
    name: 'generateAboutUsContentFlow',
    inputSchema: GenerateAboutUsContentInputSchema,
    outputSchema: GenerateAboutUsContentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
