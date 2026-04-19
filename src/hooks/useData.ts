import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, writeBatch, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export interface Campaign {
  id: string;
  clientId: string;
  name: string;
  status: 'Strategy' | 'Sourcing' | 'Production' | 'Review' | 'Live';
  totalReach: number;
  avgTechScore: number;
  roiEstimate: string;
  targetStyle?: string;
}

export interface MoodboardImage {
  id: string;
  campaignId: string;
  clientId: string;
  url: string;
  label: string;
}

export interface Talent {
  id: string;
  campaignId: string;
  clientId: string;
  name: string;
  handle: string;
  engagementRate: string;
  techScore: number;
  avatarUrl: string;
}

export interface Asset {
  id: string;
  campaignId: string;
  clientId: string;
  title: string;
  status: 'Pending' | 'Approved';
  url: string;
}

export function usePortalData() {
  const { user } = useAuth();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [moodboards, setMoodboards] = useState<MoodboardImage[]>([]);
  const [talents, setTalents] = useState<Talent[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    let unsubCampaign: () => void;
    let unsubMoodboards: () => void;
    let unsubTalents: () => void;
    let unsubAssets: () => void;

    // We use a setup function here because we need to seed the data via an admin function 
    // or simulate it if empty. Since clients cannot write to these tables currently per our rules, 
    // we would ideally need a Cloud Function. To simplify for this prototype without functions,
    // we will loosen the firestore rules to allow creation during seeding, or just seed the demo here.
    // Wait, the currently deployed rules block client creation for campaigns. 
    // Let's rely on standard data fetching, assuming the database will be populated by an admin.
    // However, to make the preview work, I will use a local fallback if data is empty.

    const fetchData = async () => {
      try {
        const qC = query(collection(db, 'campaigns'), where('clientId', '==', user.uid));
        unsubCampaign = onSnapshot(qC, (snap) => {
          if (!snap.empty) {
            setCampaign({ id: snap.docs[0].id, ...snap.docs[0].data() } as Campaign);
          } else {
            // Using a mock state if db is empty so the UI doesn't look broken
            setCampaign({
                id: 'mock-1',
                clientId: user.uid,
                name: 'Q3 DevTools Launch',
                status: 'Sourcing',
                totalReach: 4500000,
                avgTechScore: 8.5,
                roiEstimate: '+320%'
            });
          }
        });

        const qM = query(collection(db, 'moodboards'), where('clientId', '==', user.uid));
        unsubMoodboards = onSnapshot(qM, (snap) => {
          if (!snap.empty) {
             setMoodboards(snap.docs.map(d => ({ id: d.id, ...d.data() } as MoodboardImage)));
          } else {
             setMoodboards([
              { id: '1', campaignId: 'mock-1', clientId: user.uid, url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&q=80', label: 'Cyberpunk Dev' },
              { id: '2', campaignId: 'mock-1', clientId: user.uid, url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&q=80', label: 'Minimalist SaaS' },
              { id: '3', campaignId: 'mock-1', clientId: user.uid, url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&q=80', label: 'Hacker Vibe' }
             ]);
          }
        });

        const qT = query(collection(db, 'talents'), where('clientId', '==', user.uid));
        unsubTalents = onSnapshot(qT, (snap) => {
          if (!snap.empty) {
            setTalents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Talent)));
          } else {
            setTalents([
             { id: '1', campaignId: 'mock-1', clientId: user.uid, name: 'Alex Developer', handle: '@alexcodes', engagementRate: '4.2%', techScore: 9, avatarUrl: 'https://i.pravatar.cc/150?u=alex' },
             { id: '2', campaignId: 'mock-1', clientId: user.uid, name: 'Sarah Tech', handle: '@sarahtech', engagementRate: '5.8%', techScore: 8, avatarUrl: 'https://i.pravatar.cc/150?u=sarah' },
             { id: '3', campaignId: 'mock-1', clientId: user.uid, name: 'Byte Hacker', handle: '@bytehacker', engagementRate: '12.1%', techScore: 10, avatarUrl: 'https://i.pravatar.cc/150?u=byte' },
            ]);
          }
        });

        const qA = query(collection(db, 'assets'), where('clientId', '==', user.uid));
        unsubAssets = onSnapshot(qA, (snap) => {
           if (!snap.empty) {
             setAssets(snap.docs.map(d => ({ id: d.id, ...d.data() } as Asset)));
           } else {
             setAssets([
               { id: 'mock-asset-1', campaignId: 'mock-1', clientId: user.uid, title: 'TikTok Hook V1', status: 'Pending', url: '#' },
               { id: 'mock-asset-2', campaignId: 'mock-1', clientId: user.uid, title: 'YouTube Shorts Tutorial', status: 'Approved', url: '#' }
             ]);
           }
        });

        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      if (unsubCampaign) unsubCampaign();
      if (unsubMoodboards) unsubMoodboards();
      if (unsubTalents) unsubTalents();
      if (unsubAssets) unsubAssets();
    };
  }, [user]);

  const approveAsset = async (assetId: string) => {
     try {
        if (assetId.startsWith('mock')) {
             // local mock update
             setAssets(prev => prev.map(a => a.id === assetId ? { ...a, status: 'Approved' } : a));
             return;
        }
        await updateDoc(doc(db, 'assets', assetId), { status: 'Approved' });
     } catch (e) {
         console.error("Error approving asset", e);
         throw e;
     }
  };

  const updateCampaignStyle = async (newStyle: string) => {
     try {
        if (campaign?.id.startsWith('mock')) {
             setCampaign(prev => prev ? { ...prev, targetStyle: newStyle } : prev);
             return;
        }
        if (campaign?.id) {
             await updateDoc(doc(db, 'campaigns', campaign.id), { targetStyle: newStyle });
        }
     } catch (e) {
         console.error("Error updating campaign style", e);
         throw e;
     }
  };

  const updateCampaignName = async (newName: string) => {
     try {
        if (campaign?.id.startsWith('mock')) {
             setCampaign(prev => prev ? { ...prev, name: newName } : prev);
             return;
        }
        if (campaign?.id) {
             await updateDoc(doc(db, 'campaigns', campaign.id), { name: newName });
        }
     } catch (e) {
         console.error("Error updating campaign name", e);
         throw e;
     }
  };

  const addLocalAsset = (title: string) => {
      setAssets(prev => [{
          id: `mock-generated-${Date.now()}`,
          campaignId: campaign?.id || 'mock-1',
          clientId: user?.uid || 'local',
          title: title,
          status: 'Pending',
          url: '#'
      }, ...prev]);
  };

  return { campaign, moodboards, talents, assets, loading, approveAsset, updateCampaignStyle, updateCampaignName, addLocalAsset };
}
