import { state } from './state.js';
import { getIssuesRequest } from './api/issues.api.js';
import { getUsersRequest } from './api/users.api.js';

async function loadDashboardData() {}

function renderDashboard() {}

function updateIssues() {}
function sortIssues() {}

function toggleIssues(event) {}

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

function selectPriority(event) {}

export {
  loadDashboardData,
  renderDashboard,
  updateIssues,
  sortIssues,
  toggleIssues,
  selectStatus,
  selectPriority,
};
