require('dotenv').config({ quiet: true });
const { execSync } = require('child_process');

const suffixed = Object.entries(process.env)
  .filter(([key]) => /^XAUTH_TRAVELPORT_ACCESSGROUP_\w+$/.test(key))
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));

const groups = suffixed.length > 0
  ? suffixed
  : process.env.XAUTH_TRAVELPORT_ACCESSGROUP
    ? [['XAUTH_TRAVELPORT_ACCESSGROUP', process.env.XAUTH_TRAVELPORT_ACCESSGROUP]]
    : [];

if (groups.length === 0) {
  console.error('No XAUTH_TRAVELPORT_ACCESSGROUP or XAUTH_TRAVELPORT_ACCESSGROUP_* variable found in .env');
  process.exit(1);
}

let failed = false;

for (const [key, value] of groups) {
  console.log(`\n--- Running suite with ${key} ---\n`);
  try {
    execSync('npm run test:suite', {
      stdio: 'inherit',
      env: { ...process.env, XAUTH_TRAVELPORT_ACCESSGROUP: value },
    });
  } catch {
    console.error(`Suite failed for ${key}`);
    failed = true;
  }
}

process.exit(failed ? 1 : 0);
