import { tool } from "@openrouter/sdk";
import { z } from "zod";

export const webSearchTool = tool({
  name: "web_search",
  description:
    "Search the web for current, factual information. Use this for any question that requires up-to-date or research-backed answers.",
  inputSchema: z.object({
    query: z.string().describe("The search query to look up"),
  }),
  execute: async ({ query }) => {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        search_depth: "advanced", // deep search
        include_answer: true, // get a direct answer
        include_raw_content: false,
        max_results: 5,
      }),
    });

    const data = await res.json();

    // Return the answer + top sources
    return {
      answer: data.answer,
      sources: data.results.map((r: any) => ({
        title: r.title,
        url: r.url,
        snippet: r.content?.slice(0, 300),
      })),
    };
  },
});
