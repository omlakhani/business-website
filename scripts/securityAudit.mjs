import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';

console.log('--- RUNNING SECURITY & SECRET LEAK AUDIT ---');

const staticDir = path.join(process.cwd(), '.next', 'static');
let leakedSecrets = [];

const PROHIBITED_STRINGS = [
  'SUPABASE_SECRET_KEY',
  'GOOGLE_PRIVATE_KEY',
  'GEMINI_API_KEY',
  'BEGIN PRIVATE KEY',
  'service_role',
];

function scanDirectory(dir) {
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      scanDirectory(fullPath);
    } else if (file.endsWith('.js') || file.endsWith('.json')) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      for (const forbidden of PROHIBITED_STRINGS) {
        if (content.includes(forbidden)) {
          leakedSecrets.push({ file: fullPath, forbidden });
        }
      }
    }
  }
}

scanDirectory(staticDir);

if (leakedSecrets.length > 0) {
  console.error('❌ SECURITY AUDIT FAILED! Potential secret leaks found in client bundles:', leakedSecrets);
  process.exit(1);
} else {
  console.log('✓ Security Audit Passed: Zero private keys or server-only secret tokens found in client build artifacts.');
}

// Verify .gitignore covers all sensitive files
const gitignoreContent = fs.readFileSync(path.join(process.cwd(), '.gitignore'), 'utf-8');
assert.ok(gitignoreContent.includes('.env*.local'), '.gitignore must ignore .env*.local');
assert.ok(gitignoreContent.includes('*.pem'), '.gitignore must ignore *.pem');
assert.ok(gitignoreContent.includes('*.key'), '.gitignore must ignore *.key');
assert.ok(gitignoreContent.includes('service-account.json'), '.gitignore must ignore service-account.json');
console.log('✓ .gitignore Verification Passed: All secret and credential patterns strictly excluded from git tracking.');

console.log('ALL SECURITY AUDITS PASSED SUCCESSFULLY!');
