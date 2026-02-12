'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import type { Team, AppConfiguration } from '@/lib/types';
import { Trash2, Edit, Save, PlusCircle, WandSparkles, User, Crown, Upload } from 'lucide-react';
import { generateRankingInsightsAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, doc, DocumentReference } from 'firebase/firestore';

interface RankingsSectionProps {
  appConfig: AppConfiguration | null;
  configRef: DocumentReference;
}

export function RankingsSection({ appConfig, configRef }: RankingsSectionProps) {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const firestore = useFirestore();

  const teamsCollectionRef = useMemoFirebase(() => collection(firestore, 'teams'), [firestore]);
  const { data: teams, isLoading: teamsLoading } = useCollection<Team>(teamsCollectionRef);
  
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editedTeamData, setEditedTeamData] = useState<Partial<Team> | null>(null);
  const [commentary, setCommentary] = useState('Generate insights to see the latest commentary!');
  const [isGenerating, setIsGenerating] = useState(false);
  const teamLogoInputRef = useRef<HTMLInputElement>(null);
  
  const [gameNames, setGameNames] = useState<string[]>([]);
  const [editingGameNameIndex, setEditingGameNameIndex] = useState<number | null>(null);
  const [editedGameName, setEditedGameName] = useState('');

  const [isAddTeamOpen, setIsAddTeamOpen] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', captain: '', viceCaptain: '' });

  const [isAddGameOpen, setIsAddGameOpen] = useState(false);
  const [newGameName, setNewGameName] = useState('');

  useEffect(() => {
      if(appConfig?.gameNames) {
          setGameNames(appConfig.gameNames);
      }
  }, [appConfig]);

  const handlePointsChange = (teamId: string, gameName: string, value: string) => {
    const points = Number(value);
    if (isNaN(points)) return;

    const team = teams?.find(t => t.id === teamId);
    if (!team) return;

    const newGamePoints = { ...team.gamePoints, [gameName]: points };
    const newTotalPoints = Object.values(newGamePoints).reduce((sum, p) => sum + p, 0);
    
    const teamRef = doc(firestore, 'teams', teamId);
    setDocumentNonBlocking(teamRef, { gamePoints: newGamePoints, overallPoints: newTotalPoints }, { merge: true });
  };
  
  const sortedTeams = useMemo(() => 
    teams ? [...teams].sort((a, b) => b.overallPoints - a.overallPoints) : [],
  [teams]);

  const handleEditClick = (team: Team) => {
    setEditingTeamId(team.id);
    setEditedTeamData(team);
  };

  const handleSaveClick = (teamId: string) => {
    if (!editedTeamData) return;
    const teamRef = doc(firestore, 'teams', teamId);
    setDocumentNonBlocking(teamRef, editedTeamData, { merge: true });
    setEditingTeamId(null);
    setEditedTeamData(null);
  };

  const handleDeleteTeam = (teamId: string) => {
      const teamRef = doc(firestore, 'teams', teamId);
      deleteDocumentNonBlocking(teamRef);
  }

  const handleAddTeam = () => {
    if (!newTeam.name || !newTeam.captain || !newTeam.viceCaptain) {
        toast({ variant: 'destructive', title: 'Missing fields', description: 'Please fill out all team details.' });
        return;
    }
    const teamToAdd = {
        ...newTeam,
        logoUrl: 'https://picsum.photos/seed/newteam/50/50',
        gamePoints: gameNames.reduce((acc, name) => ({...acc, [name]: 0}), {}),
        overallPoints: 0,
    };
    addDocumentNonBlocking(teamsCollectionRef, teamToAdd);
    setNewTeam({ name: '', captain: '', viceCaptain: '' });
    setIsAddTeamOpen(false);
  }

  const handleGenerateInsights = async () => {
    setIsGenerating(true);
    if (!teams) {
        toast({ variant: 'destructive', title: "Error", description: "No team data to analyze." });
        setIsGenerating(false);
        return;
    }
    const input = {
        teams: sortedTeams.map((team, index) => ({
            name: team.name,
            currentRank: index + 1,
            overallPoints: team.overallPoints,
            gamePoints: Object.entries(team.gamePoints).map(([gameName, points]) => ({gameName, points}))
        }))
    }
    const result = await generateRankingInsightsAction(input);
    if (result.success && result.commentary) {
        setCommentary(result.commentary);
        toast({ title: "Insights Generated", description: "The rankings have been analyzed." });
    } else {
        toast({ variant: 'destructive', title: "Error", description: result.error });
    }
    setIsGenerating(false);
  }

  const handleTeamLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedTeamData(prev => ({...prev, logoUrl: reader.result as string}));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditGameName = (index: number, name: string) => {
    setEditingGameNameIndex(index);
    setEditedGameName(name);
  };

  const handleSaveGameName = (index: number) => {
    const newGameNames = [...gameNames];
    newGameNames[index] = editedGameName;
    setDocumentNonBlocking(configRef, { gameNames: newGameNames }, { merge: true });
    setEditingGameNameIndex(null);
    setEditedGameName('');
  };

  const handleAddNewGame = () => {
    if (!newGameName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Game name cannot be empty.',
      });
      return;
    }

    const updatedGameNames = [...gameNames, newGameName.trim()];
    setDocumentNonBlocking(configRef, { gameNames: updatedGameNames }, { merge: true });

    // Also update all existing teams to have a score for this new game.
    teams?.forEach(team => {
      const teamRef = doc(firestore, 'teams', team.id);
      const newGamePoints = { ...team.gamePoints, [newGameName.trim()]: 0 };
      setDocumentNonBlocking(teamRef, { gamePoints: newGamePoints }, { merge: true });
    });
    
    toast({
      title: 'Success',
      description: `Game "${newGameName.trim()}" added successfully.`,
    });

    setNewGameName('');
    setIsAddGameOpen(false);
  };

  return (
    <div className="space-y-8">
      <input
        type="file"
        ref={teamLogoInputRef}
        onChange={handleTeamLogoChange}
        className="hidden"
        accept="image/*"
      />
      
      <Card className="shadow-xl bg-transparent border-0">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Teams</CardTitle>
          <CardDescription>Manage participating teams.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Team</TableHead>
                    <TableHead>Captain</TableHead>
                    <TableHead>Vice-Captain</TableHead>
                    {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {teamsLoading ? (
                        <TableRow><TableCell colSpan={4} className="text-center">Loading teams...</TableCell></TableRow>
                    ): teams?.map((team) => (
                    <TableRow key={team.id} className="hover:bg-muted/20">
                        {editingTeamId === team.id ? (
                            <>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <div className="relative group">
                                            <Image
                                                src={editedTeamData?.logoUrl || team.logoUrl}
                                                alt="team logo"
                                                width={40}
                                                height={40}
                                                className="rounded-full object-cover"
                                            />
                                            <div 
                                                className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                                onClick={() => teamLogoInputRef.current?.click()}
                                            >
                                                <Upload size={20} className="text-white" />
                                            </div>
                                        </div>
                                        <Input value={editedTeamData?.name || ''} onChange={e => setEditedTeamData({...editedTeamData, name: e.target.value})} className="bg-transparent"/>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Crown/>
                                        <Input value={editedTeamData?.captain || ''} onChange={e => setEditedTeamData({...editedTeamData, captain: e.target.value})} className="bg-transparent"/>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <User/>
                                        <Input value={editedTeamData?.viceCaptain || ''} onChange={e => setEditedTeamData({...editedTeamData, viceCaptain: e.target.value})} className="bg-transparent"/>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button size="sm" onClick={() => handleSaveClick(team.id)}><Save className="h-4 w-4"/> </Button>
                                </TableCell>
                            </>
                        ) : (
                            <>
                                <TableCell>
                                    <div className="flex items-center gap-4">
                                        <Image src={team.logoUrl} alt={`${team.name} logo`} data-ai-hint="team logo" width={40} height={40} className="rounded-full"/>
                                        <span className="font-medium">{team.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{team.captain}</TableCell>
                                <TableCell>{team.viceCaptain}</TableCell>
                                {isAdmin && (
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(team)}><Edit className="h-4 w-4"/></Button>
                                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteTeam(team.id)}><Trash2 className="h-4 w-4"/></Button>
                                    </TableCell>
                                )}
                            </>
                        )}
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
            {isAdmin && <Button className="mt-4" onClick={() => setIsAddTeamOpen(true)}><PlusCircle className="mr-2"/>Add Team</Button>}
        </CardContent>
      </Card>
      
      <Card className="shadow-xl bg-transparent border-0">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Leaderboard</CardTitle>
            <CardDescription>Track team performance and rankings.</CardDescription>
          </CardHeader>
          <CardContent>
            <Card className="bg-transparent border-0">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="font-headline">Commentator's Insights</CardTitle>
                            <CardDescription>AI-powered analysis of the current standings.</CardDescription>
                        </div>
                        {isAdmin && <Button onClick={handleGenerateInsights} disabled={isGenerating || teamsLoading || !teams?.length}>
                            <WandSparkles className="mr-2 h-4 w-4"/>
                            {isGenerating ? "Analyzing..." : "Generate Insights"}
                        </Button>}
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground italic p-4 border-l-4 rounded-md bg-transparent">
                        {commentary}
                    </p>
                </CardContent>
            </Card>
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Rank</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Total Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teamsLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center">Loading teams...</TableCell></TableRow>
                ) : sortedTeams.length > 0 ? (
                    sortedTeams.map((team, index) => (
                    <TableRow key={team.id} className="hover:bg-muted/20">
                        <TableCell className="font-bold text-lg">{index + 1}</TableCell>
                        <TableCell>
                        <div className="flex items-center gap-4">
                            <Image
                            src={team.logoUrl}
                            alt={`${team.name} logo`}
                            data-ai-hint="team logo"
                            width={40}
                            height={40}
                            className="rounded-full object-cover"
                            />
                            <span className="font-medium">{team.name}</span>
                        </div>
                        </TableCell>
                        <TableCell className="text-right font-bold text-lg text-primary">{team.overallPoints}</TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow><TableCell colSpan={3} className="text-center">No teams yet. Add a team to get started!</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
      </Card>

      <Card className="shadow-xl bg-transparent border-0">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Points Table</CardTitle>
            <CardDescription>Edit points for each game.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Team</TableHead>
                    {gameNames.map((name, index) => (
                      <TableHead key={index} className="text-right">
                        {isAdmin && editingGameNameIndex === index ? (
                           <div className="flex items-center justify-end gap-2">
                             <Input
                               type="text"
                               value={editedGameName}
                               onChange={(e) => setEditedGameName(e.target.value)}
                               className="w-28 text-right bg-transparent"
                             />
                             <Button size="icon" variant="ghost" onClick={() => handleSaveGameName(index)}>
                               <Save className="h-4 w-4" />
                             </Button>
                           </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <span>{name}</span>
                            {isAdmin && (
                              <Button size="icon" variant="ghost" onClick={() => handleEditGameName(index, name)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        )}
                      </TableHead>
                    ))}
                    <TableHead className="text-right font-bold">Total</TableHead>
                     {isAdmin && (
                        <TableHead>
                            <Button variant="outline" size="sm" onClick={() => setIsAddGameOpen(true)}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                New Game
                            </Button>
                        </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamsLoading ? (
                      <TableRow><TableCell colSpan={gameNames.length + 2 + (isAdmin ? 1 : 0)} className="text-center">Loading points...</TableCell></TableRow>
                  ) : teams?.map((team) => (
                    <TableRow key={team.id} className="hover:bg-muted/20">
                      <TableCell className="font-medium">{team.name}</TableCell>
                      {gameNames.map((name) => (
                        <TableCell key={name} className="text-right">
                          {isAdmin ? (
                            <Input
                              type="number"
                              className="w-20 float-right text-right bg-transparent"
                              value={team.gamePoints[name] || 0}
                              onChange={(e) => handlePointsChange(team.id, name, e.target.value)}
                            />
                          ) : (
                            team.gamePoints[name] || 0
                          )}
                        </TableCell>
                      ))}
                      <TableCell className="text-right font-bold">{team.overallPoints}</TableCell>
                      {isAdmin && <TableCell></TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
      </Card>


      <Dialog open={isAddTeamOpen} onOpenChange={setIsAddTeamOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Add New Team</DialogTitle>
                <DialogDescription>Enter the details for the new team.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="team-name" className="text-right">Name</Label>
                    <Input id="team-name" value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} className="col-span-3"/>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="captain-name" className="text-right">Captain</Label>
                    <Input id="captain-name" value={newTeam.captain} onChange={e => setNewTeam({...newTeam, captain: e.target.value})} className="col-span-3"/>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="vice-captain-name" className="text-right">Vice-Captain</Label>
                    <Input id="vice-captain-name" value={newTeam.viceCaptain} onChange={e => setNewTeam({...newTeam, viceCaptain: e.target.value})} className="col-span-3"/>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button onClick={handleAddTeam}>Add Team</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddGameOpen} onOpenChange={setIsAddGameOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Add New Game</DialogTitle>
                <DialogDescription>Enter the name for the new game column in the points table.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="new-game-name" className="text-right">Game Name</Label>
                    <Input id="new-game-name" value={newGameName} onChange={e => setNewGameName(e.target.value)} className="col-span-3"/>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button onClick={handleAddNewGame}>Add Game</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
