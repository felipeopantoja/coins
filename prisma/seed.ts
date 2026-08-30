import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hash = bcrypt.hashSync('123', 10);

  const users = [
    { name: 'Felipe', username: 'felipe', hash, role: 'user' },
    { name: 'Iolanda', username: 'iolanda', hash, role: 'user' },
    { name: 'Administrador', username: 'admin', hash, role: 'admin' },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { username: user.username },
      update: {},
      create: user,
    });
  }
  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
