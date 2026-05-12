import { AdminAddUserToGroupCommand, CreateGroupCommand, ResourceNotFoundException, UserNotFoundException } from '@aws-sdk/client-cognito-identity-provider';
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';
import { z } from 'zod';

import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { schemaValidator } from '../../utils/schemaValidator.js';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { Role, validateRole } from '../../utils/validateRole.js';

const schema = z.object({
  email: z.email().min(1),
});

export const handler = validateRole([Role.ADMIN], async (event: APIGatewayProxyEventV2WithJWTAuthorizer) => {
  try {
    const roleName = event.pathParameters?.roleName;

    if (!roleName) {
      return response(404, { error: 'Role not found.' });
    }

    const { success, errors, data } = schemaValidator(schema, event);

    if (!success) {
      return response(400, { errors });
    }

    const { email } = data;

    const command = new AdminAddUserToGroupCommand({
      UserPoolId: env.COGNITO_POOL_ID,
      GroupName: roleName,
      Username: email,
    });

    await cognitoClient.send(command);

    return response(201);
  } catch (error) {
    if (error instanceof UserNotFoundException) {
      return response(400, { error: 'User not found.' });
    }

    if (error instanceof ResourceNotFoundException) {
      return response(400, { error: 'Role not found.' });
    }

    const defaultError = getErrorMessage(error);
    return response(defaultError.statusCode, { error: defaultError.error });
  }
})