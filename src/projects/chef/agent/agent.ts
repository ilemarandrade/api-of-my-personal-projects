import { Lang } from '../../../shared/types/request.js';
import { createAgent, HumanMessage, initChatModel } from 'langchain';
import { CHEF_MODEL } from './model.js';
import { tools } from './tools/index.js';
import { systemPromptChef } from './prompt.js';
import { LangChainTracer } from '@langchain/core/tracers/tracer_langchain';
import { MemorySaver } from '@langchain/langgraph';

const checkpointer = new MemorySaver();

export interface ChefAgentInput {
  // data URL: `data:<mime>;base64,<...>`
  imageDataUrl?: string;
  message?: string;
  threadId: string;
  lang: Lang;
}

// Single public entry point of the agent; knows nothing about Express.
export async function runChefAgent(input: ChefAgentInput): Promise<string> {
  const model = await initChatModel(CHEF_MODEL, {
    temperature: 1,
  });

  const agent = createAgent({
    model,
    tools: tools,
    systemPrompt: systemPromptChef,
    checkpointer,
  });

  const userMessage = new HumanMessage({
    content: [
      ...(input.message ? [{ type: 'text', text: input.message }] : []),
      ...(input.imageDataUrl
        ? [{ type: 'image_url', image_url: { url: input.imageDataUrl } }]
        : []),
    ],
  });

  const response = await agent.invoke(
    { messages: [userMessage] },
    {
      callbacks: [
        new LangChainTracer({
          projectName: process.env.LANGSMITH_PROJECT_CHEF,
        }),
      ],
      configurable: { thread_id: input.threadId },
    }
  );

  const text = response.messages.at(-1)?.text;
  if (!text) throw new Error('Empty agent response');
  return text;
}
