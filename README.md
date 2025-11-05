# Agentic Chat Endpoint

An Express.js server with an agentic chat endpoint powered by Open AI (GROQ). The endpoint can reason about queries, use external tools like web search, and stream JSON responses.

## Features

- **Agentic Reasoning**: The AI analyzes queries and determines when to use tools
- **Tool Calling**: Built-in web search capability for real-time information
- **Streaming JSON**: Responses stream as JSON objects showing reasoning, tool calls, and final answers
- **TypeScript**: Fully typed for better development experience

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure your Anthropic API key in `.env`:

API key is shared publicly, git was not allowing to share secrets.

```
GROQ_API_KEY=your_api_key_here
PORT=3000
```

4. Start the server:

For development with hot reload:
```bash
npm run dev
```

## Usage

### Chat Endpoint

**POST** `/chat`

Request body:
```json
{
  "query": "Explain the state of AI in 2025?"
}
```

Response: Streaming JSON with newline-separated events

Example events:

```json
{"type":"reasoning","content":"Analyzing your query and determining the best approach..."}
{"type":"reasoning","content":"I need to use web_search to get more information..."}
{"type":"tool_call","tool":"web_search","input":"{\"query\":\"AI 2025\"}","output":"<search results>"}
{"type":"response","content":"Based on current information..."}
```

### Event Types

- `reasoning`: Shows the AI's thought process
- `tool_call`: Displays when and how tools are used
  - `tool`: Name of the tool used
  - `input`: Input parameters
  - `output`: Tool results
- `response`: Final answer to the query

### Example with curl

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"query": "What are the latest developments in quantum computing?"}'
```

## Architecture

- `src/server.ts`: Express server with `/chat` endpoint
- `src/agent.ts`: Agentic chat implementation using Claude AI
- `src/tools.ts`: Tool definitions and execution logic
- `src/types.ts`: TypeScript type definitions

## Available Tools

- **web_search**: Searches the web for current information using DuckDuckGo API
