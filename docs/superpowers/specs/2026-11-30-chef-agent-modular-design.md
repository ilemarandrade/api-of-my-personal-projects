# Diseño: API modular por proyecto + agente "Chef personal"

Fecha: 2026-11-30

## Intención

La API de este repo es la API del portafolio. Hoy solo sirve un proyecto (la wallet), organizado por capas (`routes/`, `controllers/`, `services/`, `models/`). Se va a sumar un segundo proyecto, el **Chef personal**: un agente que recibe una foto de ingredientes (nevera, despensa) y propone qué cocinar.

El chef es la **práctica de un curso** de LangChain. Lo que importa es aprender a armar un agente (modelo, prompt, tools) con LangChain + OpenAI y ver sus trazas en LangSmith. El usuario quiere escribir él mismo la parte de LangChain, de forma progresiva. Por eso aquí se entregan la estructura y el cableado, y el agente queda como stub con TODOs.

## Objetivos

1. Reorganizar la API en **módulos por proyecto**, para que cada proyecto viva aislado aunque compartan repo.
2. Crear el módulo `chef` con un endpoint que funcione de punta a punta desde el día uno (con un agente stub).
3. Dejar el esqueleto de `agent/` listo para que el usuario lo implemente con LangChain pieza por pieza.
4. Pasar el despliegue de Vercel a Railway.

## No-objetivos

- Implementar la lógica real del agente con LangChain (la hace el usuario).
- Tests automatizados (el repo no tiene suite; se verifica con `tsc` y levantando la API).
- Cambiar el comportamiento o las URLs de la wallet.
- Frontend.

## Anti-objetivos (sería un fracaso aunque funcione)

- Romper cualquier endpoint actual de la wallet o auth, o cambiar sus rutas o respuestas.
- Que el chef dependa de algo de la wallet (auth, modelos, Mongo).
- Que el endpoint público del chef permita gastar tokens de OpenAI sin límite.
- Entregar el agente ya resuelto: quita el valor de la práctica.

## Restricciones

- TypeScript ESM, `strict`, `noUnusedLocals/Parameters`. Los imports relativos llevan `.js`.
- Los paquetes de LangChain (`langchain`, `@langchain/core`, `@langchain/openai`) resuelven vía `exports`, y `"moduleResolution": "node"` no los entiende. Hay que pasar a `"module": "NodeNext"` y `"moduleResolution": "NodeNext"`. Si la versión de LangChain exige un TypeScript más nuevo que `^5.0.4`, se actualiza.
- Node 22 en local. Railway debe usar Node ≥ 20 (fijar `"engines"`).
- Modelo económico de OpenAI con visión: `gpt-4o-mini`.
- Sin tests: cada paso se valida con `npx tsc --noEmit` y arrancando el servidor.

## Enfoques considerados

- **A. Módulos por proyecto y migrar la wallet ahora** — *elegido.* Queda coherente desde el primer día, con una sola convención. Su costo es mover código que funciona y no tiene tests. Se mitiga con una migración mecánica en un commit propio, verificada antes de tocar el chef.
- **B. Crear solo `projects/chef/` y migrar la wallet después.** Menos riesgo inmediato, pero dos convenciones conviviendo. Descartado por el usuario.
- **C. npm workspaces (un paquete por proyecto).** Aísla dependencias, pero es demasiada infraestructura para un portafolio y complica el deploy.

## Decisiones (del usuario)

- Lenguaje: TypeScript, dentro de este repo.
- Organización: enfoque A.
- **Auth pertenece a la wallet**, no es compartido. Los proyectos nuevos no lo heredan.
- Deploy: Railway (se abandona Vercel).
- Reparto del trabajo: se hacen la migración, el cableado Express, el tsconfig, las dependencias y los scripts. En `agent/` se dejan archivos con firmas, TODOs explicativos y un stub que devuelve texto fijo.

## Estructura objetivo

```
src/
  index.ts                 ← dotenv, Mongo, middlewares globales, monta routers
  shared/
    i18n/
      handleTraductions.ts
      en.ts
      es.ts                ← exporta TypesTraductions
    types/
      request.ts           ← IRequest, IResponseServices, Lang (antes models/Request.ts)
  projects/
    wallet/
      index.ts             ← exporta authRouter y walletRouter
      routes/auth.ts
      routes/wallet.ts
      controllers/authControllers.ts
      controllers/walletControllers.ts
      services/authServices.ts
      services/walletServices.ts
      models/User.ts
      models/Account.ts
      middlewares/verify_user_token.ts
      mails/recoveryPassword.ts
      utils/encryptPassword.ts
      utils/formatNumberDecimal.ts
      utils/sendEmail.ts
    chef/
      index.ts             ← exporta chefRouter
      routes.ts
      controller.ts
      service.ts
      agent/
        model.ts
        prompt.ts
        tools/index.ts
        agent.ts
      scripts/try-agent.ts
```

### Montaje en `src/index.ts` (las URLs no cambian)

```ts
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/wallet', verifyUserToken, walletRouter); // o el verify dentro de walletRouter
app.use('/api/v1/chef', chefRouter);
```

La conexión a Mongo se queda en `index.ts` como infraestructura del servidor. La verificación SMTP (`transporter.verify`) se mueve a la wallet (se dispara al importar su `index.ts` o con una función `initWallet()` que llama `index.ts`; decide el builder).

### Reglas de dependencia

- `projects/*` puede importar de `shared/`.
- `shared/` no importa de `projects/`.
- Un proyecto no importa de otro proyecto.

### i18n

Un archivo por idioma, como hoy. Las claves existentes **no se renombran**. Las del chef van bajo `chef.*`, en `en.ts` y `es.ts`.

## Módulo chef

### Endpoint

`POST /api/v1/chef/suggest` — público.

- **Rate limit** por IP con `express-rate-limit`: 10 requests/hora, aplicado solo a este router. Al excederse, responde 429 con un mensaje traducido.
- **Upload** con `multer` (memoryStorage):
  - campo `image`, obligatorio
  - máximo 4 MB
  - tipos `image/jpeg`, `image/png`, `image/webp`
  - campo de texto opcional `preferences` (p. ej. "vegetariano, sin gluten")
- Header `lang` (`en` por defecto), como en el resto de la API.
- Respuesta 200: `{ suggestion: string }` (texto libre por ahora).
- Errores:
  - 400 traducido si falta la imagen, el tipo es inválido o se excede el tamaño. Los errores de multer se convierten a este formato.
  - 400 traducido si falla el agente, siguiendo el contrato `IResponseServices`: el servicio nunca lanza al controller.

### Capas

- `controller.ts`: lee `lang`, `req.file` y `req.body.preferences`, llama al servicio y responde `res.status(statusCode).send(response)`.
- `service.ts`: valida la entrada y convierte el buffer a data URL base64. Llama a `runChefAgent({ imageDataUrl, mimeType, preferences, lang })`, captura errores y devuelve `IResponseServices<{ suggestion: string }>`.
- `agent/` **no depende de Express**. Su única entrada pública es `runChefAgent(input): Promise<string>` en `agent/agent.ts`.

### Esqueleto de `agent/` (lo implementa el usuario)

Cada archivo lleva un comentario `TODO` que explica qué va ahí, sin dar la solución completa.

- `model.ts`: TODO para instanciar `ChatOpenAI` de `@langchain/openai` con `gpt-4o-mini`. Por ahora exporta una constante con el nombre del modelo.
- `prompt.ts`: exporta `getSystemPrompt(lang)` con un prompt base de chef en en/es, ya escrito como punto de partida editable.
- `tools/index.ts`: exporta `tools = []`. TODO con ejemplos de ideas de tools (buscar recetas, info nutricional, convertir unidades) y una referencia a `tool()` de LangChain con un schema zod.
- `agent.ts`: exporta `runChefAgent`. **Stub:** devuelve un texto fijo que menciona las preferencias recibidas. TODO con los pasos:
  1. crear el agente con modelo, prompt y tools;
  2. construir el mensaje humano con la imagen como bloque `image_url` (data URL);
  3. invocar el agente y devolver el texto final.

### `scripts/try-agent.ts`

Recibe la ruta de una imagen local (y preferencias opcionales) por argumentos. Carga `.env`, lee la imagen, llama a `runChefAgent` e imprime el resultado. Sirve para iterar el agente sin levantar la API. Se agrega el script `"chef:try": "tsc && node dist/projects/chef/scripts/try-agent.js"`.

### LangSmith

No requiere código: con `LANGSMITH_TRACING=true`, `LANGSMITH_API_KEY` y `LANGSMITH_PROJECT` en el entorno, LangChain envía las trazas solo.

## Despliegue: Railway

- Eliminar `vercel.json`.
- Scripts:
  - `"build": "tsc"`
  - `"start": "node dist/index.js"`
  - `dev` se mantiene
- `"engines": { "node": ">=20" }`.
- Agregar `/dist` a `.gitignore`.
- `.env.example` con todas las variables (sin valores): `MONGO_URL`, `PORT`, `SECRET_JWT`, `EMAIL_TO_SEND_EMAIL`, `PASSWORD_TO_SEND_EMAIL`, `OPENAI_API_KEY`, `LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT`.
- Railway confía en un proxy: configurar `app.set('trust proxy', 1)` para que el rate limit vea la IP real.

## Dependencias nuevas

- Runtime: `langchain`, `@langchain/core`, `@langchain/openai`, `zod`, `multer`, `express-rate-limit`.
- Dev: `@types/multer`.

Se instalan aunque el agente sea stub, para que el usuario empiece a escribir LangChain sin tocar configuración.

## Orden de trabajo

1. tsconfig NodeNext + scripts + Railway + `.gitignore` + `.env.example`. Verificar con `tsc` y arrancando el servidor.
2. Migración de la wallet a `projects/wallet` + `shared/` (commit propio). Verificar con `tsc`, arrancando el servidor y probando login y check_balance a mano.
3. Módulo chef con stub, rate limit y upload. Verificar con `tsc` y con un `curl` multipart que devuelva el texto del stub, más los casos de error (sin imagen, tipo inválido).
4. Actualizar `CLAUDE.md` (estructura y comandos) y correr `graphify update .`.

## Calls del diseñador (revisables)

- La verificación SMTP pasa a la wallet.
- Las claves de i18n existentes no se renombran.
- El límite de 4 MB se mantiene aunque Railway no lo exija (costo en tokens).
- 10 requests/hora por IP.
- La respuesta inicial es texto libre; la salida estructurada con zod queda como paso del usuario.
- Se corrige el nombre de la carpeta `midlewares` → `middlewares` durante la migración.

## Lo que queda al builder

- El nombre exacto de los archivos internos y si `verifyUserToken` se aplica en `index.ts` o dentro de `walletRouter`.
- Cómo se inicializa la verificación SMTP.
- Las versiones exactas de los paquetes y si hace falta subir TypeScript.
