import { NextResponse } from 'next/server';
import { COOKIE,issueSession,passwordMatches,sameOrigin } from '@/lib/auth';
const attempts=new Map<string,{count:number;until:number}>();
export async function POST(req:Request){
  if(!sameOrigin(req))return NextResponse.json({error:'Request not allowed.'},{status:403});
  if(!process.env.ADMIN_PASSWORD_HASH||!process.env.SESSION_SECRET)return NextResponse.json({error:'Team access is being configured.'},{status:503});
  const ip=req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown',now=Date.now();
  for(const [key,value]of attempts)if(value.until<now)attempts.delete(key);
  const attempt=attempts.get(ip)||{count:0,until:now+15*60*1000};
  if(attempt.count>=8)return NextResponse.json({error:'Too many attempts. Please try again in 15 minutes.'},{status:429});
  let password='';try{password=String((await req.json()).password||'');}catch{return NextResponse.json({error:'Enter your password.'},{status:400});}
  if(!passwordMatches(password)){attempt.count++;attempts.set(ip,attempt);return NextResponse.json({error:'The password is incorrect.'},{status:401});}
  attempts.delete(ip);const response=NextResponse.json({ok:true});response.cookies.set(COOKIE,issueSession(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:8*60*60});return response;
}
