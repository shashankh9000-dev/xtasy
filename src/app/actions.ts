'use server';

import { generateAboutUsContent, GenerateAboutUsContentInput } from '@/ai/flows/about-us-content-flow';
import { generateEventDescription, EventDescriptionGenerationInput } from '@/ai/flows/event-description-generation-flow';
import { generateRankingInsights, RankingInsightsInput } from '@/ai/flows/ranking-insights-flow';

export async function generateEventDescriptionAction(input: EventDescriptionGenerationInput) {
  try {
    const output = await generateEventDescription(input);
    return { success: true, description: output.description };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate description.' };
  }
}

export async function generateAboutUsContentAction(input: GenerateAboutUsContentInput) {
  try {
    const output = await generateAboutUsContent(input);
    return { success: true, content: output.aboutUsContent };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate content.' };
  }
}

export async function generateRankingInsightsAction(input: RankingInsightsInput) {
  try {
    const output = await generateRankingInsights(input);
    return { success: true, commentary: output.commentary };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate insights.' };
  }
}
