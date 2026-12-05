import { Controller, Get } from '@nestjs/common';

import { Public } from '../common/access/access.js';

@Controller('health')
export class HealthController {
  /** For the host's health check. The database state is added in T005. */
  @Public()
  @Get()
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
