import { response } from "../../utils/response.js";
import { Role, validateRole } from "../../utils/validateRole.js";

export const handler = validateRole([Role.ADMIN], async () => {
  return response(201, {
    message: 'Lesson successfully created!',
  });
});