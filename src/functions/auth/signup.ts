import { SignUpCommand } from '@aws-sdk/client-cognito-identity-provider';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { schemaValidator } from '../../utils/schemaValidator.js';
import { getErrorMessage } from '../../utils/getErrorMessage.js';

const schema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
});

export async function handler(event: APIGatewayProxyEventV2) {
  try {
    const { success, errors, data } = schemaValidator(schema, event);

    if (!success) {
      return response(400, { errors });
    }

    const { email, name, password } = data;

    const command = new SignUpCommand({
      ClientId: env.COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: 'given_name', Value: name },
        { Name: 'custom:role', Value: 'STUDENT' },
      ],
    });

    await cognitoClient.send(command);

    return response(201);
  } catch (error) {
    const defaultError = getErrorMessage(error);
    return response(defaultError.statusCode, { error: defaultError.error });
  }
}