import React, { useState } from 'react';
import { usePortalData } from '../hooks/useData';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Button } from '../../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Checkbox } from '../../components/ui/checkbox';
import { CheckCircle2, Download, TrendingUp, Users, Cpu, FileVideo, Palette, Check, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { GoogleGenAI } from "@google/genai";

const PIPELINE_STAGES = ['Strategy', 'Sourcing', 'Production', 'Review', 'Live'];
const FILTER_OPTIONS = ['All', 'Cyberpunk Dev', 'Minimalist SaaS', 'Hacker Vibe'];

export default function Dashboard() {
  const { campaign, moodboards, talents, assets, loading, approveAsset } = usePortalData();
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [selectedMoodboard, setSelectedMoodboard] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [generatedMoodboards, setGeneratedMoodboards] = useState<any[]>([]);

  if (loading || !campaign) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  const currentStageIndex = PIPELINE_STAGES.indexOf(campaign.status);
  // Calculate width from the first dot to the current active dot.
  // There are N-1 segments between N dots.
  const progressValue = PIPELINE_STAGES.length > 1 ? (currentStageIndex / (PIPELINE_STAGES.length - 1)) * 100 : 0;

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
         <div>
            <h1 className="text-3xl font-bold tracking-tight uppercase text-white mb-2">{campaign.name}</h1>
            <p className="text-gray-400 font-medium tracking-wide text-sm">Campaign Pipeline Status: <span className="text-blue-400">{campaign.status}</span></p>
         </div>
         <Badge variant={campaign.status === 'Live' ? 'default' : 'secondary'} className={`uppercase tracking-widest text-[10px] px-3 py-1 ${campaign.status === 'Live' ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-gray-800 text-gray-300'}`}>
            {campaign.status === 'Live' ? 'Active' : 'In Progress'}
         </Badge>
      </div>

      {/* Visual Pipeline Tracker */}
      <Card className="bg-[#050505] border-gray-800 overflow-hidden">
        <CardContent className="pt-10 pb-8 px-8">
           <div className="relative isolate px-4">
               {/* Background Track */}
               <div className="absolute top-[14px] left-8 right-8 h-1.5 bg-gray-900 rounded-full z-0" />
               
               {/* Active Track */}
               <div className="absolute top-[14px] left-8 h-1.5 bg-blue-500 transition-all duration-500 ease-out z-0" style={{ width: `calc(${progressValue}% - ${progressValue > 0 ? 0 : 32}px)` }} />
               
               <div className="flex justify-between relative z-10 w-full">
                  {PIPELINE_STAGES.map((stage, idx) => {
                     const isPast = idx < currentStageIndex;
                     const isActive = idx === currentStageIndex;
                     const isFuture = idx > currentStageIndex;

                     return (
                        <div key={stage} className="flex flex-col items-center group relative w-12">
                            {/* Dot Indicator */}
                            <div className="relative flex items-center justify-center w-8 h-8">
                                {isActive && (
                                    <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-50" />
                                )}
                                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
                                    isPast ? 'bg-blue-500 text-white shadow-blue-500/20' :
                                    isActive ? 'bg-blue-500 border-2 border-white ring-4 ring-[#050505]' :
                                    'bg-[#050505] border-[3px] border-gray-800'
                                }`}>
                                    {isPast && <Check className="w-4 h-4 stroke-[4]" />}
                                    {isActive && <div className="w-2.5 h-2.5 bg-white rounded-full shadow-sm" />}
                                </div>
                            </div>
                            
                            {/* Label */}
                            <div className={`absolute top-10 flex flex-col items-center justify-center mt-2 w-max min-w-[80px]`}>
                                <span className={`text-[10px] uppercase tracking-widest font-bold transition-colors duration-300 ${isActive ? 'text-blue-400' : isPast ? 'text-white' : 'text-gray-600'}`}>
                                    {stage}
                                </span>
                            </div>
                        </div>
                     );
                  })}
               </div>
           </div>
        </CardContent>
      </Card>

      {/* The Xpress Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-[#050505] border-gray-800 hover:border-gray-700 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-xs uppercase tracking-widest text-gray-400">Total Reach</CardTitle>
                <Users className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold tracking-tighter">{(campaign.totalReach / 1000000).toFixed(1)}M<span className="text-sm font-medium text-blue-500 ml-1">+</span></div>
            </CardContent>
         </Card>

         <Card className="bg-[#050505] border-gray-800 hover:border-gray-700 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-xs uppercase tracking-widest text-gray-400">Avg Tech Score</CardTitle>
                <Cpu className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold tracking-tighter">{campaign.avgTechScore}<span className="text-sm font-medium text-gray-500 ml-1">/10</span></div>
            </CardContent>
         </Card>

         <Card className="bg-[#050505] border-gray-800 hover:border-gray-700 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-xs uppercase tracking-widest text-gray-400">Est. ROI</CardTitle>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold tracking-tighter text-emerald-400">{campaign.roiEstimate}</div>
            </CardContent>
         </Card>
      </div>

      <div className="mt-8">
          <h3 className="text-lg font-bold uppercase tracking-tight mb-4 text-white">Active Modules</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Button variant="outline" className="h-16 justify-start border-gray-800 bg-[#050505] hover:bg-gray-900 hover:text-white relative overflow-hidden" onClick={() => window.location.href = '/lab'}>
                  <div className="flex items-center">
                    <Palette className="w-5 h-5 mr-3 text-purple-500" />
                    <div className="flex flex-col items-start leading-none">
                      <span className="font-bold">The Creative Lab</span>
                      {campaign.targetStyle && <span className="text-[10px] text-emerald-400 font-medium uppercase tracking-widest mt-1">LOCKED: {campaign.targetStyle}</span>}
                    </div>
                  </div>
              </Button>
              <Button variant="outline" className="h-16 justify-start border-gray-800 bg-[#050505] hover:bg-gray-900 hover:text-white" onClick={() => window.location.href = '/talent'}>
                  <Users className="w-5 h-5 mr-3 text-blue-500" />
                  Talent Roster
              </Button>
              <Button variant="outline" className="h-16 justify-start border-gray-800 bg-[#050505] hover:bg-gray-900 hover:text-white" onClick={() => window.location.href = '/vault'}>
                  <FileVideo className="w-5 h-5 mr-3 text-emerald-500" />
                  Asset Vault
              </Button>
          </div>
      </div>
      
    </div>
  );
}
