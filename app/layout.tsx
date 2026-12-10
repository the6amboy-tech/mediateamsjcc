import type { Metadata } from 'next';
import './globals.css';
import './desk.css';
import './workspace.css';
import './student.css';
import './dhwani.css';
export const metadata:Metadata={title:'SJCC Media Team | Workspace',description:'The workspace for the SJCC Media Team.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
