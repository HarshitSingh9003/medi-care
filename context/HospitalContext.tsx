import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Patient, TemperatureRecord, DoctorVisit, PatientStatus } from '../types';

interface HospitalContextType {
  patients: Patient[];
  temperatures: TemperatureRecord[];
  visits: DoctorVisit[];
  addPatient: (data: Omit<Patient, 'id' | 'status' | 'dischargeApproved' | 'dischargeReady'>) => void;
  addTemperature: (patientId: string, tempValue: number, nurseName: string) => void;
  addDoctorVisit: (patientId: string, notes: string, doctorId: string) => void;
  approveDischarge: (patientId: string) => void;
  finalizeDischarge: (patientId: string) => void;
  getPatientTemperatures: (patientId: string) => TemperatureRecord[];
  getPatientVisits: (patientId: string) => DoctorVisit[];
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

const TOTAL_BEDS = 74;

// Helper to generate some fake data
const generateMockData = () => {
  const now = new Date();
  const mockPatients: Patient[] = [
    { id: 'p1', name: 'John Doe', age: 45, bedNumber: 1, admissionDate: new Date(now.getTime() - 5 * 86400000).toISOString(), initialCondition: 'High Fever, Cough', status: 'Active', dischargeApproved: false, dischargeReady: false },
    { id: 'p2', name: 'Jane Smith', age: 32, bedNumber: 2, admissionDate: new Date(now.getTime() - 2 * 86400000).toISOString(), initialCondition: 'Mild Symptoms', status: 'Active', dischargeApproved: false, dischargeReady: false },
    { id: 'p3', name: 'Robert Brown', age: 60, bedNumber: 3, admissionDate: new Date(now.getTime() - 10 * 86400000).toISOString(), initialCondition: 'Respiratory Distress', status: 'Active', dischargeApproved: true, dischargeReady: true },
  ];

  // Generate some temps for P1 (Recovering)
  const mockTemps: TemperatureRecord[] = [];
  for(let i=0; i<5; i++) {
    mockTemps.push({
      id: `t1-${i}`, patientId: 'p1', tempValue: 38.5 - (i * 0.5), timestamp: new Date(now.getTime() - (5-i)*86400000).toISOString(), recordedBy: 'Sarah Nurse'
    });
  }
   // Generate some temps for P3 (Stable for discharge)
   for(let i=0; i<5; i++) {
    mockTemps.push({
      id: `t3-${i}`, patientId: 'p3', tempValue: 36.8, timestamp: new Date(now.getTime() - (5-i)*86400000).toISOString(), recordedBy: 'Sarah Nurse'
    });
  }

  return { mockPatients, mockTemps };
};

export const HospitalProvider = ({ children }: { children: ReactNode }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [temperatures, setTemperatures] = useState<TemperatureRecord[]>([]);
  const [visits, setVisits] = useState<DoctorVisit[]>([]);

  // Load initial mock data
  useEffect(() => {
    const { mockPatients, mockTemps } = generateMockData();
    setPatients(mockPatients);
    setTemperatures(mockTemps);
  }, []);

  const addPatient = (data: Omit<Patient, 'id' | 'status' | 'dischargeApproved' | 'dischargeReady'>) => {
    const newPatient: Patient = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Active',
      dischargeApproved: false,
      dischargeReady: false
    };
    setPatients(prev => [...prev, newPatient]);
  };

  const addTemperature = (patientId: string, tempValue: number, nurseName: string) => {
    const newTemp: TemperatureRecord = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      tempValue,
      timestamp: new Date().toISOString(),
      recordedBy: nurseName
    };
    setTemperatures(prev => [...prev, newTemp]);
  };

  const addDoctorVisit = (patientId: string, notes: string, doctorId: string) => {
    const newVisit: DoctorVisit = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      doctorNotes: notes,
      visitedOn: new Date().toISOString(),
      doctorId
    };
    setVisits(prev => [...prev, newVisit]);
  };

  const approveDischarge = (patientId: string) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId ? { ...p, dischargeApproved: true, dischargeReady: true } : p
    ));
  };

  const finalizeDischarge = (patientId: string) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId ? { ...p, status: 'Discharged' as PatientStatus, bedNumber: null, dischargeReady: false } : p
    ));
  };

  const getPatientTemperatures = (patientId: string) => {
    return temperatures.filter(t => t.patientId === patientId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const getPatientVisits = (patientId: string) => {
    return visits.filter(v => v.patientId === patientId).sort((a, b) => new Date(b.visitedOn).getTime() - new Date(a.visitedOn).getTime());
  };

  return (
    <HospitalContext.Provider value={{
      patients,
      temperatures,
      visits,
      addPatient,
      addTemperature,
      addDoctorVisit,
      approveDischarge,
      finalizeDischarge,
      getPatientTemperatures,
      getPatientVisits
    }}>
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospitalData = () => {
  const context = useContext(HospitalContext);
  if (!context) throw new Error("useHospitalData must be used within a HospitalProvider");
  return context;
};