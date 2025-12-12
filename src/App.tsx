import { useState } from 'react';
import { ProcessManager } from './components/ProcessManager';
import { ResourceManager } from './components/ResourceManager';
import { AllocationMatrix } from './components/AllocationMatrix';
import { BankersAlgorithm } from './components/BankersAlgorithm';
import { DeadlockDetection } from './components/DeadlockDetection';
import { SimulationControls } from './components/SimulationControls';
import { AlgorithmLog } from './components/AlgorithmLog';
import { SystemStateProvider } from './context/SystemStateContext';
import { Activity, Shield, AlertTriangle, Play } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'setup' | 'bankers' | 'detection' | 'simulation'>('setup');

  const tabs = [
    { id: 'setup', label: 'System Setup', icon: Activity },
    { id: 'bankers', label: "Banker's Algorithm", icon: Shield },
    { id: 'detection', label: 'Deadlock Detection', icon: AlertTriangle },
    { id: 'simulation', label: 'Simulation', icon: Play },
  ];

  return (
    <SystemStateProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="container mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  Deadlock Prevention & Recovery Toolkit
                </h1>
                <p className="text-slate-400 mt-1">Operating System Resource Management Simulator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-800 bg-slate-900/30 backdrop-blur-lg sticky top-[100px] z-40">
          <div className="container mx-auto px-6">
            <div className="flex gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      flex items-center gap-2 px-6 py-4 relative transition-all
                      ${isActive 
                        ? 'text-cyan-400' 
                        : 'text-slate-400 hover:text-slate-300'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="container mx-auto px-6 py-8">
          {activeTab === 'setup' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <ResourceManager />
                <ProcessManager />
              </div>
              <AllocationMatrix />
            </div>
          )}

          {activeTab === 'bankers' && (
            <div className="space-y-6">
              <BankersAlgorithm />
            </div>
          )}

          {activeTab === 'detection' && (
            <div className="space-y-6">
              <DeadlockDetection />
            </div>
          )}

          {activeTab === 'simulation' && (
            <div className="space-y-6">
              <SimulationControls />
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800 bg-slate-900/30 mt-16">
          <div className="container mx-auto px-6 py-6">
            <p className="text-slate-500 text-center">
              Built with React & TypeScript • Operating Systems Simulator
            </p>
          </div>
        </footer>
      </div>
    </SystemStateProvider>
  );
}
