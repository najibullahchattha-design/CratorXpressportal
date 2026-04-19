import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from '../components/layout';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import TalentRoster from './pages/talent-roster';
import AssetVault from './pages/asset-vault';
import CreativeLab from './pages/creative-lab';
import { Toaster } from '../components/ui/sonner';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/talent" element={<TalentRoster />} />
            <Route path="/vault" element={<AssetVault />} />
            <Route path="/lab" element={<CreativeLab />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster theme="dark" />
    </AuthProvider>
  );
}

