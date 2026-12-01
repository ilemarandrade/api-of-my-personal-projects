import { Response } from 'express';
import { IRequest } from '../../shared/types/request.js';
import { suggestMeal } from './service.js';

const suggest = async (req: IRequest, res: Response) => {
  const { lang = 'en' } = req.headers;
  const { statusCode, response } = await suggestMeal({
    file: req.file,
    preferences: req.body?.preferences,
    lang,
  });

  res.status(statusCode).send(response);
};

export default { suggest };
