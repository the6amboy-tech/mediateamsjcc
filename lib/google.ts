import 'server-only';
import { createHmac } from 'node:crypto';
export type Submission = {id:string;submittedAt:string;name:string;registration:string;className:string;contact:string;willing:string;signature:string;hasPhoto:boolean};
export async function googleRequest(action:'list'|'photo',id='') {
  const url=process.env.GOOGLE_SCRIPT_URL,secret=process.env.GOOGLE_SCRIPT_SECRET;
  if(!url||!secret)throw Error('The Google connection is not configured yet.');
  const timestamp=Date.now(),signature=createHmac('sha256',secret).update(`${timestamp}:${action}:${id}`).digest('hex');
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id,timestamp,signature}),cache:'no-store',redirect:'follow',signal:AbortSignal.timeout(55000)});
  if(!response.ok)throw Error('Google could not be reached. Please try again.');
  const data=await response.json();if(!data.ok)throw Error('Google could not complete the request. Please try again.');return data;
}
