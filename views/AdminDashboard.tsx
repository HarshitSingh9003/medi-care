import React, { useState } from 'react';
import { useHospitalData } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import { Bed, Users, LogOut, FilePlus, Activity } from 'lucide-react';
import { PatientStatus } from '../types';

export const AdminDashboard: React.FC = () => {
  const { patients, addPatient, finalizeDischarge } = useHospitalData();
  const { user } = useAuth();
  const [showAdmitModal, setShowAdmitModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    bedNumber: '',
    initialCondition: ''
  });

  const totalBeds = 74;
  const occupiedBeds = patients.filter(p => p.status === 'Active').length;
  const freeBeds = totalBeds - occupiedBeds;
  const pendingDischarges = patients.filter(p => p.dischargeReady).length;
  const recoveredCount = patients.filter(p => p.status === 'Discharged').length;
  const successRate = (recoveredCount + occupiedBeds) > 0 
    ? Math.round((recoveredCount / (recoveredCount + occupiedBeds + patients.filter(p => p.status === 'Deceased').length)) * 100) 
    : 100;

  const handleAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPatient({
      name: formData.name,
      age: parseInt(formData.age),
      bedNumber: parseInt(formData.bedNumber),
      admissionDate: new Date().toISOString(),
      initialCondition: formData.initialCondition,
    });
    setFormData({ name: '', age: '', bedNumber: '', initialCondition: '' });
    setShowAdmitModal(false);
  };

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
      <div className={`p-3 rounded-full ${color} text-white`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-800">Hospital Administration</h1>
           <p className="text-slate-500">Operational Overview & Patient Management</p>
        </div>
        <button 
            onClick={() => setShowAdmitModal(true)}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800 transition-colors shadow-lg"
        >
            <FilePlus size={18} /> New Admission
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Bed} label="Beds Available" value={freeBeds} color="bg-blue-500" />
        <StatCard icon={Users} label="Active Patients" value={occupiedBeds} color="bg-indigo-500" />
        <StatCard icon={LogOut} label="Pending Discharge" value={pendingDischarges} color="bg-amber-500" />
        <StatCard icon={Activity} label="Success Rate" value={`${successRate}%`} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Discharges List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-amber-50">
                <h3 className="font-bold text-amber-900 flex items-center gap-2"><LogOut size={20}/> Discharge Queue</h3>
            </div>
            <div className="divide-y divide-slate-100">
                {patients.filter(p => p.dischargeReady).length === 0 ? (
                    <div className="p-8 text-center text-slate-400">No patients waiting for discharge.</div>
                ) : (
                    patients.filter(p => p.dischargeReady).map(patient => (
                        <div key={patient.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                            <div>
                                <p className="font-bold text-slate-800">{patient.name}</p>
                                <p className="text-sm text-slate-500">Bed {patient.bedNumber} • Admitted {new Date(patient.admissionDate).toLocaleDateString()}</p>
                            </div>
                            <button 
                                onClick={() => finalizeDischarge(patient.id)}
                                className="px-3 py-1 bg-amber-100 text-amber-700 rounded border border-amber-200 hover:bg-amber-200 text-sm font-medium"
                            >
                                Finalize & Free Bed
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Recent Admissions / Bed Map (Simplified List) */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-2"><Bed size={20}/> Active Occupancy</h3>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                 {patients.filter(p => p.status === 'Active').map(patient => (
                     <div key={patient.id} className="p-4 flex justify-between items-center">
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                                 {patient.bedNumber}
                             </div>
                             <div>
                                 <p className="text-sm font-medium text-slate-900">{patient.name}</p>
                                 <p className="text-xs text-slate-500">{patient.initialCondition}</p>
                             </div>
                         </div>
                         <div className="text-xs text-slate-400">
                             {Math.floor((new Date().getTime() - new Date(patient.admissionDate).getTime()) / (1000 * 3600 * 24))} days
                         </div>
                     </div>
                 ))}
            </div>
        </div>
      </div>

      {/* Admission Modal */}
      {showAdmitModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8">
                <h2 className="text-2xl font-bold mb-6 text-slate-800">Admit New Patient</h2>
                <form onSubmit={handleAdmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input required type="text" className="w-full p-2 border rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                            <input required type="number" className="w-full p-2 border rounded" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Assign Bed</label>
                            <input required type="number" max={74} className="w-full p-2 border rounded" value={formData.bedNumber} onChange={e => setFormData({...formData, bedNumber: e.target.value})} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Initial Condition</label>
                        <input required type="text" className="w-full p-2 border rounded" value={formData.initialCondition} onChange={e => setFormData({...formData, initialCondition: e.target.value})} />
                    </div>
                    <div className="flex gap-3 justify-end mt-8">
                        <button type="button" onClick={() => setShowAdmitModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-slate-900 text-white rounded hover:bg-slate-800">Admit Patient</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};