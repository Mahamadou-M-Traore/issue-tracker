# ============================================================
# Feature: User Authentication
# Personal Issue Tracker — SaaS Prototype
# Traces: US-01 (FR-ST-01) · US-02 (FR-ST-02) · US-03 (FR-SC-12)
# ============================================================

Feature: User Authentication
  As a visitor or registered user
  I want to register and log in to the system
  So that I can access protected issue tracking features

  # ── US-01 / AC-01 ────────────────────────────────────────
  Scenario: Successful registration with valid credentials
    Given the registration endpoint is available
    When I register with username "bdd_alice", fullName "Alice Smith", and password "secure123"
    Then the response status should be 201
    And the response body should have "success" equal to "true"
    And the response body should contain a "publicId"
    And the response body should have "role" equal to "user"

  # ── US-01 / AC-02 ────────────────────────────────────────
  Scenario: Duplicate username is rejected
    Given a user with username "bdd_duplicate" already exists
    When I register with username "bdd_duplicate", fullName "Second User", and password "pass5678"
    Then the response status should be 403
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Username Already Exists."

  # ── US-03 / AC-05 ────────────────────────────────────────
  Scenario: Registration with missing required fields is rejected
    Given the registration endpoint is available
    When I register with username "", fullName "No Name", and password "pass123"
    Then the response status should be 400
    And the response body should have "success" equal to "false"

  # ── US-02 / AC-03 ────────────────────────────────────────
  Scenario: Successful login with correct credentials
    Given a registered user with username "bdd_login_ok" and password "mypass99"
    When I log in with username "bdd_login_ok" and password "mypass99"
    Then the response status should be 200
    And the response body should have "success" equal to "true"
    And the response body should contain a "publicId"
    And the response should set an HTTP-only cookie named "token"

  # ── US-02 / AC-04 ────────────────────────────────────────
  Scenario: Login rejected for wrong password
    Given a registered user with username "bdd_login_fail" and password "correctpass"
    When I log in with username "bdd_login_fail" and password "wrongpass"
    Then the response status should be 401
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Invalid Credentials."

  # ── US-02 / AC-04b ───────────────────────────────────────
  Scenario: Login rejected for non-existent username
    Given the login endpoint is available
    When I log in with username "user_xyz_does_not_exist" and password "anypass"
    Then the response status should be 401
    And the response body should have "success" equal to "false"
    And the response body should have "error" equal to "Invalid Credentials."

  # ── US-03 / AC-05 ────────────────────────────────────────
  Scenario: Login with empty password is rejected
    Given the login endpoint is available
    When I log in with username "someone" and password ""
    Then the response status should be 400
    And the response body should have "success" equal to "false"
