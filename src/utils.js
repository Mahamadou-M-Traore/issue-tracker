import { state } from './state.js';

const priorityRank = {
  high: 3,
  medium: 2,
  low: 1,
};

function matchesPriority(issue) {
  const priority = issue.priority;
  if (!state.filters.priority.includes('all')) {
    if (!state.filters.priority.includes(priority)) return false;
  }
  return true;
}

function matchesStatus(issue) {
  const status = issue.status === 'in_progress' ? 'inProgress' : issue.status;
  if (!state.filters.status.includes('all')) {
    if (!state.filters.status.includes(status)) return false;
  }
  return true;
}

function matchesIdToggle(issue) {
  if (state.filters.assignedOnly) {
    if (!issue.assigned_to || issue.assigned_to != state.user.userId)
      return false;
  }
  return true;
}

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

function updateIssueCount() {
  document.querySelector('#availableIssuesFilterCounter').textContent =
    state.issueCount.available;
  document.querySelector('#inProgressIssuesFilterCounter').textContent =
    state.issueCount.in_progress;
  document.querySelector('#finishedIssuesFilterCounter').textContent =
    state.issueCount.finished;

  document.querySelector('#allIssuesFilterCounter').textContent =
    state.issueCount.available +
    state.issueCount.in_progress +
    state.issueCount.finished;
}

function getFullName(publicId) {
  for (const user of state.users)
    if (user.public_id === publicId) return user.full_name;
}

function updateSelectedIssue(id) {
  state.selectedIssue = id;
}

export {
  matchesStatus,
  matchesPriority,
  matchesIdToggle,
  sortIssues,
  updateIssueCount,
  getFullName,
  updateSelectedIssue,
};
