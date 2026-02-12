'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Save } from 'lucide-react';
import Image from 'next/image';
import placeholderData from '@/lib/placeholder-images.json';
import { Card } from '@/components/ui/card';

export function AnimatedTitle() {
  const { isAdmin } = useAuth();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingLogo, setIsEditingLogo] = useState(false);
  const [festName, setFestName] = useState('xtasy2026');
  
  const festLogoPlaceholder = placeholderData.placeholderImages.find(p => p.id === 'fest-logo');
  const [festLogoUrl, setFestLogoUrl] = useState(festLogoPlaceholder?.imageUrl || '');

  return (
    <Card className="relative w-full flex flex-col items-center justify-center py-16 md:py-24 overflow-hidden shadow-xl bg-card/80 backdrop-blur-sm">
      <div className="relative group flex items-center gap-4">
        {isEditingLogo ? (
           <div className="flex items-center gap-2">
            <Input
              type="text"
              value={festLogoUrl}
              onChange={(e) => setFestLogoUrl(e.target.value)}
              className="w-80"
              placeholder="Fest Logo URL"
            />
            <Button size="icon" onClick={() => setIsEditingLogo(false)}>
              <Save />
            </Button>
          </div>
        ) : (
          <div className="relative">
            <Image
              src={festLogoUrl}
              alt={festLogoPlaceholder?.description || 'Fest Logo'}
              data-ai-hint={festLogoPlaceholder?.imageHint}
              width={150}
              height={150}
              className="rounded-full object-cover border-4 border-background shadow-lg transition-transform duration-300 group-hover:scale-105"
            />
            {isAdmin && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/20" onClick={() => setIsEditingLogo(true)}>
                  <Edit2 size={24} />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="relative group text-center mt-6">
        {isEditingTitle ? (
          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={festName}
              onChange={(e) => setFestName(e.target.value)}
              className="font-headline text-6xl md:text-8xl font-bold bg-transparent text-center w-auto"
            />
            <Button size="icon" onClick={() => setIsEditingTitle(false)}>
              <Save />
            </Button>
          </div>
        ) : (
          <h1 className="font-headline text-6xl md:text-8xl font-bold animated-gradient-text tracking-tighter">
            {festName}
          </h1>
        )}
        {isAdmin && !isEditingTitle && (
          <Button
            size="icon"
            variant="ghost"
            className="absolute -top-2 -right-12 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => setIsEditingTitle(true)}
          >
            <Edit2 />
          </Button>
        )}
      </div>
      <p className="mt-4 text-muted-foreground text-lg">Welcome to the future of college fests.</p>
    </Card>
  );
}
