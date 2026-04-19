import React from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../src/context/AuthContext';
import { logout } from '../src/lib/firebase';
import { LayoutDashboard, Users, Image as ImageIcon, FolderArchive, LogOut, Loader2, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';

export function Layout() {
  const { user, loginRequired, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
      </div>
    );
  }

  if (loginRequired) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen items-stretch bg-[var(--background)] text-[var(--foreground)]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-800 bg-[#0a0a0a] flex flex-col p-4">
        <div className="flex items-center gap-2 px-2 py-4 mb-8">
            <Sparkles className="w-6 h-6 text-blue-500" />
            <h1 className="text-xl font-bold tracking-tight uppercase">CreatorXpress</h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          <Link to="/" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${Math.max(0, location.pathname.indexOf('talent')) > 0 ? 'hover:bg-gray-900 text-gray-400 hover:text-white' : 'bg-gray-900 text-white'}`}>
            <LayoutDashboard className={`w-4 h-4 ${Math.max(0, location.pathname.indexOf('talent')) > 0 ? 'text-gray-400' : 'text-blue-500'}`} />
            <span className="text-sm font-medium tracking-wide">Client Portal</span>
          </Link>
          <Link to="/lab" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location.pathname.includes('/lab') ? 'bg-gray-900 text-white' : 'hover:bg-gray-900 text-gray-400 hover:text-white'}`}>
            <ImageIcon className={`w-4 h-4 ${location.pathname.includes('/lab') ? 'text-blue-500' : ''}`} />
            <span className="text-sm font-medium tracking-wide">The Creative Lab</span>
          </Link>
          <Link to="/talent" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location.pathname.includes('/talent') ? 'bg-gray-900 text-white' : 'hover:bg-gray-900 text-gray-400 hover:text-white'}`}>
            <Users className={`w-4 h-4 ${location.pathname.includes('/talent') ? 'text-blue-500' : ''}`} />
            <span className="text-sm font-medium tracking-wide">Talent Roster</span>
          </Link>
          <Link to="/vault" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location.pathname.includes('/vault') ? 'bg-gray-900 text-white' : 'hover:bg-gray-900 text-gray-400 hover:text-white'}`}>
            <FolderArchive className={`w-4 h-4 ${location.pathname.includes('/vault') ? 'text-blue-500' : ''}`} />
            <span className="text-sm font-medium tracking-wide">Asset Vault</span>
          </Link>
        </nav>

        <div className="mt-auto pt-4 border-t border-gray-800">
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center text-xs font-bold ring-1 ring-blue-500/50">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium truncate max-w-[100px]">{user?.displayName || 'Client'}</span>
                <span className="text-[10px] text-gray-500">Startup Tier</span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout()} className="text-gray-400 hover:text-red-400">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-black">
        <header className="h-16 border-b border-gray-800 flex items-center px-8 bg-[#0a0a0a]/50 backdrop-blur-sm sticky top-0 z-10">
            <h2 className="text-sm font-medium text-gray-400 tracking-widest uppercase">/ Dashboard</h2>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}