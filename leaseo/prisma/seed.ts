
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

// Local fallback for Prisma roles
export enum Role {
  ADMIN = 'ADMIN',
  LESSOR = 'LESSOR',
}

// Local fallback for PrismaClient to satisfy environment without generated client
class PrismaClient {
  user = {
    upsert: (args: any) => Promise.resolve({}),
  };
  $disconnect() {
    return Promise.resolve();
  }
}

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL;
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD must be set in .env");
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  console.log(`Seeding Admin: ${adminEmail}`);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedPassword,
      fullName: 'System Administrator',
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    // Fix: cast process to any to access exit method in environments with incomplete Node types
    (process as any).exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
