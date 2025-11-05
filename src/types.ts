export interface ChatRequest {
  query: string;
}

export interface StreamEvent {
  type: "reasoning" | "tool_call" | "response";
  content?: string;
  tool?: string;
  input?: string;
  output?: string;
}
