import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findByUsername, createUser } from '../repositories/auth.repository.js';

export async function registerUser({ username, password, fullName }) {
  const existingUser = await findByUsername(username);
  if (existingUser)
    return {
      success: false,
      error: 'Username Already Exists.',
    };

  const passwordHash = await argon2.hash(password);
  const user = await createUser({
    username,
    passwordHash,
    role: 'user',
    fullName,
  });

  return {
    success: true,
    publicId: user.public_id,
    role: user.role,
    createdAt: user.created_at,
  };
}

export async function loginUser({ username, password }) {
  const user = await findByUsername(username);
  if (!user)
    return {
      success: false,
      error: 'Invalid Credentials.',
    }; // vulnerable to timing side-channel :)

  const isValid = await argon2.verify(user.password_hash, password);
  if (!isValid)
    return {
      success: false,
      error: 'Invalid Credentials.',
    };

  const token = jwt.sign(
    {
      userId: user.public_id,
      fullName: user.full_name,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: '1d' }
  );

  return {
    success: true,
    publicId: user.public_id,
    fullName: user.full_name,
    role: user.role,
    token,
  };
}
