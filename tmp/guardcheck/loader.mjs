import { pathToFileURL, fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { dirname, resolve as pathResolve } from 'node:path';

// Virtual modules: stub out Next.js runtime + Prisma so we can execute the
// REAL route/guard code under a controlled NODE_ENV without a full build.
// Neither next/* nor prisma is touched on the 403 (production) code path.
const STUB_SPECS = {
  'next/server': `
export class NextResponse {
  static json(body, init = {}) {
    return new Response(JSON.stringify(body), {
      status: (init && init.status) || 200,
      headers: { 'content-type': 'application/json' },
    });
  }
  static redirect(url, status = 307) {
    return new Response(null, { status, headers: { location: String(url) } });
  }
}
export class NextRequest {}
`,
  'next/headers': `
export const cookies = () => ({ get: () => undefined, set() {}, delete() {} });
export const headers = () => ({ get: () => undefined });
`,
  '@/lib/generated/prisma': `
export class PrismaClient { constructor() {} }
export const Prisma = {};
`,
};

export async function resolve(specifier, context, nextResolve) {
  if (Object.prototype.hasOwnProperty.call(STUB_SPECS, specifier)) {
    return { url: 'stub:' + specifier, shortCircuit: true };
  }
  // @/lib/* -> real lib file (Node ESM needs the explicit .js extension)
  if (specifier.startsWith('@/lib/')) {
    const rel = specifier.slice(2) + '.js';
    const abs = pathToFileURL(process.cwd() + '/' + rel).href;
    return nextResolve(abs, context);
  }
  // Relative imports inside project lib/app lack a .js extension (Next's bundler
  // resolves them, but bare Node ESM does not) -> append .js when the file exists.
  if (
    (specifier.startsWith('./') || specifier.startsWith('../')) &&
    !/\.(js|mjs|cjs|json|node)$/.test(specifier)
  ) {
    const parent = context.parentURL
      ? dirname(fileURLToPath(context.parentURL))
      : process.cwd();
    const candidate = pathResolve(parent, specifier + '.js');
    if (existsSync(candidate)) {
      return nextResolve(pathToFileURL(candidate).href, context);
    }
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith('stub:')) {
    const name = url.slice(5);
    return { format: 'module', source: STUB_SPECS[name], shortCircuit: true };
  }
  const r = await nextLoad(url, context);
  // Project app/lib source uses ESM syntax but the package is CJS-context;
  // force these to be parsed as ES modules so we can import the real files.
  if (
    r.format === 'commonjs' &&
    (url.includes('/lib/') || url.includes('/app/')) &&
    !url.includes('node_modules')
  ) {
    return { ...r, format: 'module' };
  }
  return r;
}
