# Contributing to SweepOS

Thanks for considering a contribution. Here's how to get started.

## Development Setup

```bash
git clone https://github.com/jasonpaulmichaels/sweepOS.git
cd sweepOS
npm ci
npm run dev
```

## Code Style

- TypeScript strict mode
- React functional components with hooks
- One IPC handler file per feature domain in `src/main/ipc/`
- All system commands via `execFile`, never `exec` with shell strings
- CSS uses the Neo-Noir Glass Monitor design system tokens in `globals.css`

## Pull Request Process

1. Fork the repo and create a feature branch from `main`
2. Make your changes with clear, focused commits
3. Run `npm run build` to verify the build passes
4. Test your changes manually (no test suite yet)
5. Open a PR with a clear description of what changed and why

## Reporting Bugs

Use the [bug report template](https://github.com/jasonpaulmichaels/sweepOS/issues/new?template=bug_report.md).

## Feature Requests

Use the [feature request template](https://github.com/jasonpaulmichaels/sweepOS/issues/new?template=feature_request.md).

## Security

See [SECURITY.md](SECURITY.md) for reporting security issues.
