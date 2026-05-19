import { state } from './state.js';
import { getIssuesRequest } from './api/issues.api.js';
import { getUsersRequest } from './api/users.api.js';

import { clearIssues, createIssueCard } from './UI/dashboard.js';

const priorityRank = {
  high: 3,
  medium: 2,
  low: 1,
};

async function loadDashboardData() {
  if (!state.user) return;
  if (state.user.role === 'admin')
    state.users = (await getUsersRequest()).users;

  state.issues = (await getIssuesRequest()).issues;
  state.filters = {
    status: ['all'],
    priority: ['all'],
    assignedOnly: false,
  };
  console.log(state);
}

function renderDashboard() {
  document.querySelector('#userFullName').textContent = state.user.fullName;
  document.querySelector('#userRole').textContent = state.user.role;

  updateFilters();
}

function updateFilters() {
  const priorityFilters = state.filters.priority;
  document.querySelectorAll('.priorityTab').forEach((node) => {
    if (priorityFilters.includes(`${node.id.replace('PriorityTab', '')}`))
      node.classList.add('active');
    else node.classList.remove('active');
  });

  const statusFilters = state.filters.status;
  document.querySelectorAll('.statusFilter').forEach((node) => {
    if (statusFilters.includes(`${node.id.replace('IssuesFilter', '')}`))
      node.classList.add('active');
    else node.classList.remove('active');
  });

  updateIssues();
}

function updateIssues() {
  clearIssues();

  // trim
  let filteredIssues = state.issues.filter((issue) => matchesFilters(issue));

  // sort
  filteredIssues = sortIssues(filteredIssues);

  // display issues
  const issuesArea = document.querySelector('#issues');
  filteredIssues.forEach((issue) =>
    issuesArea.appendChild(createIssueCard(issue))
  );

  // update issue count
  const count = {
    available: 0,
    in_progress: 0,
    finished: 0,
  };
  for (const issue of filteredIssues) count[issue.status]++;

  document.querySelector('#availableIssuesFilterCounter').textContent =
    count.available;
  document.querySelector('#inProgressIssuesFilterCounter').textContent =
    count.in_progress;
  document.querySelector('#finishedIssuesFilterCounter').textContent =
    count.finished;

  document.querySelector('#allIssuesFilterCounter').textContent =
    count.available + count.in_progress + count.finished;
}

// utility
function matchesFilters(issue) {
  const priority = issue.priority;
  const status = issue.status;

  if (!state.filters.status.includes('all')) {
    if (!state.filters.status.includes(status)) return false;
  }

  if (!state.filters.priority.includes('all')) {
    if (!state.filters.priority.includes(priority)) return false;
  }

  if (state.filters.assignedOnly) {
    if (!issue.assigned_to || issue.assigned_to != state.user.userId)
      return false;
  }

  return true;
}
// utility
function sortIssues(issues) {
  const unfinished = [];
  const finished = [];

  for (const issue of issues) {
    if (!issue.completed_at) unfinished.push(issue);
    else finished.push(issue);
  }

  // Tentative, need to make sure time is compatible
  finished.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));
  unfinished.sort(
    (a, b) => priorityRank[b.priority] - priorityRank[a.priority]
  );

  return [...unfinished, ...finished];
}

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

  updateFilters();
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
  updateFilters();
}

export {
  loadDashboardData,
  renderDashboard,
  toggleIssues,
  selectStatus,
  selectPriority,
};
