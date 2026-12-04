import { NextRequest, NextResponse } from 'next/server';
import { ORG_COOKIE, TENANTS } from './lib/brand';

// "?org=<slug>" selects a tenant brand and remembers it in a cookie; "?org=legop" goes back to LegOp.
// No redirect: behind a proxy the internal host would leak into the Location header. Instead the
// cookie is applied to this same request, so the page renders with the chosen brand right away.
export function middleware(request: NextRequest) {
  const org = request.nextUrl.searchParams.get('org');
  if (org === null) return NextResponse.next();
  const valid = TENANTS.some(t => t.slug === org) && org !== 'legop';
  const headers = new Headers(request.headers);
  const others = (request.headers.get('cookie') || '').split(';').map(c => c.trim()).filter(c => c && !c.startsWith(`${ORG_COOKIE}=`));
  if (valid) others.push(`${ORG_COOKIE}=${org}`);
  headers.set('cookie', others.join('; '));
  const res = NextResponse.next({ request: { headers } });
  if (valid) res.cookies.set(ORG_COOKIE, org, { path: '/', maxAge: 60 * 60 * 24 * 180, sameSite: 'lax' });
  else res.cookies.delete(ORG_COOKIE);
  return res;
}

export const config = { matcher: ['/((?!api|_next|favicon|logos|tenants).*)'] };
