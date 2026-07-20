import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getGradings } from '@/lib/store';
import AppShell from '@/components/AppShell';
import ClassAnalyticsClient from './ClassAnalyticsClient';

export default async function ClassAnalyticsPage() {
  const user = await getSession();
  if (!user) redirect('/login');

  const gradings = await getGradings(user.id);
  const records = gradings.map((g) => ({
    id: g.id,
    title: g.title,
    subject: g.subject,
    grade: g.grade,
    studentName: g.studentName,
    score: g.score,
    maxScore: g.maxScore,
  }));

  return (
    <AppShell active="class" user={user} title="班级学情">
      <ClassAnalyticsClient records={records} />
    </AppShell>
  );
}
