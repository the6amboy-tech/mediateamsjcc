import { NextResponse } from 'next/server';
import { currentRole } from '@/lib/auth';
import { googleRequest } from '@/lib/google';
import sharp from 'sharp';
export const maxDuration=60;
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store, max-age=0'};
export async function GET(req:Request){
  const role=await currentRole();if(!role)return NextResponse.json({error:'Please sign in.'},{status:401,headers});
  try{const params=new URL(req.url).searchParams,photo=params.get('photo');
    if(photo){
      if(photo.length>500)return NextResponse.json({error:'Invalid picture.'},{status:400,headers});
      const original=params.get('original')==='1';
      if(original&&role!=='admin')return NextResponse.json({error:'Admin access required.'},{status:403,headers});
      const result=await googleRequest('photo',photo),source=Buffer.from(result.data,'base64');
      const image=sharp(source,{limitInputPixels:40000000});
      if(original){
        const metadata=await image.metadata();
        const mime=metadata.format==='jpeg'?'image/jpeg':metadata.format==='png'?'image/png':metadata.format==='webp'?'image/webp':metadata.format==='heif'?(metadata.compression==='av1'?'image/avif':'image/heif'):metadata.format==='tiff'?'image/tiff':metadata.format==='gif'?'image/gif':null;
        if(!mime){const printable=await image.rotate().jpeg({quality:95}).toBuffer();return new Response(new Uint8Array(printable),{headers:{...headers,'Content-Type':'image/jpeg','Content-Disposition':'attachment','X-Content-Type-Options':'nosniff'}});}
        return new Response(new Uint8Array(source),{headers:{...headers,'Content-Type':mime,'Content-Disposition':'attachment','X-Content-Type-Options':'nosniff'}});
      }
      const data=await image.rotate().resize({width:1400,height:1400,fit:'inside',withoutEnlargement:true}).jpeg({quality:85}).toBuffer();return new Response(new Uint8Array(data),{headers:{...headers,'Content-Type':'image/jpeg','Content-Disposition':'inline'}});
    }
    return NextResponse.json({...await googleRequest('list'),role},{headers});
  }catch(error){console.error('Dashboard request failed',error instanceof Error?error.message:'Unknown error');return NextResponse.json({error:'Could not load your Google Form responses. Please try again shortly.'},{status:503,headers});}
}
