// User types
export interface User {
  id: string;
  email: string;
  name?: string | null;
  passwordHash?: string | null;
  image?: string | null;
  provider?: string | null;
  emailVerified?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

// RefreshToken types
export interface RefreshToken {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}

// VerificationToken types
export interface VerificationToken {
  id: string;
  token: string;
  email: string;
  type: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface CreateUserInput {
  email: string;
  name?: string;
  password: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  image?: string;
}

// Tenant types
export interface Tenant {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

// UserTenant types
export interface UserTenant {
  id: string;
  userId: string;
  tenantId: string;
  role: string;
  joinedAt: Date;
}

// ApiKey types
export interface ApiKey {
  id: string;
  userId: string;
  tenantId: string;
  encryptedKey: string;
  keyHint: string;
  provider: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface ApiKeyStatus {
  source: 'platform' | 'personal';
  keyHint: string | null;
  provider: string;
  createdAt: string | null;
}

// Project types
export interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  tenantId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface CreateProjectInput {
  name: string;
  description: string;
}

export interface ProjectListItem extends Project {
  createdBy: {
    id: string;
    name: string | null;
    email: string;
  };
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: Required<ApiMeta>;
}

// Auth types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends CreateUserInput {
  confirmPassword: string;
}

// Utility types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
