import type { Request, Response } from "express";

interface ResponseClientOptions {
  req?: Request; // not used below, so optional
  res: Response;
  message: string;
  payload?: unknown;
  statusCode?: number;
}

export const responseClient = ({
  res,
  message,
  payload,
  statusCode = 200,
}: ResponseClientOptions) => {
  // 204 and 304 normally have no body, so send them as 200 with a message
  const code = statusCode === 204 || statusCode === 304 ? 200 : statusCode;

  // 200 to 299 is success, everything else is an error
  const isSuccess = code >= 200 && code < 300;

  return res.status(code).json({
    status: isSuccess ? "success" : "error",
    message,
    payload,
  });
};
