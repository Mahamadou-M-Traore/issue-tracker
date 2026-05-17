import { BASE_URL } from '../state.js';

async function getUsersRequest() {
  const response = await fetch(`${BASE_URL}/users`, {
    credentials: 'include',
  });

  return response.json();
}

export { getUsersRequest };
