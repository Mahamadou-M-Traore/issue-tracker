# BDD Tests — Personal Issue Tracker
## Cucumber.js + Supertest + Gherkin

---

## WHAT IS THIS

Full Behaviour-Driven Development (BDD) test suite using:

| Tool | Role |
|---|---|
| **Cucumber.js** | BDD framework — runs `.feature` files |
| **Gherkin** | Language for `.feature` files (Given/When/Then) |
| **Supertest** | Makes real HTTP requests to the Express app |
| **Node.js assert** | Built-in assertions in step definitions |

---

## DIRECTORY STRUCTURE

Place everything inside your project root:

```
your-project/
├── features/
│   ├── auth.feature            ← US-01, US-02, US-03
│   ├── issues.feature          ← US-04, US-05, US-08
│   ├── admin.feature           ← US-06, US-07
│   ├── support/
│   │   ├── world.js            ← shared state & helpers
│   │   └── hooks.js            ← BeforeAll/AfterAll cleanup
│   └── step_definitions/
│       ├── auth.steps.js       ← steps for auth.feature
│       └── issues.steps.js     ← steps for issues + admin features
├── cucumber.yml                ← Cucumber configuration
└── .env                        ← DATABASE_URL, JWT_SECRET, CLIENT_URL
```

---

## SETUP

### 1. Install dependencies

```bash
npm install --save-dev @cucumber/cucumber supertest
```

### 2. Add the `bdd` script to package.json

```json
"scripts": {
  "bdd": "cucumber-js"
}
```

### 3. Make sure .env is ready

```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname
JWT_SECRET=any_secret_string
CLIENT_URL=http://localhost:8080
```

### 4. Run the BDD tests

```bash
npm run bdd
```

Or run a specific feature:

```bash
npx cucumber-js features/auth.feature
npx cucumber-js features/issues.feature
npx cucumber-js features/admin.feature
```

---

## EXPECTED OUTPUT

```
Feature: User Authentication

  Scenario: Successful registration with valid credentials     ✓
  Scenario: Duplicate username is rejected                     ✓
  Scenario: Registration with missing required fields          ✓
  Scenario: Successful login with correct credentials          ✓
  Scenario: Login rejected for wrong password                  ✓
  Scenario: Login rejected for non-existent username           ✓
  Scenario: Login with empty password is rejected              ✓

Feature: Issue Lifecycle Management

  Scenario: Create issue with valid data                       ✓
  Scenario: Issue creation rejected when title is empty        ✓
  Scenario: Issue creation rejected for invalid priority       ✓
  Scenario: All authenticated users see all issues             ✓
  Scenario: Update issue status from available to in_progress  ✓
  Scenario: Invalid status transition is rejected              ✓
  Scenario: Finished issue cannot be modified                  ✓
  Scenario: Unassigned issue cannot advance status             ✓
  Scenario: Completely invalid status string is rejected       ✓
  Scenario: Advancing status to finished records completed_at  ✓

Feature: Administrator Functions

  Scenario: Administrator assigns an issue to a user           ✓
  Scenario: Regular user is blocked from assigning             ✓
  Scenario: Administrator cannot assign a finished issue       ✓
  Scenario: Administrator permanently deletes an issue         ✓
  Scenario: Regular user is blocked from deleting              ✓

22 scenarios (22 passed)
---

An HTML report is generated at: cucumber-report.html
```

---

## TRACEABILITY

| Feature File | User Stories | Requirements |
|---|---|---|
| auth.feature | US-01, US-02, US-03 | FR-ST-01, FR-ST-02, FR-SC-12 |
| issues.feature | US-04, US-05, US-08 | FR-UC-03, FR-UC-04, FR-SC-06, FR-ST-07, FR-UC-11 |
| admin.feature | US-06, US-07 | FR-UC-05, FR-ST-10 |
