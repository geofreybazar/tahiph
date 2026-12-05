import 'reflect-metadata';

import { existsSync } from 'node:fs';

import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module.js';
import { type AppConfig } from './config/env.js';
import { APP_CONFIG } from './config/config.module.js';
import { configureApp } from './configure-app.js';

// Local development reads backend/.env; hosted environments set real variables.
if (existsSync('.env')) process.loadEnvFile('.env');

const app = await NestFactory.create(AppModule, {
  logger: new ConsoleLogger({ json: process.env.NODE_ENV === 'production' }),
});
configureApp(app);
await app.listen(app.get<AppConfig>(APP_CONFIG).PORT);
