import { Request, Response, NextFunction } from 'express';

export function flashMiddleware(req: Request, res: Response, next: NextFunction) {
  res.locals.success = req.session.success;
  res.locals.error = req.session.error;

  delete req.session.success;
  delete req.session.error;
  next();
}
