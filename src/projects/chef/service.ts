import handleTraductions from '../../shared/i18n/handleTraductions.js';
import {
  IResponse,
  IResponseServices,
  Lang,
} from '../../shared/types/request.js';
import { runChefAgent } from './agent/agent.js';

const MAX_PREFERENCES_LENGTH = 500;

interface ISuggestMeal {
  file?: Express.Multer.File;
  preferences?: string;
  lang: Lang;
}

export async function suggestMeal({
  file,
  preferences,
  lang,
}: ISuggestMeal): Promise<IResponseServices<{ suggestion: string } | IResponse>> {
  const { t } = handleTraductions(lang);

  if (!file) {
    return { statusCode: 400, response: { message: t('chef.image_required') } };
  }

  const cleanPreferences =
    typeof preferences === 'string' ? preferences.trim() : undefined;

  if (cleanPreferences && cleanPreferences.length > MAX_PREFERENCES_LENGTH) {
    return {
      statusCode: 400,
      response: { message: t('chef.preferences_too_long') },
    };
  }

  const imageDataUrl = `data:${file.mimetype};base64,${file.buffer.toString(
    'base64'
  )}`;

  try {
    const suggestion = await runChefAgent({
      imageDataUrl,
      preferences: cleanPreferences || undefined,
      lang,
    });
    return { statusCode: 200, response: { suggestion } };
  } catch (error) {
    console.error(error);
    return { statusCode: 400, response: { message: t('chef.agent_error') } };
  }
}
