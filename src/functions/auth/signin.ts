import { InitiateAuthCommand } from '@aws-sdk/client-cognito-identity-provider';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { schemaValidator } from '../../utils/schemaValidator.js';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function handler(event: APIGatewayProxyEventV2) {
  const { success, errors, data } = schemaValidator(schema, event);

  if (!success) {
    return response(400, { errors });
  }

  const { email, password } = data;

  const command = new InitiateAuthCommand({
    ClientId: env.COGNITO_CLIENT_ID,
    AuthFlow: 'USER_PASSWORD_AUTH',
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password,
    },
  });

  const { AuthenticationResult } = await cognitoClient.send(command);

  if (!AuthenticationResult) {
    return response(401, { error: 'Invalid credentials.' });
  }

  return response(200, {
    accessToken: AuthenticationResult.AccessToken,
    refreshToken: AuthenticationResult.RefreshToken,
  });
}