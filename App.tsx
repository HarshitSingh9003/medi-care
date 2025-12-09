import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { Login } from './views/Login';
import { NurseDashboard } from './views/NurseDashboard';
import { DoctorDashboard } from './views/DoctorDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { LogOut } from 'lucide-react';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">Q</div>
            <span className="font-bold text-slate-800 tracking-tight">MediTrack QTC</span>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider">{user?.role}</p>
            </div>
            <button 
                onClick={logout}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-full transition-colors"
                title="Logout"
            >
                <LogOut size={20} />
            </button>
        </div>
      </nav>
      <main>
        {children}
      </main>
    </div>
  );
};

const AppContent = () => {
  const { user } = useAuth();

  if (!user) {
    return <Login />;
  }

  return (
    <Layout>
      {user.role === 'nurse' && <NurseDashboard />}
      {user.role === 'doctor' && <DoctorDashboard />}
      {user.role === 'admin' && <AdminDashboard />}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <HospitalProvider>
        <AppContent />
      </HospitalProvider>
    </AuthProvider>
  );
}