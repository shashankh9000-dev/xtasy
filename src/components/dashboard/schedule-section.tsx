'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import type { Event } from '@/lib/types';
import { PlusCircle, Trash2, WandSparkles } from 'lucide-react';
import { generateEventDescriptionAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export function ScheduleSection() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const firestore = useFirestore();

  const eventsCollectionRef = useMemoFirebase(() => collection(firestore, 'events'), [firestore]);
  const { data: events, isLoading: eventsLoading } = useCollection<Event>(eventsCollectionRef);
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({ name: '', type: 'Technical', date: '', time: '', description: '' });
  const [isGenerating, setIsGenerating] = useState(false);

  const groupedEvents = useMemo(() => {
    if (!events) return {};
    return events.reduce((acc, event) => {
        const date = new Date(event.date).toDateString();
        if (!acc[date]) {
        acc[date] = [];
        }
        acc[date].push(event);
        return acc;
    }, {} as Record<string, Event[]>);
  }, [events]);

  const handleGenerateDescription = async () => {
    if (!newEvent.name || !newEvent.type) {
        toast({variant: "destructive", title: "Error", description: "Please enter event name and type first."});
        return;
    }
    setIsGenerating(true);
    const result = await generateEventDescriptionAction({ eventName: newEvent.name, eventType: newEvent.type });
    if (result.success && result.description) {
        setNewEvent(prev => ({ ...prev, description: result.description }));
        toast({ title: "Success", description: "Event description generated!" });
    } else {
        toast({ variant: 'destructive', title: "Error", description: result.error });
    }
    setIsGenerating(false);
  };

  const handleAddEvent = () => {
    if(newEvent.name && newEvent.date && newEvent.time) {
        addDocumentNonBlocking(eventsCollectionRef, newEvent);
        setNewEvent({ name: '', type: 'Technical', date: '', time: '', description: '' });
        setIsAddDialogOpen(false);
    } else {
        toast({variant: "destructive", title: "Missing Fields", description: "Please fill in all required fields."});
    }
  }

  const handleDeleteEvent = (eventId: string) => {
    const eventRef = doc(firestore, 'events', eventId);
    deleteDocumentNonBlocking(eventRef);
  }

  return (
    <Card className="shadow-xl bg-card/70 backdrop-blur-lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="font-headline text-3xl">Event Schedule</CardTitle>
            <CardDescription>What's happening and when.</CardDescription>
        </div>
        {isAdmin && <Button onClick={() => setIsAddDialogOpen(true)}><PlusCircle className="mr-2"/>Add Event</Button>}
      </CardHeader>
      <CardContent className="space-y-8">
        {eventsLoading ? (
            <p className="text-center text-muted-foreground">Loading events...</p>
        ) : Object.keys(groupedEvents).length === 0 ? (
            <p className="text-center text-muted-foreground">No events scheduled yet. Add one to get started!</p>
        ) : (
            Object.entries(groupedEvents).map(([date, dayEvents]) => (
            <div key={date}>
                <h3 className="font-headline text-xl font-bold mb-4 border-b pb-2">{new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dayEvents.map((event) => (
                    <Card key={event.id} className="flex flex-col bg-card/50 backdrop-blur-md">
                    <CardHeader>
                        <CardTitle>{event.name}</CardTitle>
                        <CardDescription>{new Date(`${event.date}T${event.time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-sm text-muted-foreground">{event.description}</p>
                    </CardContent>
                    {isAdmin && (
                        <CardFooter>
                            <Button variant="destructive" size="sm" className="ml-auto" onClick={() => handleDeleteEvent(event.id)}>
                                <Trash2 className="h-4 w-4"/>
                            </Button>
                        </CardFooter>
                    )}
                    </Card>
                ))}
                </div>
            </div>
            ))
        )}
      </CardContent>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-headline">Add New Event</DialogTitle>
            <DialogDescription>Fill in the details for the new event.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" value={newEvent.name} onChange={e => setNewEvent({...newEvent, name: e.target.value})} className="col-span-3" />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right">Type</Label>
              <Input id="type" value={newEvent.type} onChange={e => setNewEvent({...newEvent, type: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">Date</Label>
              <Input id="date" type="date" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="time" className="text-right">Time</Label>
              <Input id="time" type="time" value={newEvent.time} onChange={e => setNewEvent({...newEvent, time: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="description" className="text-right mt-2">Description</Label>
              <div className="col-span-3 space-y-2">
                <Textarea id="description" value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})}/>
                 <Button variant="outline" size="sm" onClick={handleGenerateDescription} disabled={isGenerating}>
                    <WandSparkles className="mr-2 h-4 w-4" />
                    {isGenerating ? 'Generating...' : 'Generate with AI'}
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit" onClick={handleAddEvent}>Add Event</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
