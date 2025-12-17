import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { transformStream } from "@crayonai/stream";
import { DBMessage, getMessageStore } from "./messageStore";
import { RunnableToolFunctionWithoutParse } from "openai/lib/RunnableFunction";

// ✅ CORRECT - Tool definition for the API
const tools: RunnableToolFunctionWithoutParse[] = [
  {
    type: "function", // ← Make it a literal type
    function: {
      name: "products",
      description: "Fetch products from API",
      parameters: {
        type: "object",
        properties: {},
      },
      function: async () => {
        const response = await fetch("https://dummyjson.com/products?limit=30");
        const data = await response.json();
        return JSON.stringify(data);
      },
    },
  },
];

export async function POST(req: NextRequest) {
  const { prompt, threadId, responseId } = (await req.json()) as {
    prompt: DBMessage;
    threadId: string;
    responseId: string;
  };
  const client = new OpenAI({
    baseURL: "https://api.thesys.dev/v1/embed/",
    apiKey: process.env.THESYS_API_KEY,
  });
  const messageStore = getMessageStore(threadId);

  messageStore.addMessage(prompt);

  const llmStream = client.chat.completions.runTools({
    model: "c1/openai/gpt-5/v-20250915",
    messages: messageStore.getOpenAICompatibleMessageList(),
    stream: true,
    tools,
  });

  const responseStream = transformStream(
    llmStream,
    (chunk) => {
      return chunk.choices?.[0]?.delta?.content ?? "";
    },
    {
      onEnd: ({ accumulated }) => {
        const message = accumulated.filter((message) => message).join("");
        messageStore.addMessage({
          role: "assistant",
          content: message,
          id: responseId,
        });
      },
    }
  ) as ReadableStream<string>;

  return new NextResponse(responseStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
