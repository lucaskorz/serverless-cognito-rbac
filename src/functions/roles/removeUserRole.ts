import { AdminRemoveUserFromGroupCommand } from '@aws-sdk/client-cognito-identity-provider';
import { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';

import { z } from 'zod';
import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { schemaValidator } from '../../utils/schemaValidator.js';
import { Role, validateRole } from '../../utils/validateRole.js';

const schema = z.object({
  email: z.email(),
});

export const handler = validateRole([Role.ADMIN], async (event: APIGatewayProxyEventV2WithJWTAuthorizer) => {
  const { success, errors, data } = schemaValidator(schema, event);
  const roleName = event.pathParameters?.roleName;

  if (!roleName) {
    return response(400, { error: 'Role name is required.' });
  }

  if (!success) {
    return response(400, { errors });
  }

  const { email } = data;

  const command = new AdminRemoveUserFromGroupCommand({
    UserPoolId: env.COGNITO_POOL_ID,
    GroupName: roleName,
    Username: email,
  });

  await cognitoClient.send(command);

  return response(204);
})