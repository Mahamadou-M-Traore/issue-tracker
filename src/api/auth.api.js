import { BASE_URL } from '../state.js';

async function loginRequest(data) {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return response.json();
}

async function registerRequest(data) {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return response.json();
}

async function logoutRequest() {
  return fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
}

async function getProfileRequest() {
  const response = await fetch(`${BASE_URL}/users/profile`, {
    credentials: 'include',
  });

  return response.json();
}

export { loginRequest, registerRequest, logoutRequest, getProfileRequest };
