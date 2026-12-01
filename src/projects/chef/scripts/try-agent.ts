// Run the chef agent against a local image, without Express:
//   npm run chef:try -- <path-to-image> [message]
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import dotenv from 'dotenv';
import { runChefAgent } from '../agent/agent.js';

dotenv.config();

const MIME_BY_EXTENSION: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const [imagePath, message] = process.argv.slice(2);
const usage = 'Usage: npm run chef:try -- <path-to-image> [message]';

if (!imagePath) {
  console.error(usage);
  process.exit(1);
}

const mime = MIME_BY_EXTENSION[extname(imagePath).toLowerCase()];
if (!mime) {
  console.error(
    `Unsupported image type. Use .jpg, .jpeg, .png or .webp\n${usage}`
  );
  process.exit(1);
}

const imageDataUrl = `data:${mime};base64,${readFileSync(imagePath).toString(
  'base64'
)}`;

const reply = await runChefAgent({
  imageDataUrl,
  message,
  threadId: randomUUID(),
  lang: 'es',
});
console.log(reply);
