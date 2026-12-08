import 'server-only';
import { unstable_cache } from 'next/cache';
import { googleRequest } from './google';
import { defaultContent, type SiteContent } from './content';
const cached=unstable_cache(async()=>{const result=await googleRequest('site');return {...defaultContent,...result.content} as SiteContent;},['sjcc-site-content-v3-caption'],{revalidate:300,tags:['site-content']});
export async function getSiteContent(){try{return {...defaultContent,...await cached()};}catch{return defaultContent;}}
