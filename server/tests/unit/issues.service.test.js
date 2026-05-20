/**
 * ============================================================
 * Unit Tests — issues.service.js
 * Personal Issue Tracker — SaaS Prototype
 * ============================================================
 * TRUE unit tests — NO database, ALL dependencies mocked.
 *
 * Traces: FR-UC-03 · FR-UC-04 · FR-UC-05
 *         FR-SC-06 · FR-ST-07 · FR-ST-10 · FR-UC-11
 * Run:    npx jest --config=jest.config.cjs tests/unit/issues.service.test.js
 * ============================================================
 */

// ── Mock ALL dependencies ────────────────────────────────────
jest.mock('../../repositories/issues.repository.js', () => ({
  createIssue: jest.fn(),
  findAllIssues: jest.fn(),
  findIssueByPublicId: jest.fn(),
  updateIssueStatus: jest.fn(),
  assignIssue: jest.fn(),
  deleteIssue: jest.fn(),
}));

jest.mock('../../repositories/auth.repository.js', () => ({
  findByPublicID: jest.fn(),
}));

// ── Imports (after mocks) ─────────────────────────────────────
import * as issueRepo from '../../repositories/issues.repository.js';
import * as authRepo from '../../repositories/auth.repository.js';
import {
  createIssueService,
  getAllIssuesService,
  getIssueByIdService,
  updateStatusService,
  assignIssueService,
  deleteIssueService,
} from '../../services/issues.service.js';

beforeEach(() => jest.clearAllMocks());

// ── Shared mock data ─────────────────────────────────────────
const MOCK_ISSUE = {
  public_id: 'issue-uuid-001',
  title: 'Test Issue',
  description: 'A test issue',
  priority: 'medium',
  status: 'available',
  assigned_to: null,
  date_created: '2026-05-18T10:00:00Z',
  completed_at: null,
};

const MOCK_USER = {
  public_id: 'user-uuid-001',
  username: 'alice',
  role: 'user',
};

// ============================================================
// createIssueService()   —   FR-UC-03, FR-ST-07
// ============================================================

describe('createIssueService() — FR-UC-03, FR-ST-07', () => {
  describe('valid input (happy path)', () => {
    it('returns success: true with the created issue', async () => {
      issueRepo.createIssue.mockResolvedValue(MOCK_ISSUE);

      const result = await createIssueService({
        title: 'Test Issue',
        description: 'A test issue',
        priority: 'medium',
      });

      expect(result.success).toBe(true);
      expect(result.issue).toEqual(MOCK_ISSUE);
    });

    it('calls createIssue with trimmed title', async () => {
      issueRepo.createIssue.mockResolvedValue(MOCK_ISSUE);

      await createIssueService({
        title: '  Trimmed Title  ',
        description: 'desc',
        priority: 'low',
      });

      expect(issueRepo.createIssue).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Trimmed Title' })
      );
    });

    it('accepts all three valid priorities: low, medium, high', async () => {
      issueRepo.createIssue.mockResolvedValue({ ...MOCK_ISSUE });

      for (const priority of ['low', 'medium', 'high']) {
        const result = await createIssueService({
          title: 'T',
          description: '',
          priority,
        });
        expect(result.success).toBe(true);
      }
    });
  });

  describe('invalid title — FR-SC-12', () => {
    it('returns error "Invalid title" when title is empty string', async () => {
      const result = await createIssueService({
        title: '',
        description: 'desc',
        priority: 'low',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid title');
    });

    it('returns error "Invalid title" when title is not a string', async () => {
      const result = await createIssueService({
        title: null,
        description: 'desc',
        priority: 'low',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid title');
    });

    it('does NOT call the repository when title is invalid', async () => {
      await createIssueService({ title: '', description: '', priority: 'low' });
      expect(issueRepo.createIssue).not.toHaveBeenCalled();
    });
  });

  describe('invalid priority — FR-ST-07', () => {
    const invalidPriorities = [
      'critical',
      'urgent',
      'HIGH',
      'MEDIUM',
      '',
      null,
      undefined,
    ];

    invalidPriorities.forEach((priority) => {
      it(`returns error "Invalid priority" for priority: ${JSON.stringify(priority)}`, async () => {
        const result = await createIssueService({
          title: 'Valid title',
          description: 'desc',
          priority,
        });

        expect(result.success).toBe(false);
        expect(result.error).toBe('Invalid priority');
      });
    });

    it('does NOT call the repository when priority is invalid', async () => {
      await createIssueService({
        title: 'T',
        description: '',
        priority: 'extreme',
      });
      expect(issueRepo.createIssue).not.toHaveBeenCalled();
    });
  });
});

// ============================================================
// getAllIssuesService()   —   FR-UC-11
// ============================================================

describe('getAllIssuesService() — FR-UC-11', () => {
  it('returns success: true with all issues', async () => {
    issueRepo.findAllIssues.mockResolvedValue([MOCK_ISSUE]);

    const result = await getAllIssuesService();

    expect(result.success).toBe(true);
    expect(result.issues).toEqual([MOCK_ISSUE]);
  });

  it('returns an empty array when no issues exist', async () => {
    issueRepo.findAllIssues.mockResolvedValue([]);

    const result = await getAllIssuesService();

    expect(result.success).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it('calls findAllIssues exactly once with no filter', async () => {
    issueRepo.findAllIssues.mockResolvedValue([]);

    await getAllIssuesService();

    expect(issueRepo.findAllIssues).toHaveBeenCalledTimes(1);
  });
});

// ============================================================
// getIssueByIdService()   —   FR-UC-11
// ============================================================

describe('getIssueByIdService() — FR-UC-11', () => {
  it('returns success: true with the issue when found', async () => {
    issueRepo.findIssueByPublicId.mockResolvedValue(MOCK_ISSUE);

    const result = await getIssueByIdService('issue-uuid-001');

    expect(result.success).toBe(true);
    expect(result.issue).toEqual(MOCK_ISSUE);
  });

  it('returns success: false with "Issue not found" when not found', async () => {
    issueRepo.findIssueByPublicId.mockResolvedValue(null);

    const result = await getIssueByIdService('nonexistent-uuid');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Issue not found');
  });

  it('calls findIssueByPublicId with the exact publicId', async () => {
    issueRepo.findIssueByPublicId.mockResolvedValue(MOCK_ISSUE);

    await getIssueByIdService('issue-uuid-001');

    expect(issueRepo.findIssueByPublicId).toHaveBeenCalledWith(
      'issue-uuid-001'
    );
  });
});
// ============================================================
// updateStatusService()   —   FR-UC-04, FR-SC-06
// ============================================================

describe('updateStatusService() — FR-UC-04, FR-SC-06', () => {
  describe('invalid status string', () => {
    const invalidStatuses = ['open', 'closed', 'done', 'pending', '', null];

    invalidStatuses.forEach((status) => {
      it(`returns "Invalid status" for: ${JSON.stringify(status)}`, async () => {
        const result = await updateStatusService(
          'issue-uuid-001',
          status,
          'user-uuid-001'
        );

        expect(result.success).toBe(false);
        expect(result.error).toBe('Invalid status');
      });
    });

    it('does NOT call the repository for invalid status', async () => {
      await updateStatusService('issue-uuid-001', 'closed', 'user-uuid-001');
      expect(issueRepo.findIssueByPublicId).not.toHaveBeenCalled();
    });
  });

  describe('issue not found', () => {
    it('returns "Issue not found" when the issue does not exist', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue(null);

      const result = await updateStatusService(
        'ghost-uuid',
        'in_progress',
        'user-uuid-001'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Issue not found');
    });
  });

  describe('finished issue is immutable — FR-SC-06', () => {
    it('returns "Finished issues cannot be modified"', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'finished',
        assigned_to: 'user-uuid-001',
      });

      const result = await updateStatusService(
        'issue-uuid-001',
        'in_progress',
        'user-uuid-001'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Finished issues cannot be modified');
    });
  });

  describe('invalid transitions — FR-SC-06', () => {
    it('rejects available → finished (skipping in_progress)', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'available',
        assigned_to: 'user-uuid-001',
      });

      const result = await updateStatusService(
        'issue-uuid-001',
        'finished',
        'user-uuid-001'
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(
        /Cannot transition from available to finished/
      );
    });

    it('rejects in_progress → available (backward transition)', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'in_progress',
        assigned_to: 'user-uuid-001',
      });

      const result = await updateStatusService(
        'issue-uuid-001',
        'available',
        'user-uuid-001'
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(
        /Cannot transition from in_progress to available/
      );
    });
  });

  describe('unassigned issue cannot advance — FR-UC-04', () => {
    it('returns "Issue must be assigned first" for available → in_progress without assignment', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'available',
        assigned_to: null,
      });

      const result = await updateStatusService(
        'issue-uuid-001',
        'in_progress',
        'user-uuid-001'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Issue must be assigned first');
    });
  });

  describe('valid transitions (happy path) — FR-SC-06', () => {
    it('allows available → in_progress when issue is assigned', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'available',
        assigned_to: 'user-uuid-001',
      });
      issueRepo.updateIssueStatus.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'in_progress',
      });

      const result = await updateStatusService(
        'issue-uuid-001',
        'in_progress',
        'user-uuid-001'
      );

      expect(result.success).toBe(true);
      expect(result.issue.status).toBe('in_progress');
    });

    it('allows in_progress → finished', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'in_progress',
        assigned_to: 'user-uuid-001',
      });
      issueRepo.updateIssueStatus.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'finished',
        completed_at: '2026-05-18T12:00:00Z',
      });

      const result = await updateStatusService(
        'issue-uuid-001',
        'finished',
        'user-uuid-001'
      );

      expect(result.success).toBe(true);
      expect(result.issue.status).toBe('finished');
    });

    it('calls updateIssueStatus with the correct publicId and new status', async () => {
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'available',
        assigned_to: 'user-uuid-001',
      });
      issueRepo.updateIssueStatus.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'in_progress',
      });

      await updateStatusService(
        'issue-uuid-001',
        'in_progress',
        'user-uuid-001'
      );

      expect(issueRepo.updateIssueStatus).toHaveBeenCalledWith(
        'issue-uuid-001',
        'in_progress'
      );
    });
  });
});

// ============================================================
// assignIssueService()   —   FR-ST-10
// ============================================================

describe('assignIssueService() — FR-ST-10', () => {
  describe('role-based access control', () => {
    it('returns "Forbidden" when requesting user role is "user"', async () => {
      const result = await assignIssueService(
        'issue-uuid-001',
        'user-uuid-001',
        'user'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Forbidden');
    });

    it('does NOT call any repository when role is "user"', async () => {
      await assignIssueService('issue-uuid-001', 'user-uuid-001', 'user');

      expect(authRepo.findByPublicID).not.toHaveBeenCalled();
      expect(issueRepo.findIssueByPublicId).not.toHaveBeenCalled();
      expect(issueRepo.assignIssue).not.toHaveBeenCalled();
    });
  });

  describe('when admin assigns (happy path)', () => {
    it('returns success: true with the updated issue', async () => {
      authRepo.findByPublicID.mockResolvedValue(MOCK_USER);
      issueRepo.findIssueByPublicId.mockResolvedValue({ ...MOCK_ISSUE });
      issueRepo.assignIssue.mockResolvedValue({
        ...MOCK_ISSUE,
        assigned_to: MOCK_USER.public_id,
      });

      const result = await assignIssueService(
        'issue-uuid-001',
        'user-uuid-001',
        'admin'
      );

      expect(result.success).toBe(true);
      expect(result.issue.assigned_to).toBe('user-uuid-001');
    });

    it('calls assignIssue with correct issue and user publicIds', async () => {
      authRepo.findByPublicID.mockResolvedValue(MOCK_USER);
      issueRepo.findIssueByPublicId.mockResolvedValue({ ...MOCK_ISSUE });
      issueRepo.assignIssue.mockResolvedValue({
        ...MOCK_ISSUE,
        assigned_to: 'user-uuid-001',
      });

      await assignIssueService('issue-uuid-001', 'user-uuid-001', 'admin');

      expect(issueRepo.assignIssue).toHaveBeenCalledWith(
        'issue-uuid-001',
        'user-uuid-001'
      );
    });
  });

  describe('edge cases', () => {
    it('returns "User not found" when target user does not exist', async () => {
      authRepo.findByPublicID.mockResolvedValue(null);

      const result = await assignIssueService(
        'issue-uuid-001',
        'ghost-user',
        'admin'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('User not found');
    });

    it('returns "Issue not found" when issue does not exist', async () => {
      authRepo.findByPublicID.mockResolvedValue(MOCK_USER);
      issueRepo.findIssueByPublicId.mockResolvedValue(null);

      const result = await assignIssueService(
        'ghost-issue',
        'user-uuid-001',
        'admin'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Issue not found');
    });

    it('returns "Cannot assign finished issue" when issue is finished', async () => {
      authRepo.findByPublicID.mockResolvedValue(MOCK_USER);
      issueRepo.findIssueByPublicId.mockResolvedValue({
        ...MOCK_ISSUE,
        status: 'finished',
      });

      const result = await assignIssueService(
        'issue-uuid-001',
        'user-uuid-001',
        'admin'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Cannot assign finished issue');
    });
  });
});

// ============================================================
// deleteIssueService()   —   FR-UC-05
// ============================================================

describe('deleteIssueService() — FR-UC-05', () => {
  describe('role-based access control', () => {
    it('returns "Forbidden" for role "user"', async () => {
      const result = await deleteIssueService('issue-uuid-001', 'user');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Forbidden');
    });

    it('does NOT call deleteIssue repository when role is "user"', async () => {
      await deleteIssueService('issue-uuid-001', 'user');

      expect(issueRepo.deleteIssue).not.toHaveBeenCalled();
    });
  });

  describe('when admin deletes (happy path)', () => {
    it('returns success: true with the deleted issue data', async () => {
      issueRepo.deleteIssue.mockResolvedValue({
        ...MOCK_ISSUE,
        public_id: 'issue-uuid-001',
        title: 'Test Issue',
      });

      const result = await deleteIssueService('issue-uuid-001', 'admin');

      expect(result.success).toBe(true);
      expect(result.issue.public_id).toBe('issue-uuid-001');
    });

    it('calls deleteIssue with the exact publicId', async () => {
      issueRepo.deleteIssue.mockResolvedValue(MOCK_ISSUE);

      await deleteIssueService('issue-uuid-001', 'admin');

      expect(issueRepo.deleteIssue).toHaveBeenCalledWith('issue-uuid-001');
    });
  });

  describe('when issue does not exist', () => {
    it('returns "Issue not found" when deleteIssue returns null', async () => {
      issueRepo.deleteIssue.mockResolvedValue(null);

      const result = await deleteIssueService('ghost-uuid', 'admin');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Issue not found');
    });
  });
});
