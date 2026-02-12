'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Instagram, Save, WandSparkles } from 'lucide-react';
import { generateAboutUsContentAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export function PageFooter() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [aboutUs, setAboutUs] = useState(
    'xtasy2026 is more than just a fest; it is a celebration of the vibrant spirit of our student community. A place where technology meets tradition, and creativity knows no bounds.'
  );
  const [instagram, setInstagram] = useState('@xtasy2026');
  const [contact, setContact] = useState('contact@xtasy2026.com');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateAboutUs = async () => {
    setIsGenerating(true);
    const result = await generateAboutUsContentAction({
      festName: 'xtasy2026',
      purpose: 'A vibrant college fest celebrating technology, culture, and sports.',
    });
    if (result.success && result.content) {
      setAboutUs(result.content);
      toast({ title: 'Success', description: "'About Us' content generated!" });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsGenerating(false);
  };

  return (
    <footer className="w-full mt-8">
      <Card className="shadow-lg bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-headline text-2xl">Get In Touch</CardTitle>
          {isAdmin && (
            <Button variant={isEditing ? 'default': 'outline'} size="sm" onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? <Save className="mr-2"/> : <Edit className="mr-2"/> }
              {isEditing ? 'Save' : 'Edit Footer'}
            </Button>
          )}
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <h3 className="font-headline text-lg font-semibold mb-2 flex items-center">
              About Us
              {isAdmin && isEditing && (
                <Button variant="outline" size="sm" onClick={handleGenerateAboutUs} disabled={isGenerating} className="ml-4">
                  <WandSparkles className="mr-2 h-4 w-4" />
                  {isGenerating ? 'Generating...' : 'Generate with AI'}
                </Button>
              )}
            </h3>
            {isEditing ? (
              <Textarea
                value={aboutUs}
                onChange={(e) => setAboutUs(e.target.value)}
                className="h-32 bg-transparent"
              />
            ) : (
              <p className="text-muted-foreground">{aboutUs}</p>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="font-headline text-lg font-semibold mb-2">Follow Us</h3>
              {isEditing ? (
                <Input value={instagram} onChange={(e) => setInstagram(e.target.value)} className="bg-transparent" />
              ) : (
                <a href="#" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Instagram />
                  <span>{instagram}</span>
                </a>
              )}
            </div>
            <div>
              <h3 className="font-headline text-lg font-semibold mb-2">Contact Us</h3>
              {isEditing ? (
                <Input value={contact} onChange={(e) => setContact(e.target.value)} className="bg-transparent" />
              ) : (
                <p className="text-muted-foreground">{contact}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </footer>
  );
}
