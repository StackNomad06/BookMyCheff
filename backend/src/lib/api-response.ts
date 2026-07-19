import type { Response } from "express";

export function sendSuccess(res: Response, data: unknown, statusCode = 200) {
  const body: Record<string, unknown> = { success: true };
  if (data && typeof data === "object" && "data" in data) {
    Object.assign(body, data);
  } else {
    body.data = data;
  }
  res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  options: { statusCode: number; code: string; message: string; details?: unknown },
) {
  res.status(options.statusCode).json({
    success: false,
    code: options.code,
    message: options.message,
    ...(options.details ? { details: options.details } : {}),
  });
}
