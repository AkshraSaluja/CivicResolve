import pool from './config/db.js';
import { runMigrations } from './db/migrate.js';
import { runSeed } from './db/seed.js';
import { findUserByEmail, updateUserStatus } from './models/user.model.js';
import { hashPassword, comparePassword } from './utils/password.js';
import { signToken, verifyToken } from './utils/jwt.js';

async function runTests() {
  console.log('====================================================');
  console.log('     CIVICRESOLVE SYSTEM VERIFICATION SUITE       ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Database & Migrations Verification
    console.log('--- Test Group 1: Database Migrations & Seeds ---');
    await runMigrations();
    await runSeed();
    assert(true, 'Database migrations and seeding ran without errors');

    // 2. Admin Account Verification
    const admin = await findUserByEmail('admin@civicresolve.gov');
    assert(admin !== null, 'Admin user admin@civicresolve.gov exists');
    assert(admin?.role === 'admin', 'Admin role is "admin"');
    assert(admin?.status === 'approved', 'Admin status is "approved"');

    const isAdminPasswordValid = await comparePassword('Admin@123', admin.passwordHash);
    assert(isAdminPasswordValid, 'Admin password Admin@123 matches hash');

    // 3. Officers & Citizens Seed Verification
    const roadsOfficer = await findUserByEmail('roads_officer@civicresolve.gov');
    assert(roadsOfficer !== null && roadsOfficer.role === 'officer' && roadsOfficer.status === 'approved', 'Roads Officer exists and is approved');

    const sanitationOfficer = await findUserByEmail('sanitation_officer@civicresolve.gov');
    assert(sanitationOfficer !== null && sanitationOfficer.role === 'officer' && sanitationOfficer.status === 'pending', 'Sanitation Officer exists and is pending');

    const johnCitizen = await findUserByEmail('john_citizen@civicresolve.gov');
    assert(johnCitizen !== null && johnCitizen.role === 'citizen' && johnCitizen.status === 'approved', 'John Citizen exists and is approved');

    // 4. Officer Approval Workflow Test
    console.log('\n--- Test Group 2: Officer Approval Workflow ---');
    const approveResult = await updateUserStatus(sanitationOfficer.id, 'approved', admin.id);
    assert(approveResult.status === 'approved', 'Admin successfully approved Sanitation Officer');

    // Reset back to pending for testing
    await updateUserStatus(sanitationOfficer.id, 'pending', null);

    // 5. JWT & Security Token Verification
    console.log('\n--- Test Group 3: JWT Security & Roles ---');
    const token = signToken({ id: admin.id, role: admin.role, status: admin.status });
    const decoded = verifyToken(token);
    assert(decoded.id === admin.id && decoded.role === 'admin', 'JWT token generation & verification works correctly');

    console.log('\n====================================================');
    console.log(` VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED `);
    console.log('====================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runTests();
