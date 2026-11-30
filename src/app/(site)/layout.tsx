import { SmoothScroll } from '@/components/providers/SmoothScroll';
import { Cursor } from '@/components/ui/Cursor';
import { Noise } from '@/components/ui/Noise';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <Noise />
      <Cursor />
      {children}
    </SmoothScroll>
  );
}
