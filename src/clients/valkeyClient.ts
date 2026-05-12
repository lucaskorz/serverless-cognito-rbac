import { GlideClusterClient } from '@valkey/valkey-glide';

import { env } from '../config/env.js';

let valkeyClientPromise: Promise<GlideClusterClient> | undefined;

export function getValkeyClient() {
  valkeyClientPromise ??= GlideClusterClient.createClient({
    addresses: [
      {
        host: env.VALKEY_HOST,
        port: env.VALKEY_PORT,
      },
    ],
    useTLS: env.VALKEY_USE_TLS,
    requestTimeout: env.VALKEY_REQUEST_TIMEOUT_MS,
    advancedConfiguration: {
      connectionTimeout: env.VALKEY_REQUEST_TIMEOUT_MS,
    },
  });

  return valkeyClientPromise;
}
