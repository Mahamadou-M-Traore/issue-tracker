import { state } from './state.js';
import { getIssuesRequest } from './api/issues.api.js';
import { getUsersRequest } from './api/users.api.js';
import {
  matchesStatus,
  matchesPriority,
  matchesIdToggle,
  sortIssues,
  updateIssueCount,
} from './utils.js';
import { clearIssues, createIssueCard } from './UI/dashboard.js';

async function loadDashboardData() {
  if (!state.user) return;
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

  if (state.user.role === 'admin') populateUsersList();

  updateFilters();
  updateIssues();
}

function populateUsersList() {
  const selector = document.querySelector('#assignUserSelect');

  selector.innerHTML = '';
  for (const user of state.users) {
    const option = document.createElement('option');
    option.value = user.public_id;
    option.textContent = user.full_name;
    selector.appendChild(option);
  }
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
}

function updateIssues() {
  clearIssues();

  // trim and update count
  state.issueCount = {
    available: 0,
    in_progress: 0,
    finished: 0,
  };

  state.filteredIssues = state.issues.filter((issue) => {
    if (matchesIdToggle(issue) && matchesPriority(issue)) {
      state.issueCount[issue.status]++;
      if (matchesStatus(issue)) return true;
    }
    return false;
  });

  // sort
  state.filteredIssues = sortIssues(state.filteredIssues);

  // display issues
  const issuesArea = document.querySelector('#issues');
  state.filteredIssues.forEach((issue) =>
    issuesArea.appendChild(createIssueCard(issue))
  );

  updateIssueCount();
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
  updateFilters();
  updateIssues();
}

export {
  loadDashboardData,
  renderDashboard,
  toggleIssues,
  selectStatus,
  selectPriority,
};
