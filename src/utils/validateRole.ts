import { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import { response } from './response.js';

export enum Role {
  ADMIN = 'admins',
  STUDENT = 'students',
}

type Handler = (event: APIGatewayProxyEventV2WithJWTAuthorizer) => Promise<APIGatewayProxyResultV2>;

export function validateRole(allowedRoles: Role[], handler: Handler) {
  return async (event: APIGatewayProxyEventV2WithJWTAuthorizer) => {
    if (!event.headers.authorization) {
      return response(401, { error: 'Missing access token.' });
    }

    try {
      const [, payload] = event.headers.authorization.split('.');
      if (!payload) {
        return response(401, { error: 'Missing access token.' });
      }

      const claims = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf-8'),
      );

      const roles = (claims['cognito:groups'] as Role[]) ?? [];

      const validated = roles.some((role) => allowedRoles.includes(role));

      if (!validated) {
        return response(403, {
          error: 'You don\'t have enough permissions.',
        });
      }

      return handler(event);
    } catch {
      return response(403, { error: 'You don\'t have enough permissions.' });
    }
  };
}