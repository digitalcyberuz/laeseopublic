// This file is no longer used since we switched to in-memory storage for the backend
// to avoid database configuration issues in this environment.

async function main() {
  console.log('Seeding skipped: Using in-memory database in server.ts');
  console.log('Default Admin user is automatically created on server start.');
  console.log('Email: admin@leaseo.com');
  console.log('Password: password');
}

main().catch((e) => {
  console.error(e);
  (process as any).exit(1);
});