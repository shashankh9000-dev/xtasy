'use client';

import { useState, useMemo, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { initialTeams, type Team } from '@/lib/data';
import { Trash2, Edit, Save, PlusCircle, WandSparkles, Shield, User, Crown, Upload } from 'lucide-react';
import { generateRankingInsightsAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export function RankingsSection() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [editingTeamId, setEditingTeamId] = useState<number | null>(null);
  const [editedTeamData, setEditedTeamData] = useState<Partial<Team> | null>(null);
  const [commentary, setCommentary] = useState('Generate insights to see the latest commentary!');
  const [isGenerating, setIsGenerating] = useState(false);
  const teamLogoInputRef = useRef<HTMLInputElement>(null);
  
  const [gameNames, setGameNames] = useState<string[]>(['Game 1', 'Game 2', 'Game 3']);
  const [editingGameNameIndex, setEditingGameNameIndex] = useState<number | null>(null);
  const [editedGameName, setEditedGameName] = useState('');

  const handlePointsChange = (teamId: number, gameName: string, value: string) => {
    const points = Number(value);
    if (isNaN(points)) return;

    setTeams(
      teams.map((team) => {
        if (team.id === teamId) {
          const newGamePoints = { ...team.gamePoints, [gameName]: points };
          const newTotalPoints = Object.values(newGamePoints).reduce((sum, p) => sum + p, 0);
          return { ...team, gamePoints: newGamePoints, overallPoints: newTotalPoints };
        }
        return team;
      })
    );
  };
  
  const sortedTeams = useMemo(() => 
    [...teams].sort((a, b) => b.overallPoints - a.overallPoints),
  [teams]);

  const handleEditClick = (team: Team) => {
    setEditingTeamId(team.id);
    setEditedTeamData(team);
  };

  const handleSaveClick = (teamId: number) => {
    if (!editedTeamData) return;
    setTeams(teams.map(t => t.id === teamId ? {...t, ...editedTeamData} as Team : t));
    setEditingTeamId(null);
    setEditedTeamData(null);
  };

  const handleGenerateInsights = async () => {
    setIsGenerating(true);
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
    const oldGameName = gameNames[index];
    newGameNames[index] = editedGameName;
    setGameNames(newGameNames);
    
    const newTeams = teams.map(team => {
        const newGamePoints = { ...team.gamePoints };
        if (Object.prototype.hasOwnProperty.call(newGamePoints, oldGameName)) {
            newGamePoints[editedGameName] = newGamePoints[oldGameName];
            delete newGamePoints[oldGameName];
        }
        const newTotalPoints = Object.values(newGamePoints).reduce((sum, p) => sum + p, 0);
        return { ...team, gamePoints: newGamePoints, overallPoints: newTotalPoints };
    });
    setTeams(newTeams);
    setEditingGameNameIndex(null);
    setEditedGameName('');
  };

  return (
    <Card className="shadow-xl bg-card/70 backdrop-blur-lg">
      <input
        type="file"
        ref={teamLogoInputRef}
        onChange={handleTeamLogoChange}
        className="hidden"
        accept="image/*"
      />
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Leaderboard</CardTitle>
        <CardDescription>Track team performance and rankings.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="rankings">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 backdrop-blur-md">
            <TabsTrigger value="rankings">Rankings</TabsTrigger>
            <TabsTrigger value="points">Points Table</TabsTrigger>
            <TabsTrigger value="teams">Teams</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rankings" className="mt-4">
            <Card className="bg-card/50">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="font-headline">Commentator's Insights</CardTitle>
                            <CardDescription>AI-powered analysis of the current standings.</CardDescription>
                        </div>
                        {isAdmin && <Button onClick={handleGenerateInsights} disabled={isGenerating}>
                            <WandSparkles className="mr-2 h-4 w-4"/>
                            {isGenerating ? "Analyzing..." : "Generate Insights"}
                        </Button>}
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground italic p-4 border-l-4 rounded-md bg-secondary/50 backdrop-blur-md">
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
                {sortedTeams.map((team, index) => (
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
                ))}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="points" className="mt-4">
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teams.map((team) => (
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="teams" className="mt-4">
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
                    {teams.map((team) => (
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
                                        <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4"/></Button>
                                    </TableCell>
                                )}
                            </>
                        )}
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
            {isAdmin && <Button className="mt-4"><PlusCircle className="mr-2"/>Add Team</Button>}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
