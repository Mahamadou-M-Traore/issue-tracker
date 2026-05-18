import { getAllFullNamesService } from '../services/users.service.js';

export function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

export async function getUsersFullNames(req, res) {
  try {
    const result = await getAllFullNamesService();
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}
