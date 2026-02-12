'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Save, Upload, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import placeholderData from '@/lib/placeholder-images.json';
import { Card } from '@/components/ui/card';
import { AppConfiguration } from '@/lib/types';
import { DocumentReference } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase';

interface AnimatedTitleProps {
    appConfig: AppConfiguration | null;
    configRef: DocumentReference;
}

export function AnimatedTitle({ appConfig, configRef }: AnimatedTitleProps) {
  const { isAdmin } = useAuth();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [eventName, setEventName] = useState('xtasy2026');
  
  const festLogoPlaceholder = placeholderData.placeholderImages.find(p => p.id === 'fest-logo');
  const [festLogoUrl, setFestLogoUrl] = useState(festLogoPlaceholder?.imageUrl || '');
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (appConfig) {
        setEventName(appConfig.eventName || 'xtasy2026');
        setFestLogoUrl(appConfig.festLogoUrl || festLogoPlaceholder?.imageUrl || '');
    }
  }, [appConfig, festLogoPlaceholder]);

  const handleSave = () => {
    setDocumentNonBlocking(configRef, { eventName, festLogoUrl }, { merge: true });
    setIsEditingTitle(false);
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFestLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const backgroundImageUrl = reader.result as string;
        setDocumentNonBlocking(configRef, { backgroundImageUrl }, { merge: true });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Card className="relative w-full flex flex-col items-center justify-center py-16 md:py-24 overflow-hidden shadow-xl bg-transparent border">
      <div className="relative group flex items-center gap-4">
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
                <div 
                    className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    onClick={() => logoInputRef.current?.click()}
                >
                    <Upload size={32} className="text-white" />
                    <input
                        type="file"
                        ref={logoInputRef}
                        onChange={handleLogoChange}
                        className="hidden"
                        accept="image/*"
                    />
                </div>
            )}
        </div>
      </div>

      <div className="relative text-center mt-6">
        <div className="flex items-center justify-center gap-4 group">
            {isEditingTitle ? (
            <div className="flex items-center gap-2">
                <Input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="font-headline text-6xl md:text-8xl font-bold bg-transparent text-center w-auto"
                />
                <Button size="icon" onClick={handleSave}>
                <Save />
                </Button>
            </div>
            ) : (
            <>
                <h1 className="font-headline text-6xl md:text-8xl font-bold animated-gradient-text tracking-tighter">
                    {eventName}
                </h1>
                {isAdmin && (
                    <Button
                    size="icon"
                    variant="ghost"
                    className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => setIsEditingTitle(true)}
                    >
                    <Edit2 />
                    </Button>
                )}
            </>
            )}
        </div>
      </div>
      <p className="mt-4 text-muted-foreground text-lg">Welcome to the future of college fests.</p>
      {isAdmin && (
        <div className="mt-6">
            <Button variant="outline" onClick={() => bgInputRef.current?.click()}>
                <ImageIcon className="mr-2" />
                Change Background
            </Button>
            <input
                type="file"
                ref={bgInputRef}
                onChange={handleBgImageChange}
                className="hidden"
                accept="image/*"
            />
        </div>
      )}
    </Card>
  );
}
