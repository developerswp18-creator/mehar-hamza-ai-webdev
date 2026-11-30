import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Studio',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-obsidian text-zinc-200">{children}</div>;
}
