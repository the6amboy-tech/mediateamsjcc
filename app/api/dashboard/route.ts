import { NextResponse } from 'next/server';
import { currentRole } from '@/lib/auth';
import { googleRequest } from '@/lib/google';
import sharp from 'sharp';
export const maxDuration=60;
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store, max-age=0'};
export async function GET(req:Request){
  const role=await currentRole();if(!role)return NextResponse.json({error:'Please sign in.'},{status:401,headers});
  try{const photo=new URL(req.url).searchParams.get('photo');
    if(photo){if(photo.length>500)return NextResponse.json({error:'Invalid picture.'},{status:400,headers});const result=await googleRequest('photo',photo);const data=await sharp(Buffer.from(result.data,'base64'),{limitInputPixels:40000000}).rotate().resize({width:1400,height:1400,fit:'inside',withoutEnlargement:true}).jpeg({quality:85}).toBuffer();return new Response(new Uint8Array(data),{headers:{...headers,'Content-Type':'image/jpeg','Content-Disposition':'inline'}});}
    return NextResponse.json({...await googleRequest('list'),role},{headers});
  }catch(error){console.error('Dashboard request failed',error instanceof Error?error.message:'Unknown error');return NextResponse.json({error:'Could not load your Google Form responses. Please try again shortly.'},{status:503,headers});}
}
