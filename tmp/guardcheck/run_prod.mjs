import { pathToFileURL } from 'node:url';

// Faithful runtime execution of the REAL route file (no copy) under
// NODE_ENV=production. The guard lives at app/api/auth/mock-wechat/route.js:20.
process.env.NODE_ENV = 'production';

const routeUrl = pathToFileURL(
  process.cwd() + '/app/api/auth/mock-wechat/route.js'
).href;

const mod = await import(routeUrl);
const res = await mod.POST();

console.log('PROD_NODE_ENV=' + process.env.NODE_ENV);
console.log('PROD_STATUS=' + res.status);
console.log('PROD_BODY=' + JSON.stringify(await res.json()));
