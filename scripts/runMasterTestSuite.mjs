import { execSync } from 'node:child_process';

const testSuites = [
  { name: '1. Search & Filter Engine (Tyre dimension normalization, INR currency, public privacy guard)', script: 'scripts/testSearchAndFilter.mjs' },
  { name: '2. Google Sheets Schema Validation (12-column rules, brand/category guards, wholesale mode)', script: 'scripts/testValidator.mjs' },
  { name: '3. Sync & Publish Pipeline (Atomic publish, rejection on invalid data, snapshot preservation)', script: 'scripts/testSyncPipeline.mjs' },
  { name: '4. Jai AI Assistant Grounding (Hours, locations, tyre price lookup, follow-up clarification)', script: 'scripts/testJaiGrounding.mjs' },
  { name: '5. Security & Client Bundle Audit (Zero secret exposure, gitignore rules)', script: 'scripts/securityAudit.mjs' },
];

console.log('================================================================');
console.log('JAI AMBE TRADERS + JAI BHAWANI AGENCIES - MASTER TEST RUNNER');
console.log('================================================================\n');

let passed = 0;

for (const suite of testSuites) {
  console.log(`\n▶ Running ${suite.name}...`);
  try {
    const output = execSync(`node ${suite.script}`, { stdio: 'pipe', encoding: 'utf-8' });
    console.log(output.trim());
    passed++;
  } catch (err) {
    console.error(`❌ Suite Failed: ${suite.name}`);
    console.error(err.stdout || err.stderr || err.message);
    process.exit(1);
  }
}

console.log('\n================================================================');
console.log(`MASTER VERIFICATION COMPLETE: ALL ${passed}/${testSuites.length} SUITES PASSED (100%)`);
console.log('================================================================\n');
