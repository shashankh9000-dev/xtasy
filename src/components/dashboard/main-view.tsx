'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import Image from 'next/image';
import { PageHeader } from './header';
import { AnimatedTitle } from './animated-title';
import { RankingsSection } from './rankings-section';
import { ScheduleSection } from './schedule-section';
import { PageFooter } from './footer';
import { Skeleton } from '@/components/ui/skeleton';
import placeholderData from '@/lib/placeholder-images.json';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AppConfiguration } from '@/lib/types';

const defaultBackgroundImage = placeholderData.placeholderImages.find(p => p.id === 'background-image');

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
  const firestore = useFirestore();

  const configRef = useMemoFirebase(() => doc(firestore, 'app_configurations', 'config'), [firestore]);
  const { data: appConfig, isLoading: isConfigLoading } = useDoc<AppConfiguration>(configRef);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  const backgroundImage = useMemo(() => appConfig?.backgroundImageUrl || defaultBackgroundImage?.imageUrl, [appConfig]);

  if (isLoading || isConfigLoading || !user) {
    return (
        <div className="min-h-screen bg-background">
             {backgroundImage && (
                <Image
                src={backgroundImage}
                alt={"Background"}
                fill
                priority
                className="fixed inset-0 w-full h-full object-cover z-0 filter blur-lg scale-110"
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
          src={backgroundImage}
          alt={"Background"}
          data-ai-hint="concert lights"
          fill
          priority
          className="fixed inset-0 w-full h-full object-cover z-0 filter blur-lg scale-110"
        />
      )}
      <div className="fixed inset-0 bg-background/90 z-10" />

      <main className="relative z-20 container mx-auto px-4 py-4 md:px-6 md:py-6 space-y-8">
        <PageHeader appConfig={appConfig} configRef={configRef} />
        <AnimatedTitle appConfig={appConfig} configRef={configRef} />
        <RankingsSection appConfig={appConfig} configRef={configRef} />
        <ScheduleSection />
        <PageFooter appConfig={appConfig} configRef={configRef} />
      </main>
    </div>
  );
}
