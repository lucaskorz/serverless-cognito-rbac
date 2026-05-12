import { DeleteGroupCommand } from '@aws-sdk/client-cognito-identity-provider';
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';

import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { Role, validateRole } from '../../utils/validateRole.js';

export const handler = validateRole([Role.ADMIN], async (event: APIGatewayProxyEventV2WithJWTAuthorizer) => {
  const roleName = event.pathParameters?.roleName;

  if (!roleName) {
    return response(404, { error: 'Role not found.' });
  }

  const command = new DeleteGroupCommand({
    UserPoolId: env.COGNITO_POOL_ID,
    GroupName: roleName,
  });

  await cognitoClient.send(command);

  return response(204);
})