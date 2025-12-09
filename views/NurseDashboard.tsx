import React, { useState } from 'react';
import { useHospitalData } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import { Thermometer, Clock, CheckCircle, AlertCircle, Plus } from 'lucide-react';

export const NurseDashboard: React.FC = () => {
  const { patients, addTemperature, temperatures } = useHospitalData();
  const { user } = useAuth();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');

  // Filter only active patients
  const activePatients = patients.filter(p => p.status === 'Active');

  const hasTempToday = (patientId: string) => {
    const today = new Date().toISOString().split('T')[0];
    return temperatures.some(t => t.patientId === patientId && t.timestamp.startsWith(today));
  };

  const handleAddTemp = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPatientId && tempValue) {
      addTemperature(selectedPatientId, parseFloat(tempValue), user?.name || 'Nurse');
      setTempValue('');
      setSelectedPatientId(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Nurse Dashboard</h1>
        <p className="text-slate-500">Welcome, {user?.name}. You have {activePatients.length} active patients.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activePatients.map(patient => {
          const isDone = hasTempToday(patient.id);
          const isFever = isDone && temperatures.filter(t => t.patientId === patient.id).slice(-1)[0]?.tempValue > 37.5;

          return (
            <div key={patient.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-1 h-full ${isDone ? (isFever ? 'bg-red-500' : 'bg-green-500') : 'bg-slate-300'}`}></div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-800">{patient.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-semibold">Bed {patient.bedNumber}</span>
                    <span>Age: {patient.age}</span>
                  </div>
                </div>
                {isDone ? (
                   <div className="flex flex-col items-end">
                      <span className="flex items-center text-green-600 font-medium text-sm gap-1">
                        <CheckCircle size={14} /> Recorded
                      </span>
                      {isFever && <span className="text-red-500 text-xs font-bold mt-1">FEVER</span>}
                   </div>
                ) : (
                  <span className="flex items-center text-amber-600 font-medium text-sm gap-1">
                    <Clock size={14} /> Pending
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-sm text-slate-600 truncate"><span className="font-medium">Condition:</span> {patient.initialCondition}</p>
                
                <button
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={`w-full py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors ${
                    isDone 
                    ? 'bg-slate-50 text-slate-400 hover:bg-slate-100' 
                    : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm'
                  }`}
                >
                  <Thermometer size={18} />
                  {isDone ? 'Update Temperature' : 'Add Temperature'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Adding Temperature */}
      {selectedPatientId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-bold mb-4">Record Temperature</h2>
            <p className="mb-6 text-slate-600">
              Enter the current temperature for <span className="font-semibold">{activePatients.find(p => p.id === selectedPatientId)?.name}</span>.
            </p>
            <form onSubmit={handleAddTemp}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Temperature (°C)</label>
                <div className="relative">
                    <input
                        type="number"
                        step="0.1"
                        autoFocus
                        required
                        min="30"
                        max="45"
                        value={tempValue}
                        onChange={(e) => setTempValue(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                        placeholder="36.5"
                    />
                    <Thermometer className="absolute left-3 top-3.5 text-slate-400" size={20} />
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedPatientId(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};