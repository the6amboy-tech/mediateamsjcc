import Link from 'next/link';
import Direction from './direction';
import { getSiteContent } from '@/lib/site';
import { teacherFormUrl } from '@/lib/forms';
import MemoryArt from './memory-art';
import TeamSection from './team-section';
export const dynamic='force-dynamic';
export const maxDuration=60;
export const metadata={title:'Walk Down Memory Lane | SJCC Media Team',description:'The friends, the celebrations, the moments that made SJCC yours. Share a photograph for Walk Down Memory Lane.'};
export default async function Home(){
 const c=await getSiteContent(),form=process.env.GOOGLE_FORM_URL;
 return <div className={`memory-site palette-${c.theme}`}>
  <header className="memory-header"><Link href="/" className="memory-brand" aria-label="SJCC Media Team home"><img className="official-team-logo" src="/brand/sjcc-media-team.jpg" alt="" width={52} height={52}/><span>{c.brandName}<small>MEDIA TEAM</small></span></Link><nav aria-label="Main navigation"><a href="#the-team">The team</a><a href="#take-part">Take part <Direction diagonal/></a></nav><a className="memory-edition memory-social" href="https://www.instagram.com/mediateam.sjcc/" target="_blank" rel="noopener noreferrer">INSTAGRAM <Direction diagonal/></a></header>
  {c.announcement&&<div className="memory-announcement">{c.announcement}</div>}
  <main><section className="memory-hero" aria-labelledby="memory-heading"><div className="memory-hero-copy"><span className="memory-eyebrow"><i/>{c.eyebrow}</span><h1 id="memory-heading">{c.headline.split('\n').map((line,i)=><span key={i}>{i===1?<em>{line}</em>:line}</span>)}</h1><p>{c.subheadline}</p><div className="memory-hero-actions">{form&&<a className="memory-button" href={form}>{c.buttonLabel}<Direction diagonal/></a>}<a className="memory-text-link" href="#the-project">What’s this about? <Direction/></a></div><div className="memory-hero-foot"><span className="memory-mini-mark">/</span><span>YOUR PEOPLE. YOUR STORIES. YOUR SJCC.</span></div></div><MemoryArt/></section>
  <div className="memory-ribbon" aria-hidden="true"><div>{[0,1,2,3].map(n=><span key={n}>GOOD DAYS <b>/</b> GREAT COMPANY <b>/</b> MOMENTS OF TOGETHERNESS <b>/</b></span>)}</div></div>
  <section className="memory-story" id="the-project"><div className="memory-story-aside"><span className="memory-eyebrow">A MEDIA TEAM INITIATIVE</span><span className="memory-story-symbol" aria-hidden="true">01—<br/>∞</span><span className="memory-story-caption">SOME THINGS<br/>STAY WITH US.</span></div><div className="memory-story-copy"><h2>{c.requestTitle}</h2><p>{c.requestDescription}</p><div className="memory-story-note"><span>FROM YOUR CAMERA ROLL<br/>TO OUR COLLEGE HALLWAYS</span><Direction diagonal/></div></div></section>
  <section className="memory-participate" id="take-part"><div className="memory-section-top"><span className="memory-eyebrow">BE PART OF THE COLLECTION</span><h2>A memory only <em>you</em> can share.</h2></div><div className="memory-paths">{form&&<a className="memory-path student-path" href={form}><div className="memory-path-top"><span>01 / FOR STUDENTS</span><Direction diagonal/></div><h3>{c.detailsTitle}</h3><p>{c.detailsBody}</p><span className="memory-path-action">{c.buttonLabel}<Direction/></span></a>}<a className="memory-path faculty-path" href={teacherFormUrl}><div className="memory-path-top"><span>02 / FOR FACULTY</span><Direction diagonal/></div><h3>{c.photoTitle}</h3><p>{c.photoBody}</p><span className="memory-path-action">Share a faculty memory<Direction/></span></a></div></section>
  <TeamSection/>
  <section className="memory-end"><span>THE PEOPLE MAKE THE PLACE.</span><h2>Let’s remember<br/>the <em>good stuff.</em></h2>{form&&<a className="memory-button" href={form}>{c.buttonLabel}<Direction diagonal/></a>}</section>
  </main><footer className="memory-footer"><Link href="/" className="memory-brand"><img className="official-team-logo" src="/brand/sjcc-media-team.jpg" alt="" width={52} height={52}/><span>{c.brandName}<small>MEDIA TEAM</small></span></Link><p>{c.footerLine}</p><a className="memory-instagram" href="https://www.instagram.com/mediateam.sjcc/" target="_blank" rel="noopener noreferrer">@mediateam.sjcc <Direction diagonal/></a><Link className="memory-admin" href="/dashboard">Team sign in <Direction diagonal/></Link></footer>
 </div>;
}
