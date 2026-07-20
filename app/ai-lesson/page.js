import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getSubjects } from '@/lib/store';
import AppShell from '@/components/AppShell';
import AiLessonClient from './AiLessonClient';

export default async function AiLessonPage() {
  const user = await getSession();
  if (!user) redirect('/login');

  const subjects = await getSubjects();

  return (
    <AppShell active="ai-lesson" user={user} title="AI 备课助手">
      <AiLessonClient subjects={subjects} />
    </AppShell>
  );
}
