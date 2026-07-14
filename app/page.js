import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function Root() {
  const user = await getSession();
  redirect(user ? '/home' : '/login');
}
