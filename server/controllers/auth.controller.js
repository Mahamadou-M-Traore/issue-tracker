import { registerUser, loginUser } from '../services/auth.service.js';

export async function register(req, res) {
  try {
    const { username, password, fullName } = req.body;
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      typeof fullName !== 'string' ||
      username.trim() === '' ||
      password.trim() === '' ||
      fullName.trim() === ''
    ) {
      return res.status(400).json({
        success: false,
        error: 'username, password, and fullName are required.',
      });
    }

    const result = await registerUser({
      username: username.trim(),
      password: password.trim(),
      fullName: fullName.trim(),
    });
    if (!result.success) return res.status(403).json(result);
    return res.status(201).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error.',
    });
  }
}

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      username.trim() === '' ||
      password.trim() === ''
    ) {
      return res.status(400).json({
        success: false,
        error: 'Username and password are required.',
      });
    }

    const result = await loginUser({
      username: username.trim(),
      password: password.trim(),
    });
    if (!result.success) return res.status(401).json(result);

    res.cookie('token', result.token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60,
    });

    return res.status(200).json({
      success: true,
      publicId: result.publicId,
      fullName: result.fullName,
      role: result.role,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error.',
    });
  }
}

export async function logout(req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
}
