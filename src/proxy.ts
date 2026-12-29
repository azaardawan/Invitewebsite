import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Localized storefront only. Admin, API, print pages, invitations (/i), previews (/p),
  // receipts (/r), guests' photo uploads (/g), cafés' tours (/tour), Next internals and files are not locale-routed.
  matcher: ['/((?!admin|ads/|api|media|print/|i/|p/|r/|ref/|t/|g/|tour/|_next|_vercel|.*\\..*).*)'],
};
