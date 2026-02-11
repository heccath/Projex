import { Prisma } from '../generated/prisma/client';

const GLOBAL_MODELS = ['User', 'Tenant'];

export function tenantExtension(tenantId: string) {
  return Prisma.defineExtension({
    query: {
      $allOperations({ args, query, model }) {
        if (GLOBAL_MODELS.includes(model ?? '')) {
          return query(args);
        }

        const whereArgs = args as { where?: Record<string, unknown> };
        if (whereArgs.where) {
          whereArgs.where = { ...whereArgs.where, tenantId };
        } else {
          whereArgs.where = { tenantId };
        }

        const dataArgs = args as { data?: Record<string, unknown> };
        if (dataArgs.data && typeof dataArgs.data === 'object') {
          dataArgs.data = { ...dataArgs.data, tenantId };
        }

        return query(args);
      },
    },
  });
}
