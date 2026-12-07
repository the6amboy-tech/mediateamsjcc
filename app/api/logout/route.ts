import { NextResponse } from 'next/server';
import { COOKIE,sameOrigin } from '@/lib/auth';
export async function POST(req:Request){if(!sameOrigin(req))return NextResponse.json({error:'Not allowed'},{status:403});const r=NextResponse.json({ok:true});r.cookies.set(COOKIE,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:0});return r;}
