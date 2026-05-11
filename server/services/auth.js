import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { findByUsername, createUser } from '../repositories/auth.js';

export async function registerUser({ username, password }) {
  const existingUser = await findByUsername(username);
  if (existingUser) {
    throw Error('Username already exists');
  }

  const passwordHash = await argon2.hash(password);
  const user = await createUser({
    username,
    passwordHash,
    role: 'user',
  });

  return {
    public_id: user.public_id,
    role: user.role,
    created_at: user.created_at,
  };
}

export async function loginUser({ username, password }) {
  const user = await findByUsername(username);
  if (!user) return null; // vulnerable to timing side-channel :)

  const isValid = await argon2.verify(user.password_hash, password);
  if (!isValid) return null;

  const token = jwt.sign(
    {
      userId: user.public_id,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: '1d' }
  );

  return {
    user: {
      publicId: user.public_id,
      role: user.role,
    },
    token,
  };
}
