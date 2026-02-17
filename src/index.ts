import { Agent } from "./agent.js";
import { webSearchTool } from "./tools.js";
import * as readline from "readline";

const agent = new Agent({
  apiKey: process.env.OPENROUTER_API_KEY!,
  model: "openrouter/auto", // or 'openrouter/auto'
  instructions: `You are a precise research assistant. 
When asked any question:
1. ALWAYS use the web_search tool to find current, factual information
2. Give a concise, direct answer (2-4 sentences max for simple questions)
3. Answer should be in pointers instead of long paragraph sentences. Each pointer should be in a new line.
4. Back every claim with the sources you found
5. Cite sources at the end as: [Source: title - url]
Never answer from memory alone. Always search first.`,
  tools: [webSearchTool],
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log("🤖 Search Agent ready. Ask me anything. (Ctrl+C to exit)\n");

const prompt = () => {
  rl.question("You: ", async (input) => {
    if (!input.trim()) return prompt();
    console.log("\nAgent: ");
    const response = await agent.send(input);
    console.log(response + "\n");
    prompt();
  });
};

prompt();
