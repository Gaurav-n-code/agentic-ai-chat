import OpenAI from "openai";
import { tools, executeTool } from "./tools";
import { StreamEvent } from "./types";

export class AIChat {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }

  async *processQuery(query: string): AsyncGenerator<StreamEvent> {
    yield {
      type: "reasoning",
      content: "Analyzing your query and determining the best approach...",
    };

    const messages: any[] = [
      { role: "user", content: query },
    ];

    let continueLoop = true;
    let iterationCount = 0;
    const maxIterations = 5;

    while (continueLoop && iterationCount < maxIterations) {
      iterationCount++;

      const completion = await this.client.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages,
        tools: tools as any,
        temperature: 0.7,
      });

      const choice = completion.choices[0];
      const message = choice.message;

      if (message.tool_calls && message.tool_calls.length > 0) {
        for (const toolCall of message.tool_calls) {
          yield {
            type: "reasoning",
            content: `I need to use ${toolCall.function.name} to get more information...`,
          };

          const input = JSON.parse(toolCall.function.arguments);
          const toolResult = await executeTool(toolCall.function.name, input);

          yield {
            type: "tool_call",
            tool: toolCall.function.name,
            input: JSON.stringify(input),
            output: toolResult,
          };

          // Continue chat with tool result
          messages.push({ role: "assistant", content: message.content });
          messages.push({
            role: "user",
            content: `Tool result for ${toolCall.function.name}: ${toolResult}`,
          });
        }
      } else {
        // Normal text response
        if (message.content) {
          yield { type: "response", content: message.content };
        }
        continueLoop = false;
      }
    }

    if (iterationCount >= maxIterations) {
      yield {
        type: "response",
        content: "I've reached the maximum number of tool calls. Please refine your query.",
      };
    }
  }
}
