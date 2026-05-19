# ============================================================
# Feature: Issue Lifecycle Management
# Personal Issue Tracker — SaaS Prototype
# Traces: US-04 (FR-UC-03, FR-ST-07) · US-05 (FR-UC-04, FR-SC-06)
#         US-08 (FR-UC-11)
# ============================================================

Feature: Issue Lifecycle Management
  As an authenticated user
  I want to create issues, update their status, and view all issues
  So that I can track and manage work effectively

  Background:
    Given I am logged in as a regular user

  # ── US-04 / AC-06 ────────────────────────────────────────
  Scenario: Create issue with valid data
    When I create an issue with title "Login bug on mobile", description "iOS Safari fails", and priority "high"
    Then the response status should be 201
    And the response body should have "success" equal to "true"
    And the created issue should have status "available"
    And the created issue should have priority "high"
    And the created issue should contain a "public_id"

  # ── US-04 / AC-07 ────────────────────────────────────────
  Scenario: Issue creation rejected when title is empty
    When I create an issue with title "", description "some desc", and priority "low"
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Invalid title"

  # ── FR-ST-07 ─────────────────────────────────────────────
  Scenario: Issue creation rejected for invalid priority
    When I create an issue with title "Valid title", description "desc", and priority "critical"
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Invalid priority"

  # ── US-08 / AC-13 ────────────────────────────────────────
  Scenario: All authenticated users see all issues in the system
    Given an issue titled "Visible to all" exists in the system
    When I request the list of all issues
    Then the response status should be 200
    And the response body should have "success" equal to "true"
    And the response body should contain an array field "issues"
    And the issue titled "Visible to all" should appear in the list

  # ── US-05 / AC-08 ────────────────────────────────────────
  Scenario: Update issue status from available to in_progress
    Given an issue exists and is assigned to a user
    When I update the issue status to "in_progress"
    Then the response status should be 200
    And the response body should have "success" equal to "true"
    And the updated issue should have status "in_progress"

  # ── FR-SC-06 ─────────────────────────────────────────────
  Scenario: Invalid status transition is rejected
    Given an issue exists with status "available"
    When I update the issue status to "finished"
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body "error" should contain "Cannot transition"

  # ── FR-SC-06 ─────────────────────────────────────────────
  Scenario: Finished issue cannot be modified
    Given an issue exists that has been completed
    When I update the issue status to "in_progress"
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Finished issues cannot be modified"

  # ── FR-UC-04 ─────────────────────────────────────────────
  Scenario: Unassigned issue cannot advance status
    Given an unassigned issue exists with status "available"
    When I update the issue status to "in_progress"
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Issue must be assigned first"

  # ── FR-SC-06 ─────────────────────────────────────────────
  Scenario: Completely invalid status string is rejected
    Given an issue exists with status "available"
    When I update the issue status to "closed"
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Invalid status"

  # ── US-05: status completes with completed_at ────────────
  Scenario: Advancing status to finished records completed_at
    Given an issue exists and is assigned to a user
    And the issue status is "in_progress"
    When I update the issue status to "finished"
    Then the response status should be 200
    And the updated issue should have status "finished"
    And the updated issue should have a "completed_at" timestamp
