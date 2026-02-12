'use server';
/**
 * @fileOverview A Genkit flow for generating creative and engaging event descriptions based on event name and type.
 *
 * - generateEventDescription - A function that handles the event description generation process.
 * - EventDescriptionGenerationInput - The input type for the generateEventDescription function.
 * - EventDescriptionGenerationOutput - The return type for the generateEventDescription function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EventDescriptionGenerationInputSchema = z.object({
  eventName: z.string().describe("The name of the event for which to generate a description."),
  eventType: z.string().describe("The type of the event (e.g., 'technical', 'cultural', 'sports')."),
});
export type EventDescriptionGenerationInput = z.infer<typeof EventDescriptionGenerationInputSchema>;

const EventDescriptionGenerationOutputSchema = z.object({
  description: z.string().describe("A creative and engaging description for the event."),
});
export type EventDescriptionGenerationOutput = z.infer<typeof EventDescriptionGenerationOutputSchema>;

export async function generateEventDescription(
  input: EventDescriptionGenerationInput
): Promise<EventDescriptionGenerationOutput> {
  return generateEventDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'eventDescriptionPrompt',
  input: { schema: EventDescriptionGenerationInputSchema },
  output: { schema: EventDescriptionGenerationOutputSchema },
  prompt: `You are a creative copywriter for a college fest. Your task is to generate a short, engaging, and creative description for an event.

Event Name: {{{eventName}}}
Event Type: {{{eventType}}}

Please provide an attractive description for this event. Focus on making it sound exciting and appealing to college students. Your response should only contain the description text.
`
});

const generateEventDescriptionFlow = ai.defineFlow(
  {
    name: 'generateEventDescriptionFlow',
    inputSchema: EventDescriptionGenerationInputSchema,
    outputSchema: EventDescriptionGenerationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
