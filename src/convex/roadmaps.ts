"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";

export const generateRoadmap = action({
  args: {
    username: v.string(),
    nicheName: v.string(),
    originalInterests: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!apiKey) {
      throw new Error("OpenRouter API key not configured.");
    }

    const prompt = `You are an expert learning path designer. Create a detailed, personalized learning roadmap for someone interested in "${args.nicheName}" who also enjoys: ${args.originalInterests.join(", ")}.

Generate a structured JSON roadmap with the following format:
{
  "niche_id": "unique-id",
  "niche_name": "${args.nicheName}",
  "description": "Brief overview of this niche and why it's interesting",
  "difficulty_level": "beginner|intermediate|advanced",
  "estimated_total_weeks": number,
  "phases": [
    {
      "phase_number": 1,
      "phase_name": "Phase name",
      "duration_weeks": number,
      "learning_objectives": ["objective 1", "objective 2"],
      "resources": [
        {
          "type": "course|book|project|community",
          "title": "Resource title",
          "url": "https://example.com",
          "description": "Brief description"
        }
      ],
      "milestone_project": "A concrete project to build",
      "success_criteria": ["criterion 1", "criterion 2"]
    }
  ],
  "related_niches": ["related niche 1", "related niche 2"],
  "community_resources": [
    {
      "name": "Community name",
      "url": "https://example.com",
      "description": "Brief description"
    }
  ]
}

Make the roadmap practical, actionable, and inspiring. Include 4-6 phases that progressively build skills.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://wonderatlas.app",
        "X-Title": "WonderAtlas Roadmap Generator",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an expert learning path designer. Always respond with valid JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 3000,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const roadmapData = JSON.parse(content);

    return roadmapData;
  },
});
