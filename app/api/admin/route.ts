import { NextResponse } from 'next/server';
import { revalidatePath,revalidateTag } from 'next/cache';
import { currentRole,sameOrigin } from '@/lib/auth';
import { googleRequest } from '@/lib/google';
import { validateContent } from '@/lib/content';
export const maxDuration=60;
const headers={'Cache-Control':'private, no-store'};
export async function GET(){const role=await currentRole();if(!role)return NextResponse.json({error:'Please sign in.'},{status:401,headers});if(role!=='admin')return NextResponse.json({error:'This account has view-only access.'},{status:403,headers});try{return NextResponse.json(await googleRequest('adminSettings'),{headers});}catch{return NextResponse.json({error:'Could not load settings. Please try again.'},{status:503,headers});}}
export async function POST(req:Request){
  const role=await currentRole();if(!role)return NextResponse.json({error:'Please sign in.'},{status:401,headers});if(role!=='admin')return NextResponse.json({error:'This account has view-only access.'},{status:403,headers});
  if(!sameOrigin(req))return NextResponse.json({error:'Request not allowed.'},{status:403,headers});
  try{
    if(Number(req.headers.get('content-length')||0)>24000)throw Error('This request is too large.');
    const body=await req.json();let result;
    if(body.action==='saveSite'){const content=validateContent(body.content);result=await googleRequest('saveSite','',content);revalidateTag('site-content',{expire:0});revalidatePath('/');}
    else if(body.action==='saveForm'){
      const f=body.form;if(!f||typeof f.accepting!=='boolean'||!['title','description','confirmation'].every(k=>typeof f[k]==='string'&&f[k].trim().length>0&&f[k].length<1500))throw Error('Check the form title, description and confirmation message.');result=await googleRequest('saveForm','',f);
    }else if(body.action==='updateRecord'){
      const r=body.record;if(!r||!['id','version','name','contact','signature'].every(k=>typeof r[k]==='string'&&r[k].trim().length>0&&r[k].length<=500)||!['Yes','No'].includes(r.willing)||(r.caption!==undefined&&(typeof r.caption!=='string'||r.caption.length>2000)))throw Error('Complete all required details and keep the caption under 2,000 characters.');result=await googleRequest('updateRecord',r.id,r);
    }else if(body.action==='reviewRecord'){
      if(typeof body.id!=='string'||!body.id||body.id.length>500||typeof body.version!=='string'||!['Pending','Approved','Rejected'].includes(body.status))throw Error('Choose a valid review status.');result=await googleRequest('reviewRecord',body.id,{version:body.version,status:body.status});
    }else if(body.action==='archiveRecord'){
      if(typeof body.id!=='string'||body.id.length>500||typeof body.version!=='string'||typeof body.archived!=='boolean')throw Error('Choose a valid submission.');result=await googleRequest('archiveRecord',body.id,{version:body.version,archived:body.archived});
    }else throw Error('Choose a valid action.');
    return NextResponse.json(result,{headers});
  }catch(error){return NextResponse.json({error:error instanceof Error?error.message:'Could not save your changes.'},{status:400,headers});}
}
