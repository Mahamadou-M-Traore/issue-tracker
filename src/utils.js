import { state } from './state.js';

const priorityRank = {
  high: 3,
  medium: 2,
  low: 1,
};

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

function updateIssueCount(filteredIssues) {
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

function getFullName(publicId) {
  for (const user of state.users)
    if (user.public_id === publicId) return user.full_name;
}

export { matchesFilters, sortIssues, updateIssueCount, getFullName };
