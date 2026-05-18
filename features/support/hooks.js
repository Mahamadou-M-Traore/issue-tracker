// ============================================================
// features/support/hooks.js
// Global Before / After hooks for the BDD test suite
// ============================================================

import { Before, After, AfterAll, BeforeAll } from '@cucumber/cucumber';
import pool from '../../server/db/pool.js';
import { created } from './world.js';

// ── AfterAll: clean up every user and issue created ─────────
AfterAll(async () => {
  try {
    if (created.issueIds.length > 0) {
      await pool.query(
        'DELETE FROM issues WHERE public_id = ANY($1)',
        [created.issueIds]
      );
    }
    if (created.usernames.length > 0) {
      await pool.query(
        'DELETE FROM users WHERE username = ANY($1)',
        [created.usernames]
      );
    }
  } finally {
    await pool.end();
  }
});
