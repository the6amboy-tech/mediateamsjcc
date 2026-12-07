import type { Metadata } from 'next';
import './globals.css';
import './desk.css';
export const metadata:Metadata={title:'SJCC Media Team | Photo requests',description:'Submit your photo request to the SJCC media team.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
