'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { Edit2, LogOut, Save } from 'lucide-react';
import placeholderData from '@/lib/placeholder-images.json';

export function PageHeader() {
  const { user, isAdmin, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [collegeName, setCollegeName] = useState('Awesome University');
  const collegeLogo = placeholderData.placeholderImages.find(p => p.id === 'college-logo');

  return (
    <header className="w-full bg-card/80 backdrop-blur-sm shadow-md rounded-lg p-4 flex items-center justify-between sticky top-4 z-30">
      <div className="flex items-center gap-4">
        {collegeLogo && (
          <Image
            src={collegeLogo.imageUrl}
            alt="College Logo"
            data-ai-hint={collegeLogo.imageHint}
            width={40}
            height={40}
            className="rounded-full"
          />
        )}
        {isEditing ? (
          <Input
            value={collegeName}
            onChange={(e) => setCollegeName(e.target.value)}
            className="text-lg font-bold"
          />
        ) : (
          <h1 className="text-lg font-bold font-headline">{collegeName}</h1>
        )}
      </div>
      <div className="flex items-center gap-2">
        {isAdmin && (
          <Button variant={isEditing ? 'default' : 'outline'} size="sm" onClick={() => setIsEditing(!isEditing)}>
             {isEditing ? <Save className="mr-2 h-4 w-4"/> : <Edit2 className="mr-2 h-4 w-4"/>}
             {isEditing ? 'Save' : 'Edit'}
          </Button>
        )}
        {user && (
          <Button variant="ghost" size="sm" onClick={logout}>
            Logout
            <LogOut className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </header>
  );
}
