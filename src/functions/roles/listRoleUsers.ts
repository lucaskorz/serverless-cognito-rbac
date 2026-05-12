import { ListUsersInGroupCommand } from '@aws-sdk/client-cognito-identity-provider';
import { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';
import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { Role, validateRole } from '../../utils/validateRole.js';

export const handler = validateRole([Role.ADMIN], async (event: APIGatewayProxyEventV2WithJWTAuthorizer) => {
  const roleName = event.pathParameters?.roleName;

  if (!roleName) {
    return response(400, { error: 'Role name is required.' });
  }

  const command = new ListUsersInGroupCommand({
    UserPoolId: env.COGNITO_POOL_ID,
    GroupName: roleName,
  });

  const { Users = [] } = await cognitoClient.send(command);

  const users = Users.map((role) => ({
    userName: role.Username,
    email: role.Attributes?.find((attr) => attr.Name === 'email')?.Value,
  }));

  return response(200, {
    users
  });
})