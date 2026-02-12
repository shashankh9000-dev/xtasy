'use server';
/**
 * @fileOverview A Genkit flow to generate concise, engaging insights and commentary on team rankings.
 *
 * - generateRankingInsights - A function that generates insights based on team ranking data.
 * - RankingInsightsInput - The input type for the generateRankingInsights function.
 * - RankingInsightsOutput - The return type for the generateRankingInsights function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

/**
 * Schema for individual team data within the ranking insights input.
 */
const TeamDataSchema = z.object({
  name: z.string().describe('The name of the team.'),
  currentRank: z.number().int().positive().describe('The current rank of the team.'),
  overallPoints: z.number().int().min(0).describe('The total points accumulated by the team.'),
  previousRank: z.number().int().positive().optional().describe('The rank of the team in the previous update (optional, for tracking movements).'),
  gamePoints: z.array(z.object({
    gameName: z.string().describe('The name of the game.'),
    points: z.number().int().min(0).describe('Points scored by the team in this specific game.'),
  })).describe('Points scored by the team in individual games.'),
});

/**
 * Input schema for the ranking insights generation flow.
 */
const RankingInsightsInputSchema = z.object({
  teams: z.array(TeamDataSchema).describe('An array of team data, including their current and previous performance.'),
});
export type RankingInsightsInput = z.infer<typeof RankingInsightsInputSchema>;

/**
 * Output schema for the ranking insights generation flow.
 */
const RankingInsightsOutputSchema = z.object({
  commentary: z.string().describe('A concise and engaging commentary on the current team rankings, highlighting top performers, significant movements, and overall competitive trends.'),
});
export type RankingInsightsOutput = z.infer<typeof RankingInsightsOutputSchema>;

/**
 * Generates concise, engaging insights and commentary on current team rankings.
 * This function acts as a wrapper for the Genkit flow `rankingInsightsFlow`.
 *
 * @param input - An object containing an array of team data for analysis.
 * @returns A promise that resolves to an object containing the generated commentary string.
 */
export async function generateRankingInsights(input: RankingInsightsInput): Promise<RankingInsightsOutput> {
  return rankingInsightsFlow(input);
}

/**
 * Defines the Genkit prompt for generating ranking insights.
 * This prompt instructs the LLM to act as an energetic sports commentator and analyze team data.
 */
const rankingInsightsPrompt = ai.definePrompt({
  name: 'rankingInsightsPrompt',
  input: { schema: RankingInsightsInputSchema },
  output: { schema: RankingInsightsOutputSchema },
  prompt: `You are an energetic sports commentator for a college fest. Your task is to analyze the provided team ranking data and generate a concise, engaging, and enthusiastic commentary.

Highlight the following:
1.  **Top Performers**: Mention the top 3-5 teams, their overall points, and any standout game performances.
2.  **Significant Movements**: Identify any teams that have made notable jumps or drops in rank (if previous ranks are available).
3.  **Competitive Trends**: Comment on overall competition, close contests, and any emerging patterns.
4.  **Engaging Tone**: Use lively language, perhaps some rhetorical questions, and build excitement for upcoming events.

Format the output as a single block of commentary. Do not use headings or bullet points in the final output.

Here is the current team ranking data:
{{#each teams}}
Team: {{this.name}}
Current Rank: {{this.currentRank}}
Overall Points: {{this.overallPoints}}
{{#if this.previousRank}}Previous Rank: {{this.previousRank}}{{/if}}
Game Points:
{{#each this.gamePoints}}  - {{this.gameName}}: {{this.points}}
{{/each}}
---
{{/each}}
`,
});

/**
 * Defines the Genkit flow for generating ranking insights.
 * This flow uses the `rankingInsightsPrompt` to process the input team data.
 */
const rankingInsightsFlow = ai.defineFlow(
  {
    name: 'rankingInsightsFlow',
    inputSchema: RankingInsightsInputSchema,
    outputSchema: RankingInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await rankingInsightsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate ranking insights.');
    }
    return output;
  }
);
