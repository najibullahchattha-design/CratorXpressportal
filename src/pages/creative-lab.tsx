import React, { useState, useRef, useEffect } from 'react';
import { usePortalData } from '../hooks/useData';
import { Card, CardFooter } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Palette, Sparkles, Loader2, Check, Upload, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { GoogleGenAI } from "@google/genai";

const FILTER_OPTIONS = ['All', 'Cyberpunk Dev', 'Minimalist SaaS', 'Hacker Vibe'];

export default function CreativeLab() {
  const { campaign, moodboards, loading, updateCampaignStyle, updateCampaignName } = usePortalData();
  const [selectedMoodboard, setSelectedMoodboard] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [generatedMoodboards, setGeneratedMoodboards] = useState<any[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [campaignNameInput, setCampaignNameInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (campaign?.name) {
      setCampaignNameInput(campaign.name);
    }
  }, [campaign?.name]);

  React.useEffect(() => {
    if (campaign?.targetStyle && !selectedMoodboard) {
       // Look for a moodboard that matches this style
       const matching = [...moodboards, ...generatedMoodboards].find(m => m.label === campaign.targetStyle);
       if (matching) {
           setSelectedMoodboard(matching.id);
       } else {
           // Default selection hack if id isn't tracking properly
           const maybeId = [...moodboards, ...generatedMoodboards].find(m => m.id === campaign.targetStyle);
           if (maybeId) setSelectedMoodboard(maybeId.id);
       }
    }
  }, [campaign?.targetStyle, moodboards, generatedMoodboards, selectedMoodboard]);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
        toast.error("Please upload an image file.");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setGeneratedMoodboards(prev => [{
            id: 'upload-' + Date.now(),
            url: dataUrl,
            label: `Custom Concept`,
        }, ...prev]);
        toast.success("Custom image uploaded successfully.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        processFile(file);
    }
    e.target.value = ''; // Reset input to allow re-uploading the same file if needed
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
        processFile(file);
    }
  };

  if (loading || !campaign) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <Palette className="w-6 h-6" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">The Creative Lab</h1>
          </div>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            Generate, review, and lock in the art direction of your campaign using generative AI.
          </p>
        </div>
      </div>

      <div 
        className={`bg-[#050505] rounded-xl border p-6 transition-all duration-300 relative ${isDragging ? 'border-blue-500 bg-blue-950/20 scale-[1.01]' : 'border-gray-800'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
          {isDragging && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm rounded-xl border-2 border-dashed border-blue-500">
               <div className="flex flex-col items-center animate-pulse">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-4">
                     <Upload className="w-8 h-8 text-blue-500" />
                  </div>
                  <h2 className="text-xl font-bold text-white uppercase tracking-widest">Drop to Upload</h2>
                  <p className="text-blue-400 font-medium tracking-wide mt-2">Release your image to add it directly to the lab</p>
               </div>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4 mb-4">
              <div className="flex items-center gap-3">
                  <div className="flex items-center bg-gray-900/50 border border-gray-800 rounded-md px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
                      <Edit2 className="w-3.5 h-3.5 text-gray-400" />
                      <Input 
                          value={campaignNameInput}
                          onChange={(e) => setCampaignNameInput(e.target.value)}
                          onBlur={async () => {
                              if (campaignNameInput !== campaign?.name && updateCampaignName) {
                                  try {
                                      await updateCampaignName(campaignNameInput);
                                      toast.success("Campaign name updated.");
                                  } catch (e) {
                                      toast.error("Failed to update campaign name.");
                                  }
                              }
                          }}
                          onKeyDown={async (e) => {
                              if (e.key === 'Enter') {
                                  e.currentTarget.blur();
                              }
                          }}
                          placeholder="Name your campaign..."
                          className="border-0 bg-transparent h-9 focus-visible:ring-0 focus-visible:ring-offset-0 px-2 text-sm font-bold w-[200px]"
                      />
                  </div>
              </div>
              <div className="flex items-center gap-3">
                  <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                  />
                  <Button 
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline" 
                      className="border-gray-700 bg-gray-900 text-gray-300 hover:bg-gray-800 hover:text-white uppercase tracking-widest text-[10px] font-bold h-8 transition-all"
                  >
                      <Upload className="w-3 h-3 mr-2" />
                      Upload Custom
                  </Button>
                  <Button 
                      onClick={async () => {
                          setIsGeneratingAI(true);
                          toast.loading("Engaging Gemini AI vision model...", { id: "ai-gen" });
                      
                      try {
                          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
                          const targetStyle = activeFilter === 'All' ? 'tech startup influencer' : activeFilter;
                          const prompt = `A cinematic, ultra-high quality influencer marketing visual moodboard for a ${targetStyle} ad campaign. Ensure a deep dark theme aesthetic, sleek black background, glowing accents, hyperdetailed neon lighting, professional cinematography. Rendered in a stunning layout.`;
                          
                          const response = await ai.models.generateContent({
                              model: 'gemini-2.5-flash-image',
                              contents: { parts: [{ text: prompt }] },
                              config: {
                                  imageConfig: {
                                      aspectRatio: "4:3"
                                  }
                              }
                          });
                          
                          let newImageUrl = '';
                          const parts = response.candidates?.[0]?.content?.parts;
                          if (parts) {
                              for (const part of parts) {
                                  if (part.inlineData) {
                                      const mime = part.inlineData.mimeType || 'image/png';
                                      newImageUrl = `data:${mime};base64,${part.inlineData.data}`;
                                  }
                              }
                          }
                          
                          if (newImageUrl) {
                              toast.success("New stylistic concepts generated successfully.", { id: "ai-gen" });
                              setGeneratedMoodboards(prev => [{
                                  id: 'ai-' + Date.now(),
                                  url: newImageUrl,
                                  label: `${targetStyle} Concept`,
                              }, ...prev]);
                          } else {
                              throw new Error("No image data returned directly.");
                          }
                      } catch (err: any) {
                          console.error(err);
                          toast.error(err.message || "Failed to generate image.", { id: "ai-gen" });
                      } finally {
                          setIsGeneratingAI(false);
                      }
                  }}
                  disabled={isGeneratingAI}
                  variant="outline" 
                  className="border-purple-500/30 bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white uppercase tracking-widest text-[10px] font-bold h-8 transition-all"
              >
                  {isGeneratingAI ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <Sparkles className="w-3 h-3 mr-2" />}
                  Generate Concepts
              </Button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
              {FILTER_OPTIONS.map(filter => (
                  <Button
                      key={filter}
                      variant={activeFilter === filter ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setActiveFilter(filter)}
                      className={`text-[10px] uppercase tracking-widest font-bold rounded-full transition-colors whitespace-nowrap ${
                          activeFilter === filter 
                          ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-600' 
                          : 'bg-transparent text-gray-400 border-gray-800 hover:text-white hover:border-gray-600'
                      }`}
                  >
                      {filter}
                  </Button>
              ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...generatedMoodboards, ...moodboards]
                  .filter(mb => activeFilter === 'All' || mb.label.includes(activeFilter))
                  .map(mb => {
                  const isSelected = selectedMoodboard === mb.id;

                  return (
                      <Card 
                          key={mb.id} 
                          className={`flex flex-col bg-black overflow-hidden group transition-all duration-500 ${isSelected ? 'border-2 border-emerald-500 shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)]' : 'border border-gray-800 hover:border-blue-500 hover:shadow-[0_0_25px_-5px_rgba(59,130,246,0.3)] hover:-translate-y-1'}`}
                      >
                          <div className="aspect-[4/3] w-full overflow-hidden relative cursor-pointer" onClick={() => window.open(mb.url, '_blank')}>
                              <img src={mb.url} alt={mb.label} className={`w-full h-full object-cover transition-transform duration-700 ${isSelected ? 'scale-105' : 'scale-100 group-hover:scale-110'}`} referrerPolicy="no-referrer" />
                              <div className={`absolute inset-0 bg-gradient-to-t ${isSelected ? 'from-emerald-900/90 via-black/40' : 'from-black/90 via-black/30 group-hover:from-blue-900/80 group-hover:via-black/20'} to-transparent transition-colors duration-500`} />
                              
                              {isSelected && (
                                  <div className="absolute top-4 right-4 bg-emerald-500 rounded-full p-1 shadow-lg">
                                      <Check className="w-4 h-4 text-black stroke-[3]" />
                                  </div>
                              )}
                              
                              <h4 className={`absolute bottom-4 left-4 text-base font-bold tracking-tight uppercase transition-colors duration-300 ${isSelected ? 'text-emerald-400' : 'text-gray-300 group-hover:text-white'}`}>{mb.label}</h4>
                          </div>
                          <CardFooter className={`p-4 mt-auto transition-colors duration-500 ${isSelected ? 'bg-emerald-950/20' : 'bg-[#050505] group-hover:bg-gray-900/50'}`}>
                              <Button 
                                  onClick={async () => {
                                      if (isSelected) {
                                          setSelectedMoodboard(null);
                                          if (updateCampaignStyle) {
                                              await updateCampaignStyle("");
                                          }
                                      } else {
                                          setSelectedMoodboard(mb.id);
                                          toast.success(`Style locked: ${mb.label}`, { description: "Production team notified of stylistic preferences." });
                                          if (updateCampaignStyle) {
                                              await updateCampaignStyle(mb.label);
                                          }
                                          
                                          // Trigger generation for this specific style
                                          if (!isGeneratingAI) {
                                              setIsGeneratingAI(true);
                                              toast.loading(`Auto-generating variant for ${mb.label}...`, { id: "ai-variant" });
                                              
                                              try {
                                                  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
                                                  const prompt = `A cinematic, ultra-high quality influencer marketing visual moodboard strictly following a ${mb.label} aesthetic. Ensure a deep dark theme aesthetic, sleek black background, glowing accents, hyperdetailed neon lighting, professional cinematography. Rendered in a stunning layout.`;
                                                  
                                                  const response = await ai.models.generateContent({
                                                      model: 'gemini-2.5-flash-image',
                                                      contents: { parts: [{ text: prompt }] },
                                                      config: {
                                                          imageConfig: {
                                                              aspectRatio: "4:3"
                                                          }
                                                      }
                                                  });
                                                  
                                                  let newImageUrl = '';
                                                  const parts = response.candidates?.[0]?.content?.parts;
                                                  if (parts) {
                                                      for (const part of parts) {
                                                          if (part.inlineData) {
                                                              const mime = part.inlineData.mimeType || 'image/png';
                                                              newImageUrl = `data:${mime};base64,${part.inlineData.data}`;
                                                          }
                                                      }
                                                  }
                                                  
                                                  if (newImageUrl) {
                                                      toast.success(`Variant generated for ${mb.label}.`, { id: "ai-variant" });
                                                      setGeneratedMoodboards(prev => [{
                                                          id: 'ai-variant-' + Date.now(),
                                                          url: newImageUrl,
                                                          label: `${mb.label} Variant`,
                                                      }, ...prev]);
                                                  } else {
                                                      throw new Error("No image data returned directly.");
                                                  }
                                              } catch (err: any) {
                                                  console.error(err);
                                                  toast.error(err.message || "Failed to generate variant.", { id: "ai-variant" });
                                              } finally {
                                                  setIsGeneratingAI(false);
                                              }
                                          }
                                      }
                                  }}
                                  className={`w-full uppercase tracking-widest text-[10px] font-bold transition-all duration-300 ${
                                      isSelected 
                                      ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30' 
                                      : 'bg-gray-900 border border-gray-700 text-gray-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 group-hover:shadow-[0_0_15px_-3px_rgba(59,130,246,0.3)] hover:bg-blue-500 hover:shadow-[0_0_20px_-3px_rgba(59,130,246,0.5)]'
                                  }`}
                              >
                                  {isSelected ? 'Style Locked' : 'Select Style'}
                              </Button>
                          </CardFooter>
                      </Card>
                  );
              })}
          </div>

          <div className="mt-8 flex justify-center">
              <Button
                  onClick={async () => {
                      if (!campaign?.targetStyle) {
                          toast.error("Please lock a style first to generate variants.");
                          return;
                      }
                      
                      if (isGeneratingAI) return;
                      
                      setIsGeneratingAI(true);
                      toast.loading(`Drafting new ${campaign.targetStyle} concept...`, { id: "ai-explicit" });
                      
                      try {
                          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
                          const prompt = `A cinematic, ultra-high quality influencer marketing visual moodboard strictly following a ${campaign.targetStyle} aesthetic. Ensure a deep dark theme aesthetic, sleek black background, glowing accents, hyperdetailed neon lighting, professional cinematography. Rendered in a stunning layout.`;
                          
                          const response = await ai.models.generateContent({
                              model: 'gemini-2.5-flash-image',
                              contents: { parts: [{ text: prompt }] },
                              config: {
                                  imageConfig: {
                                      aspectRatio: "4:3"
                                  }
                              }
                          });
                          
                          let newImageUrl = '';
                          const parts = response.candidates?.[0]?.content?.parts;
                          if (parts) {
                              for (const part of parts) {
                                  if (part.inlineData) {
                                      const mime = part.inlineData.mimeType || 'image/png';
                                      newImageUrl = `data:${mime};base64,${part.inlineData.data}`;
                                  }
                              }
                          }
                          
                          if (newImageUrl) {
                              toast.success(`Variant generated for ${campaign.targetStyle}.`, { id: "ai-explicit" });
                              setGeneratedMoodboards(prev => [{
                                  id: 'ai-variant-' + Date.now(),
                                  url: newImageUrl,
                                  label: `${campaign.targetStyle} Variant`,
                              }, ...prev]);
                          } else {
                              throw new Error("No image data returned directly.");
                          }
                      } catch (err: any) {
                          console.error(err);
                          toast.error(err.message || "Failed to generate variant.", { id: "ai-explicit" });
                      } finally {
                          setIsGeneratingAI(false);
                      }
                  }}
                  disabled={isGeneratingAI || !campaign?.targetStyle}
                  variant="outline" 
                  className={`border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white uppercase tracking-widest text-[10px] font-bold h-10 px-8 transition-all ${!campaign?.targetStyle && 'opacity-50 cursor-not-allowed grayscale'}`}
              >
                  {isGeneratingAI ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  {campaign?.targetStyle ? `Generate More ${campaign.targetStyle}` : 'Lock Style to Generate More'}
              </Button>
          </div>
      </div>
    </div>
  );
}
