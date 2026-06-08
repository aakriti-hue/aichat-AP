# 🧪 Playwright Automation – ReAlpha

## 📦 Setup

### 1. Clone repo

- Open GitHub
- Go to the automation repository
- Click Code → Clone (or copy repo link)

### 2. Open project

- Open Visual Studio Code
- Open the cloned folder

### 3. Install dependencies

Open terminal and run:
npm ci

### 4. Install browsers

npx playwright install

---

## ⚙️ Environment

Create .env file:

TEST_ENV=staging

STAGING_DEFAULT_EMAIL=
STAGING_DEFAULT_PASSWORD=""
STAGING_DEFAULT_WORKSPACE=

STAGING_ADMIN_EMAIL=
STAGING_ADMIN_PASSWORD=""

STAGING_MORTGAGE_EMAIL=
STAGING_MORTGAGE_PASSWORD=""

PROD_DEFAULT_EMAIL=
PROD_DEFAULT_PASSWORD=""

Wrap password values in quotes, especially if they contain special characters like #.

---

## ▶️ Run Tests

Run on staging (default):
npx playwright test

Run AI Chat login scenarios:
npm run test:aichat:login

Each AI Chat login step stays visible for 2 seconds, and each finished case stays visible for 5 seconds locally.
To change the pauses:
STEP_VIEW_MS=4000 CASE_VIEW_MS=7000 npm run test:aichat:login

To change only the finished-case pause:
CASE_VIEW_MS=7000 npm run test:aichat:login

Run only AI Chat negative login scenarios:
npm run test:aichat:login:negative

Run AI Chat logout scenarios:
npm run test:aichat:logout

Run on production:

Mac/Linux:
TEST_ENV=prod npx playwright test

Windows (PowerShell):
$env:TEST_ENV="prod"; npx playwright test

---

## 📊 Report

npx playwright show-report

---

## 🚀 CI

Runs on GitHub Actions
