import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AppShell from '@/components/AppShell';
import GradingClient from './GradingClient';

export default async function GradingPage() {
  const user = await getSession();
  if (!user) redirect('/login');
  return (
    <AppShell active="grading" user={user} title="智能批改">
      <GradingClient user={user} />
    </AppShell>
  );
}
