import { SetMetadata } from '@nestjs/common';

export const REQUIRE_MASTER_KEY = 'require_master';

/**
 * Marks an endpoint as requiring master password confirmation.
 * The `action` must match what the frontend sent when verifying the password.
 */
export const RequireMaster = (action: string) => SetMetadata(REQUIRE_MASTER_KEY, action);
