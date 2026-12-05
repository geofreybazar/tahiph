import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { PaginationMeta } from '@tahiph/contracts';
import { map, type Observable } from 'rxjs';

/** Returned by list handlers so the interceptor can add `meta` (API conventions §3–4). */
export class Paginated<T> {
  readonly meta: PaginationMeta;

  constructor(
    readonly items: T[],
    page: number,
    pageSize: number,
    total: number,
  ) {
    this.meta = { page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
  }
}

/** Wraps every successful result in `{ data }`, or `{ data, meta }` for lists. */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((result: unknown) => {
        if (result === undefined) return undefined; // 204: nothing to wrap
        if (result instanceof Paginated) return { data: result.items, meta: result.meta };
        return { data: result };
      }),
    );
  }
}
