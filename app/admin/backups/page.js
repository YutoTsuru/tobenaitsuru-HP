import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from '../../../lib/session';
import BackupsClient from './BackupsClient';

export default async function BackupsPage() {
    if (SECRETS_MISSING) {
        redirect('/admin/login?configError=true');
    }

    const cookieStore = await cookies();
    const session = await getIronSession(cookieStore, SESSION_OPTIONS);

    if (!session.isLoggedIn) {
        redirect('/admin/login');
    }

    return <BackupsClient />;
}
