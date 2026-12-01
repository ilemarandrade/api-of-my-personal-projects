import en from './en.js';
import es, { TypesTraductions } from './es.js';

const traductions: Record<string, TypesTraductions> = { en, es };

const handleTraductions = (lang: string = 'en') => {
  // unknown languages fall back to English instead of crashing
  const selectedTraductions = traductions[lang] ?? en;

  // resolves dot-paths like 'message.login.wrong_data'; '' when missing
  const t = (value: string): string => {
    const found = value
      .split('.')
      .reduce<unknown>(
        (node, key) =>
          node !== null && typeof node === 'object'
            ? (node as Record<string, unknown>)[key]
            : undefined,
        selectedTraductions
      );

    return typeof found === 'string' ? found : '';
  };

  return { t };
};

export default handleTraductions;
