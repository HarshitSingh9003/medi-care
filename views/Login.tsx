import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Activity, Stethoscope, ShieldCheck, User as UserIcon } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();

  const RoleButton = ({ role, icon: Icon, label, colorClass }: { role: UserRole, icon: any, label: string, colorClass: string }) => (
    <button
      onClick={() => login(role)}
      className={`${colorClass} w-full text-white p-6 rounded-xl shadow-lg transform transition hover:-translate-y-1 hover:shadow-xl flex flex-col items-center justify-center gap-3`}
    >
      <Icon size={40} />
      <span className="text-xl font-bold">{label}</span>
      <span className="text-xs opacity-80 uppercase tracking-wider">Login as {label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4 text-blue-600">
            <Activity size={64} />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-800 mb-2">MediTrack QTC</h1>
          <p className="text-slate-500 text-lg">Quarantine & Treatment Centre Operations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <RoleButton 
            role="nurse" 
            icon={UserIcon} 
            label="Nurse" 
            colorClass="bg-emerald-500 hover:bg-emerald-600" 
          />
          <RoleButton 
            role="doctor" 
            icon={Stethoscope} 
            label="Doctor" 
            colorClass="bg-blue-600 hover:bg-blue-700" 
          />
          <RoleButton 
            role="admin" 
            icon={ShieldCheck} 
            label="Admin" 
            colorClass="bg-slate-700 hover:bg-slate-800" 
          />
        </div>
        
        <div className="mt-12 text-center text-slate-400 text-sm">
          <p>Prototype Build v1.0.0</p>
        </div>
      </div>
    </div>
  );
};