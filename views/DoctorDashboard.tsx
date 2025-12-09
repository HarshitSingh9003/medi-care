import React, { useState } from 'react';
import { useHospitalData } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import { generatePatientSummary } from '../services/geminiService';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine 
} from 'recharts';
import { 
  ClipboardList, Activity, UserCheck, AlertTriangle, Sparkles, X, Send 
} from 'lucide-react';
import { Patient } from '../types';

export const DoctorDashboard: React.FC = () => {
  const { patients, getPatientTemperatures, getPatientVisits, addDoctorVisit, approveDischarge } = useHospitalData();
  const { user } = useAuth();
  
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [note, setNote] = useState('');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Helper to determine if patient is fever-free for 3 days
  const checkDischargeEligibility = (patientId: string) => {
    const temps = getPatientTemperatures(patientId);
    if (temps.length === 0) return false;
    
    // Check last 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    
    const recentTemps = temps.filter(t => new Date(t.timestamp) >= threeDaysAgo);
    if (recentTemps.length === 0) return false; // Not enough data
    
    // If any temp > 37.5, not eligible
    return !recentTemps.some(t => t.tempValue > 37.5);
  };

  const handleGenerateSummary = async (patient: Patient) => {
    setLoadingAi(true);
    const temps = getPatientTemperatures(patient.id);
    const visits = getPatientVisits(patient.id);
    const summary = await generatePatientSummary(patient, temps, visits);
    setAiSummary(summary);
    setLoadingAi(false);
  };

  const activePatients = patients.filter(p => p.status === 'Active').sort((a,b) => (a.bedNumber || 0) - (b.bedNumber || 0));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border border-slate-200 shadow-md rounded text-xs">
          <p className="font-semibold">{label}</p>
          <p className="text-blue-600">{`Temp: ${payload[0].value}°C`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
      {/* Patient List Sidebar */}
      <div className="w-1/3 border-r border-slate-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-slate-100 sticky top-0 bg-white z-10">
            <h2 className="font-bold text-slate-800 text-lg">My Rounds</h2>
            <p className="text-xs text-slate-500">{activePatients.length} patients active</p>
        </div>
        <div className="divide-y divide-slate-100">
          {activePatients.map(patient => {
            const isEligible = checkDischargeEligibility(patient.id);
            const temps = getPatientTemperatures(patient.id);
            const lastTemp = temps[temps.length - 1];
            const isFever = lastTemp?.tempValue > 37.5;

            return (
              <div 
                key={patient.id}
                onClick={() => { setSelectedPatient(patient); setAiSummary(null); }}
                className={`p-4 cursor-pointer hover:bg-slate-50 transition-colors ${selectedPatient?.id === patient.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-slate-900">{patient.name}</h3>
                    <p className="text-xs text-slate-500">Bed {patient.bedNumber} • {patient.age}y</p>
                  </div>
                  {isFever && <Activity size={16} className="text-red-500" />}
                  {isEligible && <UserCheck size={16} className="text-green-500" />}
                </div>
                {lastTemp && (
                  <div className="mt-2 text-xs flex justify-between">
                    <span className="text-slate-400">Last: {new Date(lastTemp.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    <span className={`font-bold ${lastTemp.tempValue > 37.5 ? 'text-red-500' : 'text-slate-700'}`}>{lastTemp.tempValue}°C</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-8">
        {selectedPatient ? (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                  {selectedPatient.name} 
                  {selectedPatient.dischargeApproved && <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full border border-green-200">Discharge Approved</span>}
                </h1>
                <p className="text-slate-500 mt-1">Admitted: {new Date(selectedPatient.admissionDate).toLocaleDateString()} • {selectedPatient.initialCondition}</p>
              </div>
              <button 
                onClick={() => handleGenerateSummary(selectedPatient)}
                disabled={loadingAi}
                className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-200"
              >
                <Sparkles size={18} />
                {loadingAi ? 'Analyzing...' : 'AI Summary'}
              </button>
            </div>

            {/* AI Summary Box */}
            {aiSummary && (
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-sm text-indigo-900 animate-in fade-in slide-in-from-top-2">
                    <h4 className="font-bold flex items-center gap-2 mb-2"><Sparkles size={14} /> Gemini Analysis</h4>
                    <p>{aiSummary}</p>
                </div>
            )}

            {/* Temperature Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Temperature Trend (Last 7 Days)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={getPatientTemperatures(selectedPatient.id).map(t => ({...t, timeLabel: new Date(t.timestamp).toLocaleDateString()}))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="timeLabel" tick={{fontSize: 12}} />
                    <YAxis domain={[35, 41]} tick={{fontSize: 12}} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={37.5} stroke="red" strokeDasharray="3 3" label={{ value: "Fever Threshold", position: 'insideTopRight', fill: 'red', fontSize: 10 }} />
                    <Line type="monotone" dataKey="tempValue" stroke="#2563eb" strokeWidth={2} dot={{r: 4}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Action Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Notes Input */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><ClipboardList size={20}/> Clinical Notes</h3>
                    <textarea 
                        className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-32 mb-3"
                        placeholder="Enter daily progress notes..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    ></textarea>
                    <button 
                        onClick={() => {
                            if(note) {
                                addDoctorVisit(selectedPatient.id, note, user?.id || 'doc');
                                setNote('');
                            }
                        }}
                        disabled={!note}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex justify-center items-center gap-2"
                    >
                        <Send size={16} /> Save Visit Note
                    </button>
                    
                    <div className="mt-4 space-y-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase">Recent Notes</h4>
                        {getPatientVisits(selectedPatient.id).slice(0, 3).map(visit => (
                            <div key={visit.id} className="text-sm bg-slate-50 p-3 rounded border border-slate-100">
                                <p className="text-slate-800">{visit.doctorNotes}</p>
                                <p className="text-xs text-slate-400 mt-1">{new Date(visit.visitedOn).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Discharge Control */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><UserCheck size={20}/> Discharge Protocol</h3>
                    
                    <div className={`p-4 rounded-lg border mb-6 ${checkDischargeEligibility(selectedPatient.id) ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                        <div className="flex gap-3">
                            {checkDischargeEligibility(selectedPatient.id) ? <UserCheck className="text-green-600 shrink-0" /> : <AlertTriangle className="text-amber-600 shrink-0" />}
                            <div>
                                <h4 className={`font-bold ${checkDischargeEligibility(selectedPatient.id) ? 'text-green-800' : 'text-amber-800'}`}>
                                    {checkDischargeEligibility(selectedPatient.id) ? 'Criteria Met' : 'Criteria Not Met'}
                                </h4>
                                <p className="text-xs mt-1 text-slate-600">
                                    Patient must be fever-free (&lt;37.5°C) for 3 consecutive days.
                                </p>
                            </div>
                        </div>
                    </div>

                    {!selectedPatient.dischargeApproved ? (
                        <button 
                            onClick={() => approveDischarge(selectedPatient.id)}
                            className={`w-full py-3 rounded-lg font-bold border-2 transition-all ${
                                checkDischargeEligibility(selectedPatient.id) 
                                ? 'border-green-600 text-green-600 hover:bg-green-50' 
                                : 'border-slate-300 text-slate-400 cursor-not-allowed'
                            }`}
                            // Allow override for demo purposes, but in real app would strictly enforce or require override justification
                        >
                            Approve for Discharge
                        </button>
                    ) : (
                         <div className="text-center p-4 bg-green-100 text-green-800 rounded-lg font-bold">
                            Discharge Approved & Pending Admin
                         </div>
                    )}
                </div>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <Activity size={64} className="mb-4 text-slate-300" />
            <p className="text-lg">Select a patient from the rounds list to view details.</p>
          </div>
        )}
      </div>
    </div>
  );
};