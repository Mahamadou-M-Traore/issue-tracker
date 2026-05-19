const BASE_URL = 'http://localhost:3000';
const state = {
  user: null,
  users: [],
  issues: [],
  filters: {
    status: ['all'],
    priority: ['all'],
    assignedOnly: false,
  },
  selectedIssue: null,
};

export { state, BASE_URL };
