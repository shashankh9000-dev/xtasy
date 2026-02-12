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
  
  const collegeLogoPlaceholder = placeholderData.placeholderImages.find(p => p.id === 'college-logo');
  const [collegeName, setCollegeName] = useState('Awesome University');
  const [collegeLogoUrl, setCollegeLogoUrl] = useState(collegeLogoPlaceholder?.imageUrl || '');

  return (
    <header className="w-full bg-card/80 backdrop-blur-sm shadow-md rounded-lg p-4 flex items-center justify-between sticky top-4 z-30">
      <div className="flex items-center gap-4 flex-1">
        <Image
          src={collegeLogoUrl}
          alt="College Logo"
          data-ai-hint={collegeLogoPlaceholder?.imageHint}
          width={40}
          height={40}
          className="rounded-full object-cover"
        />
        {isEditing ? (
          <div className="flex-1 space-y-2">
              <Input
                placeholder="College Name"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="text-lg font-bold"
              />
              <Input
                placeholder="Logo URL"
                value={collegeLogoUrl}
                onChange={(e) => setCollegeLogoUrl(e.target.value)}
                className="text-sm"
              />
          </div>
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
