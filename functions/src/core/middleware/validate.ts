import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny, z } from 'zod';

export type ValidateTarget = 'body' | 'query' | 'params';

export function validate(schema: ZodTypeAny, target: ValidateTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const source = req[target];
    const parsed = schema.safeParse(source);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }
    // Attach parsed (and typed) output back so downstream handlers get the
    // coerced/stripped version.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (req as any)[target] = parsed.data;
    next();
  };
}

export type Infer<T extends ZodTypeAny> = z.infer<T>;
