import { ERROR_STATUS, type ErrorCode, type ErrorDetail } from '@tahiph/contracts';

/** An error with a stable code that is safe to show to the caller. */
export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = 'AppError';
    this.status = ERROR_STATUS[code];
  }
}
