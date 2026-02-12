'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Image from 'next/image';
import { PageHeader } from './header';
import { AnimatedTitle } from './animated-title';
import { RankingsSection } from './rankings-section';
import { ScheduleSection } from './schedule-section';
import { PageFooter } from './footer';
import { Skeleton } from '@/components/ui/skeleton';
import placeholderData from '@/lib/placeholder-images.json';

const backgroundImage = placeholderData.placeholderImages.find(p => p.id === 'background-image');

function DashboardSkeleton() {
    return (
        <div className="flex flex-col items-center p-4 md:p-8 space-y-8">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-96 w-full rounded-xl" />
            <Skeleton className="h-96 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
        </div>
    )
}


export function MainView() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
        <div className="min-h-screen bg-background">
             {backgroundImage && (
                <Image
                src={backgroundImage.imageUrl}
                alt={backgroundImage.description}
                data-ai-hint={backgroundImage.imageHint}
                fill
                priority
                className="fixed inset-0 w-full h-full object-cover z-0 filter blur-sm scale-110"
                />
            )}
            <div className="fixed inset-0 bg-background/90 z-10" />
            <div className="relative z-20">
                <DashboardSkeleton />
            </div>
        </div>
    )
  }

  return (
    <div className="min-h-screen w-full">
      {backgroundImage && (
        <Image
          src={backgroundImage.imageUrl}
          alt={backgroundImage.description}
          data-ai-hint={backgroundImage.imageHint}
          fill
          priority
          className="fixed inset-0 w-full h-full object-cover z-0 filter blur-sm scale-110"
        />
      )}
      <div className="fixed inset-0 bg-background/90 z-10" />

      <main className="relative z-20 container mx-auto px-4 py-4 md:px-6 md:py-6 space-y-8">
        <PageHeader />
        <AnimatedTitle />
        <RankingsSection />
        <ScheduleSection />
        <PageFooter />
      </main>
    </div>
  );
}
