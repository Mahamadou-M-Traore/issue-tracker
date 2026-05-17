import { BASE_URL } from '../state.js';

async function getIssuesRequest() {
  const response = await fetch(`${BASE_URL}/issues`, {
    credentials: 'include',
  });

  return response.json();
}

async function createIssueRequest(data) {
  const response = await fetch(`${BASE_URL}/issues`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return response.json();
}

async function updateIssueStatusRequest(publicId, status) {
  const response = await fetch(`${BASE_URL}/issues/${publicId}/status`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });

  return response.json();
}

async function assignIssueRequest(publicId, userId) {
  const response = await fetch(`${BASE_URL}/issues/${publicId}/assign`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ userId }),
  });

  return response.json();
}

async function deleteIssueRequest(publicId) {
  const response = await fetch(`${BASE_URL}/issues/${publicId}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  return response.json();
}

export {
  getIssuesRequest,
  createIssueRequest,
  updateIssueStatusRequest,
  assignIssueRequest,
  deleteIssueRequest,
};
