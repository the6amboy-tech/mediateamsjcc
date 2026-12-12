import 'server-only';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
export const COOKIE = 'sjcc_session';
export type SessionRole='admin'|'viewer';
export function usernameMatches(username:string,role:SessionRole='admin') {
  const expected=process.env[role==='admin'?'ADMIN_USERNAME':'VIEWER_USERNAME']||'';
  const a=Buffer.from(username),b=Buffer.from(expected);
  return Boolean(expected)&&a.length===b.length&&timingSafeEqual(a,b);
}
export function passwordMatches(password:string,role:SessionRole='admin') {
  const [salt, expected] = (process.env[role==='admin'?'ADMIN_PASSWORD_HASH':'VIEWER_PASSWORD_HASH'] || '').split(':');
  if (!salt || !expected || password.length > 256) return false;
  const a = scryptSync(password, salt, 64), b = Buffer.from(expected, 'hex');
  return a.length === b.length && timingSafeEqual(a,b);
}
export function credentialRole(username:string,password:string):SessionRole|null {
  const adminPassword=passwordMatches(password,'admin'),viewerPassword=passwordMatches(password,'viewer');
  if(usernameMatches(username,'admin')&&adminPassword)return 'admin';
  if(usernameMatches(username,'viewer')&&viewerPassword)return 'viewer';
  return null;
}
function sign(payload:string) { if(!process.env.SESSION_SECRET) throw Error('Authentication is not configured.'); return createHmac('sha256',process.env.SESSION_SECRET).update(payload).digest('base64url'); }
export function issueSession(role:SessionRole='admin') { const payload=Buffer.from(JSON.stringify({role,expires:Date.now()+8*60*60*1000,nonce:randomBytes(16).toString('hex')})).toString('base64url'); return payload+'.'+sign(payload); }
export function sessionRole(token:string):SessionRole|null {
  try {
    const [payload,signature,...rest]=token.split('.');if(!payload||!signature||rest.length)return null;
    const a=Buffer.from(signature),b=Buffer.from(sign(payload));if(a.length!==b.length||!timingSafeEqual(a,b))return null;
    const data=JSON.parse(Buffer.from(payload,'base64url').toString());
    if(!Number.isFinite(data.expires)||data.expires<=Date.now())return null;
    // Older signed sessions belonged only to the original administrator.
    if(data.role===undefined)return 'admin';
    return data.role==='admin'||data.role==='viewer'?data.role:null;
  }catch{return null;}
}
export function validSession(token:string){return sessionRole(token)!==null;}
export async function currentRole(){return sessionRole((await cookies()).get(COOKIE)?.value||'');}
export async function authenticated(){return (await currentRole())!==null;}
export function sameOrigin(req:Request){
  try { const origin=new URL(req.headers.get('origin')||'');return origin.host===req.headers.get('host') && (process.env.NODE_ENV!=='production'||origin.protocol==='https:'); }catch{return false;}
}
