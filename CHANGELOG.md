# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Next.js app in `apps/web` with strict TypeScript and Tailwind CSS.
- Code checks: Prettier, Oxlint with type-aware rules, Steiger for Feature-Sliced Design boundaries. Prettier and Oxlint run on staged files before each commit, commitlint checks commit messages.
- Unit tests: Vitest in Node.js, with a guard that fails tests on unexpected network calls.
- Production Docker image with the standalone Next.js server.
