import { SetMetadata } from '@nestjs/common';

export type PermissionAction = 'view' | 'create' | 'update' | 'delete';
export const PERMISSION_KEY = 'permission';

export interface RequiredPermission {
  modulo: string;
  action: PermissionAction;
}

export const RequirePermission = (modulo: string, action: PermissionAction) =>
  SetMetadata(PERMISSION_KEY, { modulo, action } as RequiredPermission);
