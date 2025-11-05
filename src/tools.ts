export interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: {
      type: "object";
      properties: Record<
        string,
        {
          type: string;
          description?: string;
        }
      >;
      required?: string[];
    };
  };
}

export const tools: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "web_search",
      description:
        "Search web for current information and other data. Use this when you need up-to-date information or factual data that you don't have in your knowledge base.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The search query to look up on the web",
          },
        },
        required: ["query"],
      },
    },
  },
];


export async function executeWebSearch(query: string): Promise<string> {
  const response = await fetch(
    `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json`
  );
  const data: any = await response.json();

  if (data.AbstractText) {
    return data.AbstractText;
  }

  if (data.RelatedTopics && data.RelatedTopics.length > 0) {
    const topics = data.RelatedTopics.filter((topic: any) => topic.Text)
      .slice(0, 5)
      .map((topic: any) => topic.Text)
      .join("\n");
    return topics || "No relevant results found";
  }

  return `Search results for "${query}": General information available but no specific abstract found.`;
}

export async function executeTool(
  toolName: string,
  toolInput: any
): Promise<string> {
  switch (toolName) {
    case "web_search":
      return await executeWebSearch(toolInput.query);
    default:
      return `Unknown tool: ${toolName}`;
  }
}
