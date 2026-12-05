import { type MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

import { AccessGuard } from './common/access/access.js';
import { AllExceptionsFilter } from './common/errors/all-exceptions.filter.js';
import { RequestContextMiddleware } from './common/request-context.middleware.js';
import { ResponseInterceptor } from './common/response/response.interceptor.js';
import { ConfigModule } from './config/config.module.js';
import { HealthController } from './health/health.controller.js';

/** The global request pipeline. Imported by every test module so tests run the real one. */
export const PIPELINE_PROVIDERS = [
  { provide: APP_FILTER, useClass: AllExceptionsFilter },
  { provide: APP_GUARD, useClass: AccessGuard },
  { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
];

@Module({
  imports: [ConfigModule],
  controllers: [HealthController],
  providers: PIPELINE_PROVIDERS,
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*path');
  }
}
