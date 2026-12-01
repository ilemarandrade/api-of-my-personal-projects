import { randomUUID } from 'node:crypto';
import handleTraductions from '../../shared/i18n/handleTraductions.js';
import {
  IResponse,
  IResponseServices,
  Lang,
} from '../../shared/types/request.js';
import { runChefAgent } from './agent/agent.js';

const MAX_MESSAGE_LENGTH = 500;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface IChatWithChef {
  file?: Express.Multer.File;
  message?: string;
  threadId?: string;
  lang: Lang;
}

export async function chatWithChef({
  file,
  message,
  lang,
  threadId,
}: IChatWithChef): Promise<
  IResponseServices<{ threadId: string; reply: string } | IResponse>
> {
  const { t } = handleTraductions(lang);

  if (threadId && !UUID_REGEX.test(threadId)) {
    return {
      statusCode: 400,
      response: { message: t('chef.invalid_thread_id') },
    };
  }

  const cleanMessage =
    typeof message === 'string' ? message.trim() : undefined;

  if (!file && !cleanMessage) {
    return {
      statusCode: 400,
      response: { message: t('chef.message_or_image_required') },
    };
  }

  if (cleanMessage && cleanMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      statusCode: 400,
      response: { message: t('chef.message_too_long') },
    };
  }

  const imageDataUrl = file
    ? `data:${file.mimetype};base64,${file.buffer.toString('base64')}`
    : undefined;

  const currentThreadId = threadId || randomUUID();

  try {
    const reply = await runChefAgent({
      imageDataUrl,
      message: cleanMessage || undefined,
      threadId: currentThreadId,
      lang,
    });
    return {
      statusCode: 200,
      response: { threadId: currentThreadId, reply },
    };
  } catch (error) {
    console.error(error);
    return { statusCode: 400, response: { message: t('chef.agent_error') } };
  }
}
