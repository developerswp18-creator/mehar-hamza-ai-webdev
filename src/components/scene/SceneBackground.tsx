'use client';

import dynamic from 'next/dynamic';
import { Component, type ReactNode } from 'react';

const NeuralScene = dynamic(() => import('./NeuralScene'), { ssr: false });

/** If WebGL context creation fails, R3F throws into React; render nothing instead. */
class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[scene] WebGL unavailable, using CSS background.', error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Full-viewport fixed WebGL layer behind all page content. */
export function SceneBackground() {
  return (
    <div id="scene-root" aria-hidden className="pointer-events-none fixed inset-0 z-0">
      {/* CSS glow stays visible while WebGL loads or if it is unavailable. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(139,92,246,0.18),transparent_60%),radial-gradient(ellipse_at_70%_80%,rgba(34,229,255,0.10),transparent_55%)]" />
      <WebGLBoundary>
        <NeuralScene />
      </WebGLBoundary>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#050505_100%)]" />
    </div>
  );
}
