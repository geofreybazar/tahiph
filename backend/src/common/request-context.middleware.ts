import { randomUUID } from 'node:crypto';

import { Injectable, Logger, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

export const REQUEST_ID_HEADER = 'x-request-id';

/** Gives every request an ID (always generated here, never taken from the caller) and logs it. */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  private readonly logger = new Logger('Http');

  use(request: Request, response: Response, next: NextFunction): void {
    const requestId = randomUUID();
    const startedAt = performance.now();
    response.setHeader(REQUEST_ID_HEADER, requestId);

    response.on('finish', () => {
      this.logger.log({
        requestId,
        method: request.method,
        // The path without the query string: query values can hold one-time tokens.
        path: request.originalUrl.split('?')[0],
        status: response.statusCode,
        durationMs: Math.round(performance.now() - startedAt),
      });
    });

    next();
  }
}
