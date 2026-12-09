import 'server-only';
import { createHmac } from 'node:crypto';
export type ReviewStatus='Pending'|'Approved'|'Rejected';
export type Submission = {id:string;submittedAt:string;name:string;registration:string;className:string;contact:string;willing:string;signature:string;hasPhoto:boolean;archived:boolean;version:string;status:ReviewStatus;audience?:'Students'|'Teachers';caption?:string};
export async function googleRequest(action:'list'|'photo'|'site'|'adminSettings'|'saveSite'|'saveForm'|'updateRecord'|'archiveRecord'|'reviewRecord',id='',input?:unknown) {
  const url=process.env.GOOGLE_SCRIPT_URL,secret=process.env.GOOGLE_SCRIPT_SECRET;
  if(!url||!secret)throw Error('The Google connection is not configured yet.');
  const payload=input===undefined?undefined:JSON.stringify(input);
  const timestamp=Date.now(),signature=createHmac('sha256',secret).update(`${timestamp}:${action}:${id}${payload===undefined?'':':'+payload}`).digest('hex');
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({action,id,timestamp,signature,payload}),cache:'no-store',redirect:'follow',signal:AbortSignal.timeout(55000)});
  if(!response.ok)throw Error('Google could not be reached. Please try again.');
  const data=await response.json();if(!data.ok)throw Error(data.error==='This submission changed. Refresh and try again.'?data.error:'Google could not complete the request. Please try again.');return data;
}
