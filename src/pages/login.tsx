import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { loginWithGoogle } from '../lib/firebase';
import { Navigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const { user, loading } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  if (loading) {
    return null; /* Global loading handles this */
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      toast.loading("Initiating secure login...", { id: "login" });
      await loginWithGoogle();
      toast.success("Authentication successful", { id: "login" });
    } catch (error: any) {
      console.error(error);
      
      if (error.code === 'auth/unauthorized-domain') {
        toast.error("Domain Not Authorized in Firebase", {
          id: "login",
          description: `Please add ${window.location.hostname} to authorized domains in your Firebase Console (Authentication > Settings > Authorized domains).`,
          duration: 20000,
        });
      } else if (error.code === 'auth/popup-closed-by-user') {
        toast.dismiss("login");
        // User closed the popup, no need to show a giant error
      } else {
        toast.error("Authentication Error", { 
            id: "login", 
            description: error.message || "An unexpected error occurred. Check browser popup blockers.",
            duration: 10000 
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-black flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-md p-8 border border-gray-800 bg-[#0a0a0a]/80 backdrop-blur-xl rounded-xl shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center ring-1 ring-blue-500/30">
            <Sparkles className="w-8 h-8 text-blue-500" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight uppercase text-white">CreatorXpress</h1>
            <p className="text-sm text-gray-400 font-medium tracking-wide">CLIENT SECURE PORTAL</p>
          </div>

          <div className="w-full pt-8 space-y-4 border-t border-gray-800/50">
            <Button 
                onClick={handleLogin} 
                disabled={isLoggingIn}
                className="w-full bg-white text-black hover:bg-gray-200 uppercase tracking-widest text-xs font-bold py-6"
            >
              {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin mx-auto text-black" /> : "Authenticate via Google"}
            </Button>
            <p className="text-[10px] text-gray-600 tracking-wider">
              AUTHORIZED ACCESS ONLY. ALL ACTIVITY PROVISIONED.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
