# ============================================================
# Feature: Administrator Functions
# Personal Issue Tracker — SaaS Prototype
# Traces: US-06 (FR-UC-05) · US-07 (FR-ST-10)
# ============================================================

Feature: Administrator Functions
  As an Administrator
  I want to assign issues to team members and delete resolved issues
  So that I can manage work distribution and keep the system clean

  # ── US-07 / AC-11 ────────────────────────────────────────
  Scenario: Administrator assigns an issue to a registered user
    Given I am logged in as an administrator
    And an unassigned issue exists
    And a registered user exists to be assigned
    When I assign the issue to that user
    Then the response status should be 200
    And the response body should have "success" equal to "true"
    And the assigned issue "assigned_to" should match the user publicId

  # ── US-07 / AC-12 ────────────────────────────────────────
  Scenario: Regular user is blocked from assigning an issue
    Given I am logged in as a regular user
    And an unassigned issue exists
    And a registered user exists to be assigned
    When I assign the issue to that user
    Then the response status should be 403
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Forbidden"

  # ── FR-ST-10: cannot assign finished issue ────────────────
  Scenario: Administrator cannot assign a finished issue
    Given I am logged in as an administrator
    And a finished issue exists
    And a registered user exists to be assigned
    When I assign the issue to that user
    Then the response status should be 400
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Cannot assign finished issue"

  # ── US-06 / AC-09 ────────────────────────────────────────
  Scenario: Administrator permanently deletes an issue
    Given I am logged in as an administrator
    And a deletable issue exists
    When I delete that issue
    Then the response status should be 200
    And the response body should have "success" equal to "true"
    And the deleted issue data should be returned

  # ── US-06 / AC-10 ────────────────────────────────────────
  Scenario: Regular user is blocked from deleting an issue
    Given I am logged in as a regular user
    And a deletable issue exists
    When I delete that issue
    Then the response status should be 403
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Forbidden"
