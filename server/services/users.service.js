import { findAllNames } from '../repositories/users.repository.js';

export async function getAllFullNamesService() {
  const users = await findAllNames();
  return { success: true, users };
}
