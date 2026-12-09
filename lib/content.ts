export const defaultContent = {
  brandName:'SJCC', eyebrow:'MOMENTS OF TOGETHERNESS',
  headline:'Walk down\nmemory lane.',
  subheadline:'The friends, the celebrations, the little moments. Share a photograph that feels like your time at SJCC.',
  buttonLabel:'Share your memory', requestTitle:'Your camera roll. Our shared story.',
  requestDescription:'Walk Down Memory Lane brings our favourite college memories together. This Christmas, selected photographs will fill the hallways with the people and moments that make SJCC special.',
  detailsTitle:'The days that made us.', detailsBody:'Friends, class pictures, celebrations. Share a moment from your life at SJCC.',
  photoTitle:'A little piece of your world.',photoBody:'For our faculty: a photograph with family, friends or the people who make life special.',
  classExample:'2 BBA B',classHint:'Year, course and section. All in one field.',
  footerLine:'Made of moments. Made by us.',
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
