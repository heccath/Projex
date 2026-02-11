// HTTP Status Codes
export const HTTP_STATUS = {
  // Success
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,

  // Redirection
  MOVED_PERMANENTLY: 301,
  FOUND: 302,
  NOT_MODIFIED: 304,

  // Client Errors
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,

  // Server Errors
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

export type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];

// Error Codes
export const ERROR_CODE = {
  // Authentication
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_UNAUTHORIZED: 'AUTH_UNAUTHORIZED',
  AUTH_FORBIDDEN: 'AUTH_FORBIDDEN',

  // Validation
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  VALIDATION_REQUIRED: 'VALIDATION_REQUIRED',
  VALIDATION_INVALID_FORMAT: 'VALIDATION_INVALID_FORMAT',

  // Resource
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_ALREADY_EXISTS: 'RESOURCE_ALREADY_EXISTS',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // Server
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
} as const;

export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE];

// User Roles (matches Prisma enum Role)
export const USER_ROLE = {
  ADMIN: 'ADMIN',
  PM: 'PM',
  REVIEWER: 'REVIEWER',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

// Project Status (matches Prisma enum ProjectStatus)
export const PROJECT_STATUS = {
  DRAFT: 'DRAFT',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETE: 'COMPLETE',
} as const;

export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS];

// Project Validation
export const PROJECT_VALIDATION = {
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 100,
  DESCRIPTION_MIN_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 5000,
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// Date/Time
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
} as const;

// Regex Patterns
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  URL: /^https?:\/\/.+/,
} as const;

// Mime Types
export const MIME_TYPE = {
  JSON: 'application/json',
  HTML: 'text/html',
  TEXT: 'text/plain',
  XML: 'application/xml',
  PDF: 'application/pdf',
  PNG: 'image/png',
  JPEG: 'image/jpeg',
  GIF: 'image/gif',
  SVG: 'image/svg+xml',
} as const;

export type MimeType = (typeof MIME_TYPE)[keyof typeof MIME_TYPE];

// Authentication
export const AUTH = {
  ACCESS_TOKEN_EXPIRY: 15 * 60,
  REFRESH_TOKEN_EXPIRY: 7 * 24 * 60 * 60,
  VERIFICATION_TOKEN_EXPIRY: 24 * 60 * 60,
  MIN_PASSWORD_LENGTH: 8,
  BCRYPT_ROUNDS: 12,
} as const;

export const AUTH_PROVIDER = {
  EMAIL: 'email',
  GOOGLE: 'google',
} as const;

export type AuthProvider = (typeof AUTH_PROVIDER)[keyof typeof AUTH_PROVIDER];

export const TOKEN_TYPE = {
  EMAIL_VERIFICATION: 'EMAIL_VERIFICATION',
  PASSWORD_RESET: 'PASSWORD_RESET',
} as const;

export type TokenType = (typeof TOKEN_TYPE)[keyof typeof TOKEN_TYPE];

// API Key Management
export const API_KEY = {
  PROVIDER_OPENROUTER: 'openrouter',
  SOURCE_PLATFORM: 'platform',
  SOURCE_PERSONAL: 'personal',
  HINT_PREFIX_LENGTH: 3,
  HINT_SUFFIX_LENGTH: 4,
  ENCRYPTION_ALGORITHM: 'aes-256-gcm',
  IV_LENGTH: 16,
  AUTH_TAG_LENGTH: 16,
} as const;

export type ApiKeySource = typeof API_KEY.SOURCE_PLATFORM | typeof API_KEY.SOURCE_PERSONAL;

// Document Section Types
export const DOCUMENT_SECTION_TYPE = {
  PRODUCT_VISION: 'PRODUCT_VISION',
  FUNCTIONAL_REQUIREMENTS: 'FUNCTIONAL_REQUIREMENTS',
  TECHNICAL_SPECS: 'TECHNICAL_SPECS',
  RECOMMENDED_STACK: 'RECOMMENDED_STACK',
} as const;

export type DocumentSectionType =
  (typeof DOCUMENT_SECTION_TYPE)[keyof typeof DOCUMENT_SECTION_TYPE];

// OpenRouter Configuration
export const OPENROUTER = {
  BASE_URL: 'https://openrouter.ai/api/v1',
  DEFAULT_MODEL: 'anthropic/claude-sonnet-4-20250514',
  TIMEOUT_MS: 60000,
  MAX_RETRIES: 3,
  INITIAL_RETRY_DELAY_MS: 1000,
} as const;

// Generation Configuration
export const GENERATION = {
  SECTIONS: [
    { type: 'PRODUCT_VISION', title: 'Vision Produit', order: 0 },
    { type: 'FUNCTIONAL_REQUIREMENTS', title: 'Exigences Fonctionnelles', order: 1 },
    { type: 'TECHNICAL_SPECS', title: 'Spécifications Techniques', order: 2 },
    { type: 'RECOMMENDED_STACK', title: 'Stack Recommandée', order: 3 },
  ],
} as const;

// Prompt Types
export const PROMPT_TYPE = {
  ARCHITECTURE: 'ARCHITECTURE',
  FEATURES: 'FEATURES',
  TECHNICAL: 'TECHNICAL',
  STACK: 'STACK',
  TESTING: 'TESTING',
  DEPLOYMENT: 'DEPLOYMENT',
} as const;

export type PromptType = (typeof PROMPT_TYPE)[keyof typeof PROMPT_TYPE];

// Prompt Generation Configuration
export const PROMPT_GENERATION = {
  PROMPTS: [
    { type: 'ARCHITECTURE', title: 'Prompt Architecture', order: 0 },
    { type: 'FEATURES', title: 'Prompt Fonctionnalités', order: 1 },
    { type: 'TECHNICAL', title: 'Prompt Technique', order: 2 },
    { type: 'STACK', title: 'Prompt Stack & Setup', order: 3 },
    { type: 'TESTING', title: 'Prompt Tests', order: 4 },
    { type: 'DEPLOYMENT', title: 'Prompt Déploiement', order: 5 },
  ],
} as const;

// Invitation Status
export const INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  EXPIRED: 'EXPIRED',
} as const;

export type InvitationStatus = (typeof INVITATION_STATUS)[keyof typeof INVITATION_STATUS];

// Invitation Configuration
export const INVITATION = {
  EXPIRY_DAYS: 7,
} as const;

// GDPR / Privacy
export const GDPR = {
  DELETION_GRACE_DAYS: 30,
  CANCELLATION_WINDOW_DAYS: 7,
  EXPORT_LINK_EXPIRY_HOURS: 1,
} as const;

// AI Quota
export const QUOTA = {
  MONTHLY_TOKEN_LIMIT: 50000,
  WARNING_THRESHOLD: 0.8,
  MODELS_CACHE_TTL_MS: 60 * 60 * 1000, // 1 hour
} as const;

// Environment
export const ENV = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test',
} as const;

export type Environment = (typeof ENV)[keyof typeof ENV];
