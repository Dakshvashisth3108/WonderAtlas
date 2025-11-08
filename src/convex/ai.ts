"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

export const generateCuriosityMap = action({
  args: {
    interests: v.array(v.string()),
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!apiKey) {
      throw new Error("OpenRouter API key not configured. Please add OPENROUTER_API_KEY to your environment variables.");
    }

    const prompt = `You are a curiosity explorer AI. Given these user interests: ${args.interests.join(", ")}, analyze them and:

1. Find conceptual overlaps and connections between these interests
2. Predict 5-7 new, under-discovered hobbies, creative fields, or niche activities that combine or relate to these interests
3. Include both the original interests and the new discoveries

Return a JSON object with this exact structure:
{
  "nodes": [
    {
      "id": "unique-id",
      "name": "Interest/Hobby Name",
      "type": "original" or "discovery",
      "description": "Why this fits the user (2-3 sentences)",
      "howToExplore": "Specific actionable steps to get started (2-3 sentences)"
    }
  ],
  "edges": [
    {
      "source": "node-id",
      "target": "node-id"
    }
  ]
}

Make the discoveries creative, specific, and genuinely interesting. Focus on niche, under-explored areas that blend the user's interests in unique ways.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://skillscape.app",
        "X-Title": "SkillScape Curiosity Cartographer",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an expert at discovering connections between interests and suggesting unique, niche hobbies. Always respond with valid JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 2000,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const mapData = JSON.parse(content);

    // Save to session storage
    await ctx.runAction(api.sessions.saveUserSession, {
      username: args.username,
      interests: args.interests,
      mapData,
    });

    return mapData;
  },
});
