import {
  createIssueService,
  getAllIssuesService,
  getIssueByIdService,
  updateStatusService,
  assignIssueService,
  deleteIssueService,
} from '../services/issues.service.js';

export async function getAllIssues(req, res) {
  try {
    const result = await getAllIssuesService();
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}

export async function getIssueById(req, res) {
  try {
    const { publicId } = req.params;
    const result = await getIssueByIdService(publicId);
    if (!result.success) return res.status(404).json(result);
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}

export async function createIssue(req, res) {
  try {
    const { title, description, priority } = req.body;
    const result = await createIssueService({
      title,
      description,
      priority,
    });

    if (!result.success) return res.status(400).json(result);
    return res.status(201).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}

export async function updateIssueStatus(req, res) {
  try {
    const { publicId } = req.params;
    const { status } = req.body;

    const result = await updateStatusService(publicId, status, req.user.userId);
    if (!result.success) {
      if (result.error === 'Issue not found') {
        return res.status(404).json(result);
      }
      if (result.error === 'Issue is not assigned to anyone')
        return res.status(409).json(result);

      if (result.error === 'Issue not assigned to current user')
        return res.status(403).json(result);

      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}

export async function assignIssue(req, res) {
  try {
    const { publicId } = req.params;
    const { userId } = req.body;

    const result = await assignIssueService(publicId, userId, req.user.role);
    if (!result.success) {
      if (result.error === 'Issue not found') {
        return res.status(404).json(result);
      }
      if (result.error === 'Forbidden') {
        return res.status(403).json(result);
      }
      if (result.error === 'User not found') {
        return res.status(404).json(result);
      }
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}

export async function deleteIssue(req, res) {
  try {
    const { publicId } = req.params;

    const result = await deleteIssueService(publicId, req.user.role);
    if (!result.success) {
      if (result.error === 'Issue not found') {
        return res.status(404).json(result);
      }
      if (result.error === 'Forbidden') {
        return res.status(403).json(result);
      }
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }
}
