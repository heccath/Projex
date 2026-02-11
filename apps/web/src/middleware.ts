import { createAuthMiddleware } from '@repo/auth/next';

export const middleware = createAuthMiddleware({
  protectedRoutes: ['/dashboard/*', '/settings/*', '/projects/*'],
  authRoutes: ['/login', '/register', '/forgot-password'],
  loginUrl: '/login',
  homeUrl: '/dashboard',
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};
