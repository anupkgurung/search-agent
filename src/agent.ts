import { OpenRouter, tool, stepCountIs } from "@openrouter/sdk";
import { EventEmitter } from "eventemitter3";
import type { Tool } from "@openrouter/sdk";
import { z } from "zod";

export interface AgentConfig {
  apiKey: string;
  model?: string;
  instructions?: string;
  tools?: Tool<z.ZodTypeAny, z.ZodTypeAny>[];
}

export class Agent extends EventEmitter {
  private client: OpenRouter;
  private messages: any[] = [];
  private config: Required<AgentConfig>;

  constructor(config: AgentConfig) {
    super();
    this.client = new OpenRouter({ apiKey: config.apiKey });
    this.config = {
      apiKey: config.apiKey,
      model: config.model ?? "openrouter/auto",
      instructions: config.instructions ?? "You are a helpful assistant.",
      tools: config.tools ?? [],
    };
  }

  async send(content: string): Promise<string> {
    this.messages.push({ role: "user", content });

    const result = this.client.callModel({
      model: this.config.model,
      instructions: this.config.instructions,
      input: this.messages,
      tools: this.config.tools.length > 0 ? this.config.tools : undefined,
      stopWhen: [stepCountIs(3)],
    });

    // Stream to terminal as it comes in
    for await (const item of result.getItemsStream()) {
      if (item.type === "function_call" && item.status === "completed") {
        console.log(
          `\n🔍 Searching: "${JSON.parse(item.arguments || "{}").query}"...`,
        );
      }
    }

    const fullText = await result.getText();
    this.messages.push({ role: "assistant", content: fullText });
    return fullText;
  }
}
