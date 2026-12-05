import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  SetMetadata,
  type Type,
} from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants.js';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';

import { AppError } from '../errors/app-error.js';

/** Every route must say who may call it. Later tasks add signed-in and platform access. */
export const ACCESS_KEY = 'tahiph:access';
export type Access = 'public';

/** Marks a route (or a whole controller) as callable without signing in. */
export const Public = () => SetMetadata(ACCESS_KEY, 'public' satisfies Access);

/** Closed by default: a route with no access declaration is refused. */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const access = this.reflector.getAllAndOverride<Access | undefined>(ACCESS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (access === 'public') return true;
    throw new AppError('UNAUTHENTICATED', 'Please sign in.');
  }
}

/** Lists routes that have no access declaration. A test asserts this is empty. */
export function findUndeclaredRoutes(
  discovery: DiscoveryService,
  scanner: MetadataScanner,
  reflector: Reflector,
): string[] {
  const undeclared: string[] = [];
  for (const wrapper of discovery.getControllers()) {
    const controller = wrapper.metatype as Type | undefined;
    const prototype = wrapper.instance ? (Object.getPrototypeOf(wrapper.instance) as object) : null;
    if (!controller || !prototype) continue;
    for (const name of scanner.getAllMethodNames(prototype)) {
      const handler = (prototype as Record<string, () => unknown>)[name]!;
      if (Reflect.getMetadata(PATH_METADATA, handler) === undefined) continue; // not a route
      const access = reflector.getAllAndOverride<Access | undefined>(ACCESS_KEY, [
        handler,
        controller,
      ]);
      if (access === undefined) undeclared.push(`${controller.name}.${name}`);
    }
  }
  return undeclared;
}
