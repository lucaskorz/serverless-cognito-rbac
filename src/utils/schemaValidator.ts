import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { z } from 'zod';

interface IErrorResult<TOutput> {
  success: false;
  data?: TOutput;
  errors: unknown;
}

interface ISuccessResult<TOutput> {
  success: true;
  data: TOutput;
  errors?: unknown;
}

export function schemaValidator<TOutput>(
  schema: z.ZodType<TOutput>,
  event: APIGatewayProxyEventV2,
): IErrorResult<TOutput> | ISuccessResult<TOutput> {
  try {
    const { success, data, error } = schema.safeParse(JSON.parse(event.body ?? '{}'));

    if (!success) {
      return {
        success: false,
        errors: error?.issues ?? [],
      };
    }

    return {
      success: true,
      data,
    };
  } catch {
    return {
      success: false,
      errors: {
        message: 'Malformed body.',
      },
    };
  }
}