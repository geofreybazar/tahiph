import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { ErrorBody, ErrorCode } from '@tahiph/contracts';
import type { Response } from 'express';

import { REQUEST_ID_HEADER } from '../request-context.middleware.js';
import { AppError } from './app-error.js';

// Errors raised by the framework itself (unknown route, unreadable body, oversized upload).
const FRAMEWORK_ERRORS: Record<number, { code: ErrorCode; message: string }> = {
  400: { code: 'VALIDATION_FAILED', message: 'The request could not be read.' },
  401: { code: 'UNAUTHENTICATED', message: 'Please sign in.' },
  403: { code: 'FORBIDDEN', message: 'You are not allowed to do this.' },
  404: { code: 'NOT_FOUND', message: 'Not found.' },
  409: { code: 'CONFLICT', message: 'This conflicts with the current state.' },
  413: { code: 'FILE_TOO_LARGE', message: 'The upload is too large.' },
  429: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' },
};

const INTERNAL = {
  code: 'INTERNAL_ERROR',
  message: 'Something went wrong on our side. Please try again.',
} as const;

/** Turns every error into the one error body of API conventions §6. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const requestId = String(response.getHeader(REQUEST_ID_HEADER) ?? '');

    let status = 500;
    let error: ErrorBody['error'] = { ...INTERNAL, requestId };

    if (exception instanceof AppError) {
      status = exception.status;
      error = {
        code: exception.code,
        message: exception.message,
        ...(exception.details ? { details: exception.details } : {}),
        requestId,
      };
    } else if (exception instanceof HttpException && FRAMEWORK_ERRORS[exception.getStatus()]) {
      status = exception.getStatus();
      error = { ...FRAMEWORK_ERRORS[status]!, requestId };
    } else {
      // Details go to the log only, never to the caller.
      this.logger.error({
        requestId,
        error: exception instanceof Error ? exception.stack : exception,
      });
    }

    response.status(status).json({ error } satisfies ErrorBody);
  }
}
