import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getSession } from '@/lib/auth';
import { getSubjects } from '@/lib/store';
import AppShell from '@/components/AppShell';
import ResourceCenter from '@/components/ResourceCenter';
import RouteLoading from '@/components/ui/RouteLoading';

export default async function ResourceCenterPage() {
  const user = await getSession();
  if (!user) redirect('/login');

  return (
    <AppShell active="resource" user={user} title="资源中心">
      <Suspense fallback={<RouteLoading variant="grid" />}>
        <ResourceBoard />
      </Suspense>
    </AppShell>
  );
}

async function ResourceBoard() {
  const subjects = await getSubjects();
  return (
    <ResourceCenter subjects={subjects.map((s) => ({ id: s.id, name: s.name }))} />
  );
}
