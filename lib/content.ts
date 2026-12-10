export const defaultContent = {
  brandName:'SJCC', eyebrow:'SJCC MEDIA TEAM / DHWANI 2026',
  headline:'The multiverse.\nIn focus.',
  subheadline:'The Multiverse of Mysteries, through our lens. Discover the stories, the creativity and the people behind Dhwani.',
  buttonLabel:'Submit your photograph', requestTitle:'Many worlds. One Dhwani.',
  requestDescription:'Dhwani 2026 brings The Multiverse of Mysteries to St. Joseph’s College of Commerce on 17 and 18 December. Explore the fest through our media team’s photography, films and featured stories.',
  detailsTitle:'Student photographs.', detailsBody:'Share your photographs with the SJCC Media Team through the student submission form.',
  photoTitle:'Faculty photographs.',photoBody:'A dedicated submission form for faculty photographs, captions and memories.',
  classExample:'2 BBA B',classHint:'Year, course and section. All in one field.',
  footerLine:'Dhwani 2026 · The Multiverse of Mysteries.',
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
