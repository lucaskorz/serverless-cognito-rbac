import { CodeMismatchException, ConfirmSignUpCommand } from '@aws-sdk/client-cognito-identity-provider';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

import { cognitoClient } from '../../clients/cognitoClient.js';
import { env } from '../../config/env.js';
import { response } from '../../utils/response.js';
import { schemaValidator } from '../../utils/schemaValidator.js';

const schema = z.object({
  email: z.email(),
  code: z.string().min(1),
});

export async function handler(event: APIGatewayProxyEventV2) {
  const { success, errors, data } = schemaValidator(schema, event);

  if (!success) {
    return response(400, { errors });
  }

  const { email, code } = data;

  const command = new ConfirmSignUpCommand({
    ClientId: env.COGNITO_CLIENT_ID,
    Username: email,
    ConfirmationCode: code,
  });

  try {
    await cognitoClient.send(command);

    return response(200);
  } catch (error) {
    if (error instanceof CodeMismatchException) {
      return response(404, { error: 'User not found.' });
    }

    return response(500, { error: (error as Error).name });
  }
}