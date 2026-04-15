import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import StudentDashboard from './_components/student-dashboard';
import ManagerDashboard from './_components/manager-dashboard';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/login');
  }

  const userType = (session.user as any).userType;

  if (userType === 'STUDENT') {
    return <StudentDashboard user={session.user} />;
  }

  if (userType === 'MANAGER') {
    return <ManagerDashboard user={session.user} />;
  }

  return null;
}
