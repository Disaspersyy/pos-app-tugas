import path from 'path';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      password: hashedPassword,
      role: 'ADMIN', // <-- TAMBAHKAN INI (Ubah role user lama jadi ADMIN)
    },
    create: {
      name: 'Admin Kasir',
      username: 'admin',
      email: 'admin@pos.com',
      password: hashedPassword,
      role: 'ADMIN', // <-- TAMBAHKAN INI
    },
  });

  console.log('🎉 AKUN BERHASIL DIUBAH JADI ADMIN!', admin);
}

main()
  .catch((e) => {
    console.error('Error Seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });