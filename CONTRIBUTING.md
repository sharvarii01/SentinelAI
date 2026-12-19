# Contributing to SentinelAI

Thank you for your interest in contributing to SentinelAI!

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/SentinelAI.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Commit using conventional commits (see below)
6. Push and open a Pull Request

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new detection module
fix: resolve socket reconnection bug
docs: update API documentation
chore: upgrade dependencies
refactor: restructure AI pipeline
test: add unit tests for tracking
```

## Code Style

- **TypeScript/JavaScript**: Prettier + ESLint (run `npm run format`)
- **Python**: Follow PEP 8 (4-space indent)
- **All files**: Use LF line endings (enforced by .editorconfig)

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `dev` | Active development |
| `feature/*` | New features |
| `fix/*` | Bug fixes |
| `docs/*` | Documentation updates |

## Pull Request Checklist

- [ ] Code follows the project style guide
- [ ] Self-reviewed the changes
- [ ] Added/updated relevant documentation
- [ ] No new lint errors
- [ ] TypeScript compiles without errors (server/client)
- [ ] Python imports resolve (ai-service)

## Project Structure

See [README.md](./README.md) for full architecture overview.
