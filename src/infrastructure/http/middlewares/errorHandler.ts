import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { AppError } from '../../../domain/errors/AppError.js';
import { mapPrismaError } from '../../database/prisma/prismaErrorMapper.js';
import { logger } from '../../observability/logger.js';

type BodyParserError = Error & {
  type?: string;
};

export function errorHandler(
  error: Error,
  request: Request,
  response: Response,
  _next: NextFunction,
): Response {
  const bodyParserError = error as BodyParserError;

  if (bodyParserError.type === 'entity.too.large') {
    return response.status(413).json({
      status: 'error',
      statusCode: 413,
      message: 'Payload excede o limite permitido de 10kb.',
    });
  }

  if (bodyParserError.type === 'entity.parse.failed') {
    return response.status(400).json({
      status: 'error',
      statusCode: 400,
      message: 'JSON invalido.',
    });
  }

  if (error instanceof ZodError) {
    return response.status(400).json({
      status: 'error',
      statusCode: 400,
      message: 'Dados de entrada invalidos.',
      details: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      status: 'error',
      statusCode: error.statusCode,
      message: error.message,
    });
  }

  const prismaError = mapPrismaError(error);

  if (prismaError) {
    return response.status(prismaError.statusCode).json({
      status: 'error',
      statusCode: prismaError.statusCode,
      message: prismaError.message,
    });
  }

  logger.error(
    {
      err: error,
      method: request.method,
      path: request.originalUrl,
    },
    'Unhandled request error',
  );

  return response.status(500).json({
    status: 'error',
    statusCode: 500,
    message: 'Erro interno no servidor.',
  });
}
