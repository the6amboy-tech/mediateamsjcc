import { currentRole } from '@/lib/auth';
import Dashboard from './view';
export const dynamic='force-dynamic';
export const metadata={title:'Team dashboard | SJCC Media Team',robots:{index:false,follow:false}};
export default async function Page(){const role=await currentRole();return <Dashboard signedIn={role!==null} initialRole={role}/>}
