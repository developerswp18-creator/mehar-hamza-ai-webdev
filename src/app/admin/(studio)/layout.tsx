import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';

// Server-side check in addition to middleware.
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect('/admin/login');
  return <>{children}</>;
}
