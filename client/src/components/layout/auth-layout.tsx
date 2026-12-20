import type { ReactElement, ReactNode } from 'react';

import { RecallLogo } from '@/components/common/recall-logo';

import { NightSky } from './night-sky';

interface AuthLayoutProps {
  brandHeading: string;
  brandCaption: string;
  title: string;
  description: string;
  children: ReactNode;
}

const REVIEW_DOTS = [
  { label: '1d', position: 'left-[60%] top-[24%]' },
  { label: '3d', position: 'left-[78%] top-[40%]' },
  { label: '7d', position: 'left-[28%] top-[32%]' },
  { label: '15d', position: 'left-[70%] top-[62%]' },
  { label: '30d', position: 'left-[42%] top-[70%]' },
] as const;

export function AuthLayout({
  brandHeading,
  brandCaption,
  title,
  description,
  children,
}: AuthLayoutProps): ReactElement {
  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden p-4">
      <NightSky />
      <div className="grid w-full max-w-4xl animate-in overflow-hidden rounded-2xl border bg-card/80 shadow-2xl backdrop-blur-xl duration-700 fade-in-0 slide-in-from-bottom-4 motion-reduce:animate-none md:grid-cols-2">
        <BrandPanel heading={brandHeading} caption={brandCaption} />
        <section className="flex flex-col justify-center p-8 md:p-10">
          <div className="mb-6 md:hidden">
            <RecallLogo />
          </div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">{description}</p>
          {children}
        </section>
      </div>
    </main>
  );
}

function BrandPanel({ heading, caption }: { heading: string; caption: string }): ReactElement {
  return (
    <aside className="relative hidden min-h-120 flex-col justify-between overflow-hidden border-r p-8 md:flex">
      <RecallLogo />
      <ReviewOrbit />
      <div className="relative">
        <p className="font-heading text-3xl font-semibold">{heading}</p>
        <p className="mt-2 text-sm text-muted-foreground">{caption}</p>
      </div>
    </aside>
  );
}

function ReviewOrbit(): ReactElement {
  return (
    <div
      className="absolute inset-0 bg-[radial-gradient(circle_at_45%_48%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_55%)]"
      aria-hidden="true"
    >
      <span className="absolute top-[48%] left-[45%] size-2 rounded-full bg-primary shadow-[0_0_16px_var(--primary)]" />
      {REVIEW_DOTS.map((dot) => (
        <span
          key={dot.label}
          className={`absolute flex items-center gap-1 text-[10px] text-muted-foreground ${dot.position}`}
        >
          <span className="size-1 rounded-full bg-primary/70" />
          {dot.label}
        </span>
      ))}
    </div>
  );
}
