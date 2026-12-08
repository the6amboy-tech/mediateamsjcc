import Link from 'next/link';
import { Camera,FileText,Image,LockKeyhole,Aperture,Plus } from 'lucide-react';
import { getSiteContent } from '@/lib/site';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function generateMetadata(){const c=await getSiteContent();return{title:`${c.brandName} Media Team | Photo desk`,description:c.subheadline};}
export default async function Home(){
 const c=await getSiteContent(),form=process.env.GOOGLE_FORM_URL;
 return <div className={`photo-desk theme-${c.theme}`}>
  <header className="desk-header"><Link className="desk-brand" href="/" aria-label={`${c.brandName} Media Team home`}><Aperture size={34} strokeWidth={1.4}/><span>{c.brandName}<small>MEDIA TEAM</small></span></Link><div className="header-caption">Stories live here.<br/>So do your pictures.</div><Link className="team-entry" href="/dashboard"><LockKeyhole size={15}/><span>Admin sign in</span></Link></header>
  {c.announcement&&<div className="announcement">{c.announcement}</div>}
  <main><section className="desk-hero"><div className="hero-copy"><span className="desk-kicker">{c.eyebrow}</span><h1>{c.headline.split('\n').map((line,i)=><span key={i}>{line}</span>)}</h1><p>{c.subheadline}</p><div className="upload-guidance">{c.uploadInstructions}</div>{form&&<a className="desk-cta" href={form}><Camera size={19}/>{c.buttonLabel}</a>}<div className="hero-fineprint">A Google Form · About 2 minutes</div></div>
   <div className="print-scene" aria-label="Illustrated photo print with a camera aperture"><div className="scene-grid"/><span className="scene-caption">THE GOOD DAYS, ON RECORD.</span><div className="back-print"><div className="back-print-art"><span/><span/><span/></div><p>Keep this feeling.</p></div><div className="main-print"><div className="print-art"><span className="frame-corner tl"/><span className="frame-corner tr"/><span className="frame-corner bl"/><span className="frame-corner br"/><span className="art-label">{c.brandName} / IN FOCUS</span><div className="art-aperture"><Aperture size={138} strokeWidth={.8}/></div><span className="art-bottom">COLLEGE DAYS. GOOD COMPANY.</span></div><div className="print-caption"><span>Yours to remember.</span><Plus size={20} strokeWidth={1}/></div></div><span className="scene-stamp">A LITTLE PIECE<br/>OF YOUR STORY</span></div>
  </section>
  <section className="desk-request" id="request"><div className="request-intro"><span className="desk-kicker">THE PHOTO REQUEST</span><h2>{c.requestTitle}</h2><p>{c.requestDescription}</p><div className="class-slip"><span>YOUR CLASS, IN ONE LINE</span><strong>{c.classExample}</strong><p>{c.classHint}</p></div></div><div className="request-steps"><div className="desk-step"><FileText size={25} strokeWidth={1.2}/><div><h3>{c.detailsTitle}</h3><p>{c.detailsBody}</p></div></div><div className="desk-step"><Image size={25} strokeWidth={1.2}/><div><h3>{c.photoTitle}</h3><p>{c.photoBody}</p></div></div><div className="upload-guidance">{c.uploadInstructions}</div><div className="desk-action">{form?<a className="desk-cta" href={form}>{c.buttonLabel}</a>:<p>The form is being connected.</p>}<small>One image, up to 10 MB.<br/>Google sign-in is required for uploads.</small></div></div></section>
  </main><footer className="desk-footer"><span><Aperture size={18}/>{c.brandName} MEDIA TEAM</span><p>{c.footerLine}</p><Link href="/dashboard">Team workspace</Link></footer>
 </div>;
}
