import 'server-only';
import { unstable_cache } from 'next/cache';
import { googleRequest } from './google';
import { defaultContent, type SiteContent } from './content';
const dhwaniPattern=/dhwani|multiverse/i;
function cleanSiteContent(content:Partial<SiteContent>={}):SiteContent{
 const merged={...defaultContent,...content};
 for(const key of Object.keys(defaultContent) as (keyof SiteContent)[]){
  const value=merged[key];
  if(typeof value==='string'&&dhwaniPattern.test(value)){
   (merged as Record<keyof SiteContent,string>)[key]=defaultContent[key];
  }
 }
 if(!['forest','blue','clay'].includes(merged.theme))merged.theme='forest';
 return merged;
}
const cached=unstable_cache(async()=>{const result=await googleRequest('site');return cleanSiteContent(result.content);},['sjcc-site-content-v7'],{revalidate:300,tags:['site-content']});
export async function getSiteContent(){try{return cleanSiteContent(await cached());}catch{return defaultContent;}}
