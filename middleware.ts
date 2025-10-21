export { default } from 'next-auth/middleware';

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/users/:path*',
    '/api/clients/:path*',
    '/api/vendors/:path*',
    '/api/products/:path*',
    '/api/quotes/:path*',
    '/api/orders/:path*',
  ],
};
