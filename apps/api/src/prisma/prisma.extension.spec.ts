import { describe, expect, it, vi } from 'vitest';
// Import after mock is set up
import { tenantExtension } from './prisma.extension';

/**
 * Tests the tenant extension logic by extracting the $allOperations
 * callback from the extension definition.
 *
 * We mock Prisma.defineExtension to capture the raw config object,
 * then invoke the callback directly with mock args/query.
 */

// Capture the extension config when defineExtension is called
let capturedConfig: Record<string, unknown> | undefined;

vi.mock('../generated/prisma/client', () => ({
  Prisma: {
    defineExtension: (config: Record<string, unknown>) => {
      capturedConfig = config;
      return config;
    },
  },
}));

describe('tenantExtension', () => {
  const TENANT_ID = 'tenant-123';

  // Invoke tenantExtension to trigger defineExtension and capture the config
  tenantExtension(TENANT_ID);

  const queryConfig = capturedConfig?.query as { $allOperations: (...args: unknown[]) => unknown };
  const allOps = queryConfig.$allOperations;

  it('should define an extension with query.$allOperations', () => {
    expect(capturedConfig).toBeDefined();
    expect(queryConfig).toBeDefined();
    expect(allOps).toBeTypeOf('function');
  });

  it('should skip tenant injection for User model', async () => {
    const mockQuery = vi.fn().mockResolvedValue([]);
    const args = { where: { email: 'test@test.com' } };

    await allOps({ args, query: mockQuery, model: 'User' });

    expect(mockQuery).toHaveBeenCalledWith(args);
    expect(args.where).not.toHaveProperty('tenantId');
  });

  it('should skip tenant injection for Tenant model', async () => {
    const mockQuery = vi.fn().mockResolvedValue([]);
    const args = { where: { name: 'Test' } };

    await allOps({ args, query: mockQuery, model: 'Tenant' });

    expect(mockQuery).toHaveBeenCalledWith(args);
    expect(args.where).not.toHaveProperty('tenantId');
  });

  it('should inject tenantId into existing where clause', async () => {
    const mockQuery = vi.fn().mockResolvedValue([]);
    const args = { where: { id: 'some-id' } };

    await allOps({ args, query: mockQuery, model: 'ApiKey' });

    const calledArgs = mockQuery.mock.calls[0][0];
    expect(calledArgs.where).toHaveProperty('tenantId', TENANT_ID);
    expect(calledArgs.where).toHaveProperty('id', 'some-id');
  });

  it('should create where clause with tenantId when none exists', async () => {
    const mockQuery = vi.fn().mockResolvedValue([]);
    const args = {};

    await allOps({ args, query: mockQuery, model: 'ApiKey' });

    const calledArgs = mockQuery.mock.calls[0][0];
    expect(calledArgs.where).toEqual({ tenantId: TENANT_ID });
  });

  it('should inject tenantId into data for create operations', async () => {
    const mockQuery = vi.fn().mockResolvedValue({});
    const args = { data: { encryptedKey: 'abc', provider: 'openai' } };

    await allOps({ args, query: mockQuery, model: 'ApiKey' });

    const calledArgs = mockQuery.mock.calls[0][0];
    expect(calledArgs.data).toHaveProperty('tenantId', TENANT_ID);
    expect(calledArgs.data).toHaveProperty('encryptedKey', 'abc');
  });

  it('should not inject data.tenantId when no data field exists', async () => {
    const mockQuery = vi.fn().mockResolvedValue({});
    const args = { where: {} };

    await allOps({ args, query: mockQuery, model: 'UserTenant' });

    const calledArgs = mockQuery.mock.calls[0][0];
    expect(calledArgs).not.toHaveProperty('data');
  });

  it('should preserve all existing where conditions', async () => {
    const mockQuery = vi.fn().mockResolvedValue([]);
    const args = { where: { isDefault: true, provider: 'openai' } };

    await allOps({ args, query: mockQuery, model: 'ApiKey' });

    const calledArgs = mockQuery.mock.calls[0][0];
    expect(calledArgs.where).toEqual({
      isDefault: true,
      provider: 'openai',
      tenantId: TENANT_ID,
    });
  });

  it('should handle undefined model as tenant-scoped', async () => {
    const mockQuery = vi.fn().mockResolvedValue([]);
    const args = { where: { id: '1' } };

    await allOps({ args, query: mockQuery, model: undefined });

    const calledArgs = mockQuery.mock.calls[0][0];
    expect(calledArgs.where).toHaveProperty('tenantId', TENANT_ID);
  });
});
