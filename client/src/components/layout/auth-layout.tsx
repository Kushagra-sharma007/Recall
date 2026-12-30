import type { ReactElement, ReactNode } from 'react';

import { RecallLogo } from '@/components/common/recall-logo';

import { NightSky } from './night-sky';
import { ReviewRings } from './review-rings';

interface AuthLayoutProps {
  brandHeading: string;
  brandCaption: string;
  title: string;
  description: string;
  children: ReactNode;
}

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
        <section className="flex flex-col justify-center p-8 md:bg-[#14161c] md:p-10">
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
    <aside className="relative hidden min-h-120 flex-col justify-between overflow-hidden bg-[#111319] p-8 md:flex">
      <RecallLogo />
      <ReviewRings />
      <div className="relative">
        <p className="font-heading text-3xl font-semibold">{heading}</p>
        <p className="mt-2 text-sm text-muted-foreground">{caption}</p>
      </div>
    </aside>
  );
}
