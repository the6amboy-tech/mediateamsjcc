export const defaultContent = {
  brandName:'SJCC', eyebrow:'THE MEDIA TEAM / PHOTO DESK',
  headline:'Some moments\ndeserve a print.',
  subheadline:'The faces, the friendships, the days you’ll talk about for years. Make your favourite college picture yours.',
  buttonLabel:'Request your picture', requestTitle:'One picture. A lasting memory.',
  requestDescription:'Share your details, add your picture, and tell us if you’d like to buy it. We’ll take it from there.',
  detailsTitle:'A little about you', detailsBody:'Your name, registration number, class and contact number.',
  photoTitle:'The moment you chose',photoBody:'One picture, your Yes or No, and your name as a signature.',
  classExample:'2 BBA B',classHint:'Year, course and section. All in one field.',
  footerLine:'For the moments that make college, college.',
  announcement:'',theme:'forest',
  uploadInstructions:'Max one photo per person. Only group photos should be uploaded.'
};
export type SiteContent=typeof defaultContent;
export type FormSettings={title:string;description:string;confirmation:string;accepting:boolean};
export const contentLabels:Record<keyof SiteContent,string>={brandName:'Brand name',eyebrow:'Small heading',headline:'Main headline',subheadline:'Introduction',buttonLabel:'Form button text',requestTitle:'Request section title',requestDescription:'Request section description',detailsTitle:'Details heading',detailsBody:'Details description',photoTitle:'Picture heading',photoBody:'Picture description',classExample:'Class example',classHint:'Class helper text',footerLine:'Footer text',announcement:'Announcement (optional)',theme:'Colour palette',uploadInstructions:'Upload instructions'};
export function validateContent(input:unknown):SiteContent {
  if(!input||typeof input!=='object')throw Error('Enter your website content.');
  const data=input as Record<string,unknown>,result={...defaultContent};
  for(const key of Object.keys(defaultContent) as (keyof SiteContent)[]){const value=data[key];if(typeof value!=='string'||value.length>600||(!value.trim()&&key!=='announcement'))throw Error(`Check ${contentLabels[key].toLowerCase()}.`);result[key]=value.trim();}
  if(!['forest','blue','clay'].includes(result.theme))throw Error('Choose a colour palette.');
  if(new TextEncoder().encode(JSON.stringify(result)).length>8000)throw Error('Please shorten the website content.');return result;
}
