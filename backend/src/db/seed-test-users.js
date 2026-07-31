import pool from '../config/db.js';
import { createUser, findUserByEmail } from '../models/user.model.js';
import { hashPassword } from '../utils/password.js';

const TEST_PASSWORD = 'TestPass123';

const usersToSeed = [
  {
    fullName: 'Roads Officer',
    email: 'roads_officer@civicresolve.gov',
    role: 'officer',
    department: 'roads',
    phone: '555-0101'
  },
  {
    fullName: 'Sanitation Officer',
    email: 'sanitation_officer@civicresolve.gov',
    role: 'officer',
    department: 'sanitation',
    phone: '555-0102'
  },
  {
    fullName: 'System Admin',
    email: 'admin@civicresolve.gov',
    role: 'admin',
    department: null,
    phone: '555-0100'
  }
];

async function seed() {
  try {
    console.log('Starting database seeding...');
    const passwordHash = await hashPassword(TEST_PASSWORD);

    for (const userData of usersToSeed) {
      const existingUser = await findUserByEmail(userData.email);
      if (existingUser) {
        console.log(`User already exists: ${userData.email} (role: ${existingUser.role})`);
      } else {
        const createdUser = await createUser({
          fullName: userData.fullName,
          email: userData.email,
          passwordHash,
          role: userData.role,
          department: userData.department,
          phone: userData.phone
        });
        console.log(`Created user successfully: ${createdUser.email} (role: ${createdUser.role})`);
      }
    }
    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await pool.end();
    console.log('Database pool connection closed.');
  }
}

seed();
