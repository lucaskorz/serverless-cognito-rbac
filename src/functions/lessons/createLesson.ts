import { response } from "../../utils/response.js";
import { validateRole } from "../../utils/validateRole.js";

export const handler = validateRole('admins', async () => {
  return response(201, {
    message: 'Lesson successfully created!',
  });
});