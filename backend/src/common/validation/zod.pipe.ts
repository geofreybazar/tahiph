import type { PipeTransform } from '@nestjs/common';
import type { ErrorDetail } from '@tahiph/contracts';
import type { z } from 'zod';

import { AppError } from '../errors/app-error.js';

/**
 * Validates a body, query, or parameters against a schema from @tahiph/contracts.
 * Usage: `@Body(new ZodPipe(schema)) body: z.infer<typeof schema>`.
 * Schemas are strict objects, so unknown fields are refused.
 */
export class ZodPipe<Schema extends z.ZodType> implements PipeTransform<unknown, z.output<Schema>> {
  constructor(private readonly schema: Schema) {}

  transform(value: unknown): z.output<Schema> {
    const result = this.schema.safeParse(value);
    if (result.success) return result.data;

    const details: ErrorDetail[] = result.error.issues.flatMap((issue) => {
      const path = issue.path.join('.');
      if (issue.code === 'unrecognized_keys') {
        return issue.keys.map((key) => ({
          field: path ? `${path}.${key}` : key,
          code: 'UNKNOWN_FIELD',
          message: 'This field is not accepted.',
        }));
      }
      return [
        {
          ...(path ? { field: path } : {}),
          code: issue.code.toUpperCase(),
          message: issue.message,
        },
      ];
    });

    throw new AppError('VALIDATION_FAILED', 'Some fields need your attention.', details);
  }
}
