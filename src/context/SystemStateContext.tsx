import { createContext, useContext, useState, ReactNode } from 'react';

export interface Resource {
  id: string;
  name: string;
  totalUnits: number;
}

export interface Process {
  id: string;
  name: string;
  allocation: number[];
  maximum: number[];
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  details?: string;
}

interface SystemState {
  resources: Resource[];
  processes: Process[];
  logs: LogEntry[];
  available: number[];
  isRunning: boolean;
}

interface SystemStateContextType {
  state: SystemState;
  addResource: (resource: Omit<Resource, 'id'>) => void;
  removeResource: (id: string) => void;
  updateResource: (id: string, resource: Partial<Resource>) => void;
  addProcess: (process: Omit<Process, 'id'>) => void;
  removeProcess: (id: string) => void;
  updateProcess: (id: string, process: Partial<Process>) => void;
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
  updateAvailable: (available: number[]) => void;
  setIsRunning: (running: boolean) => void;
  resetSystem: () => void;
}

const SystemStateContext = createContext<SystemStateContextType | undefined>(undefined);

export function SystemStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SystemState>({
    resources: [
      { id: 'r1', name: 'R1', totalUnits: 10 },
      { id: 'r2', name: 'R2', totalUnits: 5 },
      { id: 'r3', name: 'R3', totalUnits: 7 },
    ],
    processes: [
      { id: 'p1', name: 'P0', allocation: [0, 1, 0], maximum: [7, 5, 3] },
      { id: 'p2', name: 'P1', allocation: [2, 0, 0], maximum: [3, 2, 2] },
      { id: 'p3', name: 'P2', allocation: [3, 0, 2], maximum: [9, 0, 2] },
      { id: 'p4', name: 'P3', allocation: [2, 1, 1], maximum: [2, 2, 2] },
      { id: 'p5', name: 'P4', allocation: [0, 0, 2], maximum: [4, 3, 3] },
    ],
    logs: [],
    available: [3, 3, 2],
    isRunning: false,
  });

  const addResource = (resource: Omit<Resource, 'id'>) => {
    const id = `r${Date.now()}`;
    setState((prev) => ({
      ...prev,
      resources: [...prev.resources, { ...resource, id }],
      available: [...prev.available, resource.totalUnits],
      processes: prev.processes.map((p) => ({
        ...p,
        allocation: [...p.allocation, 0],
        maximum: [...p.maximum, 0],
      })),
    }));
  };

  const removeResource = (id: string) => {
    const index = state.resources.findIndex((r) => r.id === id);
    if (index === -1) return;
    
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
      available: prev.available.filter((_, i) => i !== index),
      processes: prev.processes.map((p) => ({
        ...p,
        allocation: p.allocation.filter((_, i) => i !== index),
        maximum: p.maximum.filter((_, i) => i !== index),
      })),
    }));
  };

  const updateResource = (id: string, resource: Partial<Resource>) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === id ? { ...r, ...resource } : r)),
    }));
  };

  const addProcess = (process: Omit<Process, 'id'>) => {
    const id = `p${Date.now()}`;
    setState((prev) => ({
      ...prev,
      processes: [...prev.processes, { ...process, id }],
    }));
  };

  const removeProcess = (id: string) => {
    setState((prev) => ({
      ...prev,
      processes: prev.processes.filter((p) => p.id !== id),
    }));
  };

  const updateProcess = (id: string, process: Partial<Process>) => {
    setState((prev) => ({
      ...prev,
      processes: prev.processes.map((p) => (p.id === id ? { ...p, ...process } : p)),
    }));
  };

  const addLog = (log: Omit<LogEntry, 'id' | 'timestamp'>) => {
    const newLog: LogEntry = {
      ...log,
      id: `log${Date.now()}`,
      timestamp: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      logs: [newLog, ...prev.logs].slice(0, 100), // Keep last 100 logs
    }));
  };

  const clearLogs = () => {
    setState((prev) => ({ ...prev, logs: [] }));
  };

  const updateAvailable = (available: number[]) => {
    setState((prev) => ({ ...prev, available }));
  };

  const setIsRunning = (running: boolean) => {
    setState((prev) => ({ ...prev, isRunning: running }));
  };

  const resetSystem = () => {
    setState({
      resources: [
        { id: 'r1', name: 'R1', totalUnits: 10 },
        { id: 'r2', name: 'R2', totalUnits: 5 },
        { id: 'r3', name: 'R3', totalUnits: 7 },
      ],
      processes: [
        { id: 'p1', name: 'P0', allocation: [0, 1, 0], maximum: [7, 5, 3] },
        { id: 'p2', name: 'P1', allocation: [2, 0, 0], maximum: [3, 2, 2] },
        { id: 'p3', name: 'P2', allocation: [3, 0, 2], maximum: [9, 0, 2] },
        { id: 'p4', name: 'P3', allocation: [2, 1, 1], maximum: [2, 2, 2] },
        { id: 'p5', name: 'P4', allocation: [0, 0, 2], maximum: [4, 3, 3] },
      ],
      logs: [],
      available: [3, 3, 2],
      isRunning: false,
    });
  };

  return (
    <SystemStateContext.Provider
      value={{
        state,
        addResource,
        removeResource,
        updateResource,
        addProcess,
        removeProcess,
        updateProcess,
        addLog,
        clearLogs,
        updateAvailable,
        setIsRunning,
        resetSystem,
      }}
    >
      {children}
    </SystemStateContext.Provider>
  );
}

export function useSystemState() {
  const context = useContext(SystemStateContext);
  if (!context) {
    throw new Error('useSystemState must be used within SystemStateProvider');
  }
  return context;
}
