import { LoginForm } from '@/components/login-form';
import placeholderData from '@/lib/placeholder-images.json';
import Image from 'next/image';

const backgroundImage = placeholderData.placeholderImages.find(p => p.id === 'background-image');

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
       {backgroundImage && (
        <Image
          src={backgroundImage.imageUrl}
          alt={backgroundImage.description}
          data-ai-hint={backgroundImage.imageHint}
          fill
          className="absolute inset-0 z-0 object-cover opacity-30 blur-sm"
        />
      )}
      <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-sm"></div>
      <div className="z-20 w-full max-w-md">
        <div className="text-center mb-8">
            <h1 className="font-headline text-5xl md:text-7xl font-bold animated-gradient-text">
                xtasy2026
            </h1>
            <p className="text-muted-foreground mt-2">Please sign in to continue</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
