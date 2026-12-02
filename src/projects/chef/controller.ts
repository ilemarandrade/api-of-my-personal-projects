import { Response } from 'express';
import { IRequest } from '../../shared/types/request.js';
import { chatWithChef } from './service.js';

const chat = async (req: IRequest, res: Response) => {
  const { lang = 'en' } = req.headers;
  const { statusCode, response } = await chatWithChef({
    file: req.file,
    message: req.body?.message,
    threadId: req.body?.threadId,
    lang,
  });

  res.status(statusCode).send(response);
};

export default { chat };
