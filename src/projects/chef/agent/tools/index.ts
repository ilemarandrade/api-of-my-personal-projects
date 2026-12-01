// TODO (práctica LangChain):
// Aquí vas sumando las tools del agente; agent.ts las recibe todas desde `tools`.
//  - Crea cada tool con `tool()` de 'langchain', con un `name`, una
//    `description` clara (el modelo decide usarla según ella) y un
//    `schema` de zod para sus argumentos.
//  - Ideas: buscar recetas en una API pública, info nutricional de un
//    ingrediente, convertir unidades (tazas ↔ gramos).
//  - Una tool por archivo en esta carpeta y regístrala en el array.
//  - Cuando agregues la primera, cambia el tipo `unknown[]` por el de LangChain.
export const tools: unknown[] = [];
