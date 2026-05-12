import { CreateGroupCommand } from '@aws-sdk/client-cognito-identity-provider';
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';
import { z } from 'zod';

import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { schemaValidator } from '../../utils/schemaValidator.js';
import { Role, validateRole } from '../../utils/validateRole.js';
import { getErrorMessage } from '../../utils/getErrorMessage.js';

const schema = z.object({
  roleName: z.string().min(1),
  description: z.string().optional(),
});

export const handler = validateRole([Role.ADMIN], async (event: APIGatewayProxyEventV2WithJWTAuthorizer) => {
  try {
    const { success, errors, data } = schemaValidator(schema, event);

    if (!success) {
      return response(400, { errors });
    }

    const { roleName, description } = data;

    const command = new CreateGroupCommand({
      GroupName: roleName,
      Description: description,
      UserPoolId: env.COGNITO_POOL_ID,
    });

    await cognitoClient.send(command);

    return response(201);
  } catch (error) {
    const defaultError = getErrorMessage(error);
    return response(defaultError.statusCode, { error: defaultError.error });
  }

})