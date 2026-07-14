import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getSubjects } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import ResourceCenter from '@/components/ResourceCenter';

export default async function ResourceCenterPage() {
  const user = await getSession();
  if (!user) redirect('/login');
  const subjects = await getSubjects();
  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      <Sidebar active="resource" />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar user={user} title="资源中心" />
        <ResourceCenter subjects={subjects.map((s) => ({ id: s.id, name: s.name }))} />
      </div>
    </div>
  );
}
