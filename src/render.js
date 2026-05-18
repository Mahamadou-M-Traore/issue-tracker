import { state } from './state.js';
import { getIssuesRequest } from './api/issues.api.js';
import { getUsersRequest } from './api/users.api.js';

async function loadDashboardData() {
  state.users = getUsersRequest();
  state.issues = getIssuesRequest();
  state.filters = {
    status: ['all'],
    priority: ['all'],
    assignedOnly: false,
  };
}

function renderDashboard() {
  document.querySelector('#userFullName').textContent = state.user.fullName;
  document.querySelector('#userRole').textContent = state.user.role;
  updateIssues();
}

function updateIssues() {
  sortIssues();
}
function sortIssues() {}

function toggleIssues(event) {
  state.filters.assignedOnly = event.currentTarget.checked;
  updateIssues();
}

function selectStatus(event) {
  const filter = event.currentTarget.id.replace('IssuesFilter', '');
  const filters = state.filters;

  if (filter === 'all') {
    filters.status = [filter];
  } else {
    if (filters.status.includes('all')) filters.status = [filter];
    else {
      const idx = filters.status.indexOf(filter);
      if (idx === -1) filters.status.push(filter);
      else filters.status.splice(idx, 1);

      if (filters.status.length === 0) filters.status.push('all');
    }
  }

  updateIssues();
}

function selectPriority(event) {
  const filter = event.currentTarget.id.replace('PriorityTab', '');
  const filters = state.filters;
  if (filter === 'all') {
    filters.priority = [filter];
  } else {
    if (filters.priority.includes('all')) filters.priority = [filter];
    else {
      const idx = filters.priority.indexOf(filter);
      if (idx === -1) filters.priority.push(filter);
      else filters.priority.splice(idx, 1);

      if (filters.priority.length === 0) filters.priority.push('all');
    }
  }

  updateIssues();
}

export {
  loadDashboardData,
  renderDashboard,
  updateIssues,
  sortIssues,
  toggleIssues,
  selectStatus,
  selectPriority,
};
