import React, { useState } from 'react';
import { usePortalData } from '../hooks/useData';
import { Card } from '../../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Users, Search, Filter } from 'lucide-react';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';

export default function TalentRoster() {
  const { talents, loading } = usePortalData();
  const [searchTerm, setSearchTerm] = useState('');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  const filteredTalents = talents.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.handle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <Users className="w-6 h-6" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">Talent Directory</h1>
          </div>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            Explore and monitor assigned creators for your active campaigns.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 bg-[#050505] p-2 rounded-lg border border-gray-800">
        <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or handle..." 
              className="w-full bg-transparent border-none pl-10 focus-visible:ring-0 text-white placeholder:text-gray-600"
            />
        </div>
        <div className="h-6 w-px bg-gray-800" />
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white uppercase tracking-widest text-[10px] font-bold">
            <Filter className="w-4 h-4 mr-2" />
            Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTalents.map(talent => (
          <Card key={talent.id} className="bg-[#050505] border-gray-800 flex flex-col items-center text-center p-6 hover:border-blue-500/50 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.15)] transition-all group overflow-hidden relative">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <Avatar className="w-24 h-24 mb-4 ring-4 ring-[#0a0a0a] ring-offset-2 ring-offset-blue-500/20 group-hover:ring-offset-blue-500/50 transition-all shadow-xl">
              <AvatarImage src={talent.avatarUrl} />
              <AvatarFallback className="bg-gray-800 font-bold text-xl">{talent.name.substring(0,2).toUpperCase()}</AvatarFallback>
            </Avatar>
            
            <h4 className="font-bold text-lg text-white group-hover:text-blue-400 transition-colors">{talent.name}</h4>
            <p className="text-gray-400 text-sm font-medium tracking-wide mb-6">{talent.handle}</p>
            
            <div className="w-full grid grid-cols-2 gap-4 border-t border-gray-800/50 pt-6 mt-auto">
              <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-gray-900/50 group-hover:bg-blue-500/5 transition-colors">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Engagement</p>
                <p className="font-black text-white text-lg tracking-tight">{talent.engagementRate}</p>
              </div>
              <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-gray-900/50 group-hover:bg-blue-500/5 transition-colors">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Tech Lib</p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="font-black text-white text-lg tracking-tight">{talent.techScore}</span>
                  <span className="text-gray-600 text-[10px] uppercase font-bold">/10</span>
                </div>
              </div>
            </div>
            
            <Button className="w-full mt-6 bg-gray-900 border border-gray-700 text-gray-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 uppercase tracking-widest text-[10px] font-bold transition-all">
                View Profile
            </Button>
          </Card>
        ))}
        {filteredTalents.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-center">
            <Users className="w-12 h-12 text-gray-700 mb-4" />
            <p className="text-gray-400 font-medium">No talent found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
