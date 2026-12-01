import { Lang } from '../../../shared/types/request.js';

export interface ChefAgentInput {
  // data URL: `data:<mime>;base64,<...>`
  imageDataUrl: string;
  preferences?: string;
  lang: Lang;
}

// Single public entry point of the agent; knows nothing about Express.
export async function runChefAgent(input: ChefAgentInput): Promise<string> {
  // Hook to exercise the API error path. Remove it once the real agent exists.
  if (process.env.CHEF_STUB_FAIL === '1') {
    throw new Error('stub failure');
  }

  // TODO (práctica LangChain): reemplaza este stub por el agente real.
  //  1. Crea el agente con `createAgent` de 'langchain', pasándole el modelo
  //     de model.ts, `systemPrompt: getSystemPrompt(input.lang)` y `tools`
  //     de tools/index.ts.
  //  2. Construye el mensaje humano con contenido multimodal:
  //     un bloque de texto (incluye input.preferences si vienen) y un bloque
  //     `{ type: 'image_url', image_url: { url: input.imageDataUrl } }`.
  //  3. Llama `agent.invoke({ messages: [...] })` y devuelve el texto del
  //     último mensaje.
  //  4. Para que las trazas vayan al proyecto de LangSmith del chef, pasa en
  //     el invoke `{ callbacks: [new LangChainTracer({ projectName:
  //     process.env.LANGSMITH_PROJECT_CHEF })] }` (LangChainTracer viene de
  //     "@langchain/core/tracers/tracer_langchain"). Con LANGSMITH_TRACING=true
  //     verás cada paso en LangSmith.
  const prefs = input.preferences;
  if (input.lang === 'es') {
    return `[stub] Aquí el chef propondrá platos a partir de tu foto${
      prefs ? ` respetando: ${prefs}` : ''
    }.`;
  }
  return `[stub] The chef will suggest dishes from your photo here${
    prefs ? `, respecting: ${prefs}` : ''
  }.`;
}
