import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/AppError.js";

export function validate(schema: { body?: any; query?: any; params?: any }) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schema.body) req.body = schema.body.parse(req.body);
      if (schema.query) req.query = schema.query.parse(req.query);
      if (schema.params) req.params = schema.params.parse(req.params);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        throw new AppError({
          statusCode: 400,
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: (err as any).issues || (err as any).errors,
        });
      }
      throw err;
    }
  };
}
