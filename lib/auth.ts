import 'server-only';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
export const COOKIE = 'sjcc_session';
export function usernameMatches(username:string) {
  const expected=process.env.ADMIN_USERNAME||'';
  const a=Buffer.from(username),b=Buffer.from(expected);
  return Boolean(expected)&&a.length===b.length&&timingSafeEqual(a,b);
}
export function passwordMatches(password:string) {
  const [salt, expected] = (process.env.ADMIN_PASSWORD_HASH || '').split(':');
  if (!salt || !expected || password.length > 256) return false;
  const a = scryptSync(password, salt, 64), b = Buffer.from(expected, 'hex');
  return a.length === b.length && timingSafeEqual(a,b);
}
function sign(payload:string) { if(!process.env.SESSION_SECRET) throw Error('Authentication is not configured.'); return createHmac('sha256',process.env.SESSION_SECRET).update(payload).digest('base64url'); }
export function issueSession() { const payload=Buffer.from(JSON.stringify({expires:Date.now()+8*60*60*1000,nonce:randomBytes(16).toString('hex')})).toString('base64url'); return payload+'.'+sign(payload); }
export function validSession(token:string) {
  try { const [payload,signature,...rest]=token.split('.'); if(!payload||!signature||rest.length)return false;const a=Buffer.from(signature),b=Buffer.from(sign(payload));if(a.length!==b.length||!timingSafeEqual(a,b))return false;return JSON.parse(Buffer.from(payload,'base64url').toString()).expires>Date.now(); }catch{return false;}
}
export async function authenticated(){return validSession((await cookies()).get(COOKIE)?.value||'');}
export function sameOrigin(req:Request){
  try { const origin=new URL(req.headers.get('origin')||'');return origin.host===req.headers.get('host') && (process.env.NODE_ENV!=='production'||origin.protocol==='https:'); }catch{return false;}
}
