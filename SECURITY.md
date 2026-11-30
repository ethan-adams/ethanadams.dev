# Security

## Reporting a problem

Email hello@ethanadams.dev with what you found and how to reproduce it.
Please do not open a public issue for a security problem. I aim to reply
within a week.

## Scope

This repo is a static site with no backend, accounts, or forms. The code on
`master` and the live site at https://ethanadams.dev are in scope. Each linked
project has its own repo.

## What is in place

- Security headers, including a Content Security Policy, set in `vercel.json`.
- Dependabot for npm packages and GitHub Actions.
- CodeQL analysis on pushes to `master`, on pull requests, and weekly.
- A gitleaks scan of the full git history in CI.
