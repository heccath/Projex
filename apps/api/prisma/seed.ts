import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

async function main() {
  const connectionString =
    process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5433/nexu_dev';
  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: 'admin@projex.dev' },
    update: {},
    create: {
      email: 'admin@projex.dev',
      name: 'Admin Projex',
    },
  });

  console.log(`User created: ${user.email} (${user.id})`);

  // Create test tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Projex Demo',
    },
  });

  console.log(`Tenant created: ${tenant.name} (${tenant.id})`);

  // Link user to tenant as ADMIN
  const membership = await prisma.userTenant.create({
    data: {
      userId: user.id,
      tenantId: tenant.id,
      role: 'ADMIN',
    },
  });

  console.log(`Membership created: ${membership.role} role (${membership.id})`);

  await prisma.$disconnect();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
