import {
  createIssue,
  findAllIssues,
  findIssueByPublicId,
  updateIssueStatus,
  assignIssue,
  deleteIssue,
} from '../repositories/issues.repository.js';
import { findByPublicID } from '../repositories/auth.repository.js';

const VALID_STATUS = ['available', 'in_progress', 'finished'];
const VALID_PRIORITY = ['low', 'medium', 'high'];
const VALID_TRANSITIONS = {
  available: ['in_progress'],
  in_progress: ['finished'],
  finished: [],
};

export async function createIssueService({ title, description, priority }) {
  if (!title || typeof title !== 'string') {
    return { success: false, error: 'Invalid title' };
  }
  if (!VALID_PRIORITY.includes(priority)) {
    return { success: false, error: 'Invalid priority' };
  }

  const issue = await createIssue({
    title: title.trim(),
    description,
    priority,
  });

  return { success: true, issue };
}

export async function getAllIssuesService() {
  const issues = await findAllIssues();
  return { success: true, issues };
}

export async function getIssueByIdService(publicId) {
  const issue = await findIssueByPublicId(publicId);
  if (!issue) return { success: false, error: 'Issue not found' };

  return { success: true, issue };
}

export async function updateStatusService(publicId, newStatus, userId) {
  if (!VALID_STATUS.includes(newStatus)) {
    return { success: false, error: 'Invalid status' };
  }

  const currentIssue = await findIssueByPublicId(publicId);
  if (!currentIssue) return { success: false, error: 'Issue not found' };

  if (!currentIssue.assigned_to)
    return {
      success: false,
      error: 'Issue is not assigned to anyone',
    };

  if (currentIssue.assigned_to !== userId)
    return {
      success: false,
      error: 'Issue not assigned to current user',
    };

  // Prevent updates on finished issues
  const currentStatus = currentIssue.status;
  if (currentStatus === 'finished')
    return { success: false, error: 'Finished issues cannot be modified' };
  // Validate transition graph
  const allowedTransitions = VALID_TRANSITIONS[currentStatus];
  if (!allowedTransitions.includes(newStatus)) {
    return {
      success: false,
      error: `Cannot transition from ${currentStatus} to ${newStatus}`,
    };
  }

  // Must be assigned before work starts/finishes
  if (
    ['in_progress', 'finished'].includes(newStatus) &&
    !currentIssue.assigned_to
  ) {
    return { success: false, error: 'Issue must be assigned first' };
  }

  const updatedIssue = await updateIssueStatus(publicId, newStatus);
  return { success: true, issue: updatedIssue };
}

export async function assignIssueService(
  publicId,
  assignedUserPublicId,
  requestingUserRole
) {
  if (requestingUserRole !== 'admin')
    return { success: false, error: 'Forbidden' };

  const user = await findByPublicID(assignedUserPublicId);
  if (!user) return { success: false, error: 'User not found' };

  const currentIssue = await findIssueByPublicId(publicId);
  if (!currentIssue) return { success: false, error: 'Issue not found' };
  if (currentIssue.status === 'finished')
    return { success: false, error: 'Cannot assign finished issue' };

  const updatedIssue = await assignIssue(publicId, assignedUserPublicId);
  return { success: true, issue: updatedIssue };
}

export async function deleteIssueService(publicId, userRole) {
  if (userRole !== 'admin') {
    return { success: false, error: 'Forbidden' };
  }

  const deletedIssue = await deleteIssue(publicId);
  if (!deletedIssue) {
    return { success: false, error: 'Issue not found' };
  }
  return { success: true, issue: deletedIssue };
}
