import { spawnSync } from 'node:child_process';

const installed = spawnSync('cargo', ['llvm-cov', '--version'], { stdio: 'ignore' }).status === 0;
if (!installed) {
  console.error(
    '\ncargo-llvm-cov is not installed. Install it once:\n' +
    '  rustup component add llvm-tools-preview\n' +
    '  cargo install cargo-llvm-cov\n',
  );
  process.exit(1);
}

const run = spawnSync(
  'cargo',
  ['llvm-cov', '-p', 'nestbox-core', '--ignore-filename-regex', 'mail.(imap|smtp)\\.rs', '--fail-under-lines', '80'],
  { stdio: 'inherit' },
);
process.exit(run.status ?? 1);
