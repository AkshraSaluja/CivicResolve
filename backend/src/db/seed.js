import pool from '../config/db.js';
import { createUser, findUserByEmail } from '../models/user.model.js';
import { hashPassword } from '../utils/password.js';

const seedUsers = [
  {
    fullName: 'System Admin',
    email: 'admin@civicresolve.gov',
    password: 'Admin@123',
    role: 'admin',
    status: 'approved',
    department: null,
    phone: '555-0100'
  },
  {
    fullName: 'Roads Officer',
    email: 'roads_officer@civicresolve.gov',
    password: 'Officer@123',
    role: 'officer',
    status: 'approved',
    department: 'roads',
    phone: '555-0101'
  },
  {
    fullName: 'Sanitation Officer',
    email: 'sanitation_officer@civicresolve.gov',
    password: 'Officer@123',
    role: 'officer',
    status: 'pending',
    department: 'sanitation',
    phone: '555-0102'
  },
  {
    fullName: 'John Citizen',
    email: 'john_citizen@civicresolve.gov',
    password: 'Citizen@123',
    role: 'citizen',
    status: 'approved',
    department: null,
    phone: '555-0103'
  },
  {
    fullName: 'Jane Citizen',
    email: 'jane_citizen@civicresolve.gov',
    password: 'Citizen@123',
    role: 'citizen',
    status: 'approved',
    department: null,
    phone: '555-0104'
  }
];

export async function runSeed() {
  console.log('--- Starting Seed System Check ---');
  try {
    for (const userData of seedUsers) {
      const passwordHash = await hashPassword(userData.password);
      const existingUser = await findUserByEmail(userData.email);
      if (existingUser) {
        // Ensure status, role, and password match seed requirements
        await pool.query(
          `UPDATE users SET password_hash = $1, status = $2, role = $3, department = COALESCE($4, department), phone = COALESCE($5, phone) WHERE id = $6;`,
          [passwordHash, userData.status, userData.role, userData.department, userData.phone, existingUser.id]
        );
        console.log(`Updated seed user: ${userData.email} (Role: ${userData.role}, Status: ${userData.status})`);
      } else {
        const createdUser = await createUser({
          fullName: userData.fullName,
          email: userData.email,
          passwordHash,
          role: userData.role,
          status: userData.status,
          department: userData.department,
          phone: userData.phone
        });
        console.log(`Created seed user successfully: ${createdUser.email} (Role: ${createdUser.role}, Status: ${createdUser.status})`);
      }
    }
    console.log('--- Seed System Check Completed ---');
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  runSeed()
    .then(() => {
      pool.end();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      pool.end();
      process.exit(1);
    });
}
