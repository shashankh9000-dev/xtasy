'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { Edit2, LogOut, Save, Upload } from 'lucide-react';
import placeholderData from '@/lib/placeholder-images.json';
import { DocumentReference } from 'firebase/firestore';
import { AppConfiguration } from '@/lib/types';
import { setDocumentNonBlocking } from '@/firebase';

interface PageHeaderProps {
    appConfig: AppConfiguration | null;
    configRef: DocumentReference;
}

export function PageHeader({ appConfig, configRef }: PageHeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  
  const collegeLogoPlaceholder = placeholderData.placeholderImages.find(p => p.id === 'college-logo');
  const [collegeName, setCollegeName] = useState('Awesome University');
  const [collegeLogoUrl, setCollegeLogoUrl] = useState(collegeLogoPlaceholder?.imageUrl || '');
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (appConfig) {
        setCollegeName(appConfig.collegeName || 'Awesome University');
        setCollegeLogoUrl(appConfig.collegeLogoUrl || collegeLogoPlaceholder?.imageUrl || '');
    }
  }, [appConfig, collegeLogoPlaceholder]);

  const handleSave = () => {
    setDocumentNonBlocking(configRef, { collegeName, collegeLogoUrl }, { merge: true });
    setIsEditing(false);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCollegeLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <header className="w-full bg-card/70 backdrop-blur-lg shadow-md rounded-lg p-4 flex items-center justify-between sticky top-4 z-30">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative group">
            <Image
                src={collegeLogoUrl}
                alt="College Logo"
                data-ai-hint={collegeLogoPlaceholder?.imageHint}
                width={40}
                height={40}
                className="rounded-full object-cover"
            />
            {isEditing && (
                <div 
                    className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    onClick={() => logoInputRef.current?.click()}
                >
                    <Upload size={20} className="text-white" />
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

        {isEditing ? (
          <div className="flex-1">
              <Input
                placeholder="College Name"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="text-lg font-bold bg-transparent"
              />
          </div>
        ) : (
          <h1 className="text-lg font-bold font-headline">{collegeName}</h1>
        )}
      </div>
      <div className="flex items-center gap-2">
        {isAdmin && (
          <Button variant={isEditing ? 'default' : 'outline'} size="sm" onClick={() => isEditing ? handleSave() : setIsEditing(true) }>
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
