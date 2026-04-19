import React, { useState } from 'react';
import { usePortalData } from '../hooks/useData';
import { Card } from '../../components/ui/card';
import { Checkbox } from '../../components/ui/checkbox';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { FileVideo, Search, Download, CheckCircle2, FolderArchive, Filter } from 'lucide-react';
import { toast } from 'sonner';

export default function AssetVault() {
  const { assets, loading, approveAsset, addLocalAsset, campaign } = usePortalData();
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  const filteredAssets = assets.filter(a =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAllSelected = filteredAssets.length > 0 && selectedAssets.size === filteredAssets.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAssets(new Set(filteredAssets.map(a => a.id)));
    } else {
      setSelectedAssets(new Set());
    }
  };

  const handleBulkApprove = async () => {
    const selectedIds = Array.from(selectedAssets) as string[];
    const pendingIds = selectedIds.filter((id: string) => assets.find(a => a.id === id)?.status === 'Pending');

    if (pendingIds.length === 0) {
        toast.info("No pending assets selected to approve.");
        return;
    }

    try {
        toast.loading(`Approving ${pendingIds.length} assets...`, { id: 'bulk-approve' });
        await Promise.all(pendingIds.map((id: string) => approveAsset(id)));
        toast.success(`${pendingIds.length} assets approved successfully`, { id: 'bulk-approve' });
        setSelectedAssets(new Set());
    } catch (e) {
        toast.error("Failed to approve some assets", { id: 'bulk-approve' });
    }
  };

  const handleBulkDownload = () => {
    const assetsToDownload = Array.from(selectedAssets)
        .map(id => assets.find(a => a.id === id))
        .filter(a => a !== undefined);

    if (assetsToDownload.length === 0) return;

    toast.success(`Downloading ${assetsToDownload.length} selected assets...`, { id: 'bulk-download' });

    assetsToDownload.forEach((asset, index) => {
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = asset!.url || '#';
            link.download = asset!.title ? `${asset!.title}.mp4` : `asset-${asset!.id}.mp4`;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }, index * 300);
    });

    setSelectedAssets(new Set());
  };

  const [isGeneratingAsset, setIsGeneratingAsset] = useState(false);

  const handleGenerateAsset = () => {
      setIsGeneratingAsset(true);
      toast.loading("Generating cinematic video draft...", { id: 'gen-asset' });
      
      const styleName = campaign?.targetStyle ? campaign.targetStyle : 'Cinematic';
      
      // Simulate an AI generation flow that drops an approved video placeholder in
      setTimeout(() => {
          setIsGeneratingAsset(false);
          toast.success("AI video placeholder generated.", { id: 'gen-asset' });
          if (addLocalAsset) {
              addLocalAsset(`AI Reel Draft: ${styleName}`);
          }
      }, 3000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <FolderArchive className="w-6 h-6" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">Asset Vault</h1>
          </div>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            Manage, review, and download final campaign deliverables.
          </p>
        </div>
        <Button 
            onClick={handleGenerateAsset}
            disabled={isGeneratingAsset}
            className="w-full md:w-auto uppercase tracking-widest text-[10px] font-bold h-10 transition-all bg-purple-600 hover:bg-purple-700 text-white shadow-[0_0_20px_-5px_rgba(147,51,234,0.4)] hover:shadow-[0_0_25px_-5px_rgba(147,51,234,0.6)]"
        >
            <FileVideo className={`w-4 h-4 mr-2 ${isGeneratingAsset ? 'animate-pulse' : ''}`} />
            {isGeneratingAsset ? 'Generating Video...' : 'Generate Placeholder'}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4 bg-[#050505] p-2 rounded-lg border border-gray-800">
        <div className="flex-1 w-full relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search assets by title..."
              className="w-full bg-transparent border-none pl-10 focus-visible:ring-0 text-white placeholder:text-gray-600"
            />
        </div>
        <div className="hidden md:block h-6 w-px bg-gray-800" />
        <div className="flex items-center gap-4 w-full md:w-auto px-2 justify-between md:justify-end">
            <div className="flex items-center gap-2">
                <Checkbox id="select-all-vault" checked={isAllSelected} onCheckedChange={handleSelectAll} />
                <label htmlFor="select-all-vault" className="text-xs uppercase tracking-widest font-bold text-gray-400 cursor-pointer select-none">
                    Select All
                </label>
            </div>
            <div className="flex gap-2">
                <Button
                    variant="secondary"
                    size="sm"
                    disabled={selectedAssets.size === 0}
                    onClick={handleBulkApprove}
                    className="h-8 text-[10px] uppercase tracking-widest font-bold bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white disabled:opacity-50 transition-colors"
                >
                    <CheckCircle2 className="w-3 h-3 md:mr-1" /> <span className="hidden md:inline">Approve</span>
                </Button>
                <Button
                    variant="secondary"
                    size="sm"
                    disabled={selectedAssets.size === 0}
                    onClick={handleBulkDownload}
                    className="h-8 text-[10px] uppercase tracking-widest font-bold bg-gray-800 text-white hover:bg-white hover:text-black transition-colors disabled:opacity-50"
                >
                    <Download className="w-3 h-3 md:mr-1" /> <span className="hidden md:inline">Download Selected</span>
                </Button>
            </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredAssets.map(asset => (
            <Card key={asset.id} className={`bg-[#050505] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${selectedAssets.has(asset.id) ? 'border-blue-500/50 bg-blue-500/5 shadow-[0_0_20px_-5px_rgba(59,130,246,0.15)]' : 'border-gray-800 hover:border-gray-700 hover:bg-gray-900/40'}`}>
                <div className="flex items-center gap-4">
                    <Checkbox
                        checked={selectedAssets.has(asset.id)}
                        onCheckedChange={(checked) => {
                            setSelectedAssets(prev => {
                                const next = new Set(prev);
                                if (checked) next.add(asset.id);
                                else next.delete(asset.id);
                                return next;
                            });
                        }}
                        className="mr-2"
                    />
                    <div className="w-16 h-16 shrink-0 bg-black border border-gray-800 rounded-lg flex items-center justify-center relative overflow-hidden group">
                       <FileVideo className="w-6 h-6 text-gray-600 group-hover:scale-110 group-hover:text-blue-500 transition-all duration-300" />
                    </div>
                    <div>
                        <h4 className="font-bold text-lg tracking-tight text-white mb-1">{asset.title}</h4>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${asset.status === 'Approved' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'}`} />
                            <span className={`text-[10px] uppercase tracking-widest font-bold ${asset.status === 'Approved' ? 'text-emerald-400' : 'text-amber-400'}`}>{asset.status}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 ml-14 md:ml-0">
                    {asset.status === 'Pending' && (
                        <Button
                            onClick={async () => {
                                try {
                                   await approveAsset(asset.id);
                                   toast.success("Asset approved successfully");
                                } catch (e) {
                                   toast.error("Failed to approve asset");
                                }
                            }}
                            variant="outline"
                            className="border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white uppercase tracking-widest text-[10px] font-bold h-9 px-4 transition-colors"
                        >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Approve
                        </Button>
                    )}
                    <Button
                        variant="secondary"
                        className="h-9 px-4 uppercase tracking-widest text-[10px] font-bold bg-gray-800 text-white hover:bg-white hover:text-black transition-colors"
                        onClick={() => {
                            toast("Download started", { description: "Preparing your high-res file." })
                        }}
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                    </Button>
                </div>
            </Card>
        ))}
        {filteredAssets.length === 0 && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-[#050505] rounded-xl border border-gray-800">
            <FileVideo className="w-12 h-12 text-gray-700 mb-4" />
            <p className="text-gray-400 font-medium tracking-wide">No assets found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
