const BASE_URL = 'http://localhost:3000';
const state = {
  user: null,
  users: [],
  issues: [],
  filteredIssues: [],
  issueCount: {
    available: 0,
    in_progress: 0,
    finished: 0,
  },
  filters: {
    status: ['all'],
    priority: ['all'],
    assignedOnly: false,
  },
  selectedIssue: null,
};

export { state, BASE_URL };
