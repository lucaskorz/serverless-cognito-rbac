import { ClusterScanCursor } from '@valkey/valkey-glide';
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';

import { getValkeyClient } from '../../clients/valkeyClient.js';
import { response } from '../../utils/response.js';

function normalizeLimit(value: string | undefined) {
  const parsedValue = Number(value ?? 100);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return 100;
  }

  return Math.min(parsedValue, 500);
}

function describeTtl(ttlMilliseconds: number) {
  if (ttlMilliseconds === -2) {
    return {
      expires: false,
      status: 'missing',
      ttlMilliseconds,
      ttlSeconds: null,
    };
  }

  if (ttlMilliseconds === -1) {
    return {
      expires: false,
      status: 'no-expiration',
      ttlMilliseconds,
      ttlSeconds: null,
    };
  }

  return {
    expires: true,
    status: 'expires',
    ttlMilliseconds,
    ttlSeconds: Math.ceil(ttlMilliseconds / 1000),
  };
}

export async function handler(event: APIGatewayProxyEventV2WithJWTAuthorizer) {
  const pattern = event.queryStringParameters?.pattern ?? '*';
  const limit = normalizeLimit(event.queryStringParameters?.limit);
  const valkeyClient = await getValkeyClient();
  const keys = new Set<string>();
  let cursor = new ClusterScanCursor();

  while (!cursor.isFinished() && keys.size < limit) {
    const [nextCursor, scannedKeys] = await valkeyClient.scan(cursor, {
      match: pattern,
      count: Math.min(limit, 100),
    });

    cursor = nextCursor;

    for (const key of scannedKeys) {
      keys.add(String(key));

      if (keys.size >= limit) {
        break;
      }
    }
  }

  const items = await Promise.all(
    [...keys].map(async (key) => ({
      key,
      ...describeTtl(await valkeyClient.pttl(key)),
    })),
  );

  return response(200, {
    pattern,
    limit,
    count: items.length,
    cursor: cursor.getCursor(),
    completed: cursor.isFinished(),
    items,
  });
}
