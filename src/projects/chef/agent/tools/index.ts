import { tavily } from '@tavily/core';
import { DynamicStructuredTool, tool } from '@langchain/core/tools';

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const webSearch = tool(
  async ({ query }: { query: string }) => {
    return await tvly.search(query);
  },

  {
    name: 'web_search',
    description:
      'Search the web for cooking and food facts only (ingredients, techniques, food safety). Never use it for anything unrelated to cooking.',
  }
);

export const tools: DynamicStructuredTool[] = [webSearch];
