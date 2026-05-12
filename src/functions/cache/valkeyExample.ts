import type { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';

import { getValkeyClient } from '../../clients/valkeyClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { TimeUnit } from '@valkey/valkey-glide';

export async function handler(event: APIGatewayProxyEventV2WithJWTAuthorizer) {
  const userId = event.requestContext.authorizer.jwt.claims.sub ?? 'anonymous';
  const cacheKey = `example:user:${userId}`;
  const cacheValue = new Date().toISOString();

  const valkeyClient = await getValkeyClient();

  const result = await valkeyClient.set(
    cacheKey,
    cacheValue,
    {
      expiry: {
        type: TimeUnit.Seconds,
        count: env.VALKEY_EXAMPLE_TTL_SECONDS,
      },
    },
  );

  if (result === 'OK') {
    const storedValue = await valkeyClient.get(cacheKey);
    const ttlMilliseconds = await valkeyClient.pttl(cacheKey);

    return response(200, {
      key: cacheKey,
      value: storedValue,
      ttlSeconds: Math.ceil(ttlMilliseconds / 1000),
      ttlMilliseconds,
    });
  }

  return response(400);
}
