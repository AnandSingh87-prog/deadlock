import { useState, useEffect } from 'react';
import { useSystemState } from '../context/SystemStateContext';
import { checkSafety, calculateAvailable } from '../algorithms/bankersAlgorithm';
import { detectDeadlock } from '../algorithms/deadlockDetection';
import { Play, Pause, RotateCcw, SkipForward, Activity } from 'lucide-react';
import { AlgorithmLog } from './AlgorithmLog';

export function SimulationControls() {
  const { state, addLog, updateProcess, updateAvailable, setIsRunning, resetSystem } = useSystemState();
  const [currentStep, setCurrentStep] = useState(0);
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(1000);
  const [simulationHistory, setSimulationHistory] = useState<any[]>([]);

  useEffect(() => {
    if (isAutoRunning && currentStep < simulationHistory.length) {
      const timer = setTimeout(() => {
        executeStep();
      }, simulationSpeed);
      return () => clearTimeout(timer);
    } else if (isAutoRunning && currentStep >= simulationHistory.length) {
      setIsAutoRunning(false);
      addLog({
        type: 'info',
        message: 'Simulation completed',
        details: `Executed ${currentStep} steps`,
      });
    }
  }, [isAutoRunning, currentStep, simulationSpeed]);

  const generateSimulation = () => {
    if (state.processes.length === 0 || state.resources.length === 0) {
      addLog({
        type: 'error',
        message: 'Cannot generate simulation',
        details: 'Add resources and processes first',
      });
      return;
    }

    // Generate a sequence of random resource requests
    const steps: any[] = [];
    const numSteps = Math.min(10, state.processes.length * 3);

    for (let i = 0; i < numSteps; i++) {
      const processIndex = Math.floor(Math.random() * state.processes.length);
      const process = state.processes[processIndex];
      
      // Generate random request within need
      const need = process.maximum.map((max, j) => max - process.allocation[j]);
      const request = need.map((n) => (n > 0 ? Math.floor(Math.random() * (n + 1)) : 0));

      steps.push({
        type: 'request',
        processIndex,
        processName: process.name,
        request,
      });
    }

    setSimulationHistory(steps);
    setCurrentStep(0);
    setIsAutoRunning(false);

    addLog({
      type: 'info',
      message: 'Simulation generated',
      details: `Created ${steps.length} steps`,
    });
  };

  const executeStep = () => {
    if (currentStep >= simulationHistory.length) return;

    const step = simulationHistory[currentStep];
    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    if (step.type === 'request') {
      const process = state.processes[step.processIndex];
      const requestSum = step.request.reduce((sum: number, val: number) => sum + val, 0);

      if (requestSum === 0) {
        addLog({
          type: 'info',
          message: `Step ${currentStep + 1}: ${step.processName} - No resources needed`,
        });
        setCurrentStep((prev) => prev + 1);
        return;
      }

      // Check if request can be granted
      const canGrant = step.request.every((req: number, i: number) => req <= available[i]);

      if (canGrant) {
        // Simulate granting the request
        const newAllocation = process.allocation.map((a, i) => a + step.request[i]);
        const newAvailable = available.map((a, i) => a - step.request[i]);

        // Check if it leads to safe state
        const newProcesses = state.processes.map((p, i) => {
          if (i === step.processIndex) {
            return { ...p, allocation: newAllocation };
          }
          return p;
        });

        const safetyCheck = checkSafety(newProcesses, newAvailable, state.resources);

        if (safetyCheck.isSafe) {
          updateProcess(process.id, { allocation: newAllocation });
          updateAvailable(newAvailable);

          addLog({
            type: 'success',
            message: `Step ${currentStep + 1}: ${step.processName} request GRANTED [${step.request.join(', ')}]`,
            details: `Safe sequence: ${safetyCheck.safeSequence.join(' → ')}`,
          });
        } else {
          addLog({
            type: 'warning',
            message: `Step ${currentStep + 1}: ${step.processName} request DENIED [${step.request.join(', ')}]`,
            details: 'Would lead to unsafe state',
          });
        }
      } else {
        addLog({
          type: 'warning',
          message: `Step ${currentStep + 1}: ${step.processName} request DENIED [${step.request.join(', ')}]`,
          details: 'Insufficient resources available',
        });
      }
    }

    setCurrentStep((prev) => prev + 1);
  };

  const toggleAutoRun = () => {
    if (simulationHistory.length === 0) {
      generateSimulation();
    }
    setIsAutoRunning(!isAutoRunning);
    setIsRunning(!isAutoRunning);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsAutoRunning(false);
    setSimulationHistory([]);
    setIsRunning(false);
    resetSystem();
    addLog({
      type: 'info',
      message: 'System reset to initial state',
    });
  };

  const runFullAnalysis = () => {
    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    // Run safety check
    const safetyResult = checkSafety(state.processes, available, state.resources);
    addLog({
      type: safetyResult.isSafe ? 'success' : 'warning',
      message: `Safety Check: ${safetyResult.isSafe ? 'SAFE' : 'UNSAFE'}`,
      details: safetyResult.steps.join('\n'),
    });

    // Run deadlock detection
    const deadlockResult = detectDeadlock(state.processes, available);
    addLog({
      type: deadlockResult.hasDeadlock ? 'error' : 'success',
      message: `Deadlock Detection: ${deadlockResult.hasDeadlock ? 'DEADLOCK' : 'NO DEADLOCK'}`,
      details: deadlockResult.steps.join('\n'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-slate-100">Simulation Controls</h2>
            <p className="text-slate-400">Run automated resource request simulations</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Simulation Controls */}
          <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
            <h3 className="text-slate-300 mb-4">Simulation</h3>
            
            <div className="space-y-3 mb-6">
              <div>
                <label className="text-slate-400 block mb-2">Speed (ms per step)</label>
                <input
                  type="range"
                  min="100"
                  max="3000"
                  step="100"
                  value={simulationSpeed}
                  onChange={(e) => setSimulationSpeed(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="text-center text-slate-400 mt-1">{simulationSpeed}ms</div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-400">Progress:</span>
                <span className="text-slate-100">
                  {currentStep} / {simulationHistory.length} steps
                </span>
              </div>

              {simulationHistory.length > 0 && (
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                    style={{
                      width: `${(currentStep / simulationHistory.length) * 100}%`,
                    }}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={generateSimulation}
                disabled={isAutoRunning}
                className="bg-slate-700 hover:bg-slate-600 text-slate-100 px-4 py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                Generate
              </button>

              <button
                onClick={executeStep}
                disabled={isAutoRunning || currentStep >= simulationHistory.length || simulationHistory.length === 0}
                className="bg-slate-700 hover:bg-slate-600 text-slate-100 px-4 py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SkipForward className="w-4 h-4" />
                Step
              </button>

              <button
                onClick={toggleAutoRun}
                disabled={simulationHistory.length === 0 && !isAutoRunning}
                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-4 py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAutoRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Auto Run
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                disabled={isAutoRunning}
                className="bg-slate-700 hover:bg-slate-600 text-slate-100 px-4 py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>

          {/* Analysis */}
          <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
            <h3 className="text-slate-300 mb-4">System Analysis</h3>
            
            <p className="text-slate-400 mb-6">
              Run complete analysis including safety check and deadlock detection on the
              current system state.
            </p>

            <button
              onClick={runFullAnalysis}
              disabled={isAutoRunning || state.processes.length === 0}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4" />
              Run Full Analysis
            </button>

            {state.processes.length > 0 && (
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Processes:</span>
                  <span className="text-slate-100">{state.processes.length}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Resources:</span>
                  <span className="text-slate-100">{state.resources.length}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Total Allocations:</span>
                  <span className="text-slate-100">
                    {state.processes.reduce(
                      (sum, p) => sum + p.allocation.reduce((s, a) => s + a, 0),
                      0
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Current Step Details */}
      {simulationHistory.length > 0 && currentStep > 0 && (
        <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
          <h3 className="text-slate-300 mb-4">Current Step Details</h3>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
            <div className="text-slate-100">
              Step {currentStep}: {simulationHistory[currentStep - 1]?.processName}
            </div>
            <div className="text-slate-400">
              Request: [{simulationHistory[currentStep - 1]?.request.join(', ')}]
            </div>
          </div>
        </div>
      )}

      {/* Algorithm Log */}
      <AlgorithmLog />
    </div>
  );
}
