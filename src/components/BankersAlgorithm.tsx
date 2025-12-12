import { useState } from 'react';
import { useSystemState } from '../context/SystemStateContext';
import { checkSafety, requestResources, calculateAvailable } from '../algorithms/bankersAlgorithm';
import { Shield, CheckCircle, XCircle, Play, ArrowRight } from 'lucide-react';
import { AlgorithmLog } from './AlgorithmLog';

export function BankersAlgorithm() {
  const { state, addLog, updateProcess, updateAvailable } = useSystemState();
  const [safetyResult, setSafetyResult] = useState<any>(null);
  const [selectedProcess, setSelectedProcess] = useState('');
  const [requestValues, setRequestValues] = useState<number[]>([]);
  const [requestResult, setRequestResult] = useState<any>(null);

  const runSafetyCheck = () => {
    if (state.processes.length === 0 || state.resources.length === 0) {
      addLog({
        type: 'error',
        message: 'Cannot run safety check',
        details: 'Add resources and processes first',
      });
      return;
    }

    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    const result = checkSafety(state.processes, available, state.resources);
    setSafetyResult(result);

    addLog({
      type: result.isSafe ? 'success' : 'warning',
      message: result.isSafe
        ? `System is SAFE - Safe sequence: ${result.safeSequence.join(' → ')}`
        : 'System is UNSAFE - Deadlock possible',
      details: result.steps.join('\n'),
    });
  };

  const handleRequestResources = () => {
    if (!selectedProcess || requestValues.length === 0) {
      addLog({
        type: 'error',
        message: 'Invalid request',
        details: 'Select a process and enter request values',
      });
      return;
    }

    const processIndex = state.processes.findIndex((p) => p.id === selectedProcess);
    if (processIndex === -1) return;

    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    const result = requestResources(
      processIndex,
      requestValues,
      state.processes,
      available,
      state.resources
    );

    setRequestResult(result);

    if (result.approved) {
      // Update the process allocation and available resources
      const process = state.processes[processIndex];
      const newAllocation = process.allocation.map((a, i) => a + requestValues[i]);
      updateProcess(process.id, { allocation: newAllocation });

      const newAvailable = available.map((a, i) => a - requestValues[i]);
      updateAvailable(newAvailable);

      addLog({
        type: 'success',
        message: `Request APPROVED for ${process.name}`,
        details: result.safetyCheck?.steps.join('\n') || result.reason,
      });
    } else {
      addLog({
        type: 'error',
        message: `Request DENIED for ${state.processes[processIndex].name}`,
        details: result.reason,
      });
    }
  };

  const available = calculateAvailable(
    state.resources.map((r) => r.totalUnits),
    state.processes
  );

  return (
    <div className="space-y-6">
      {/* Safety Check Section */}
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-slate-100">Safety Algorithm</h2>
            <p className="text-slate-400">Check if the system is in a safe state</p>
          </div>
          <button
            onClick={runSafetyCheck}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all"
          >
            <Play className="w-4 h-4" />
            Run Safety Check
          </button>
        </div>

        {safetyResult && (
          <div
            className={`rounded-xl p-6 border-2 ${
              safetyResult.isSafe
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <div className="flex items-start gap-4">
              {safetyResult.isSafe ? (
                <CheckCircle className="w-8 h-8 text-emerald-400 flex-shrink-0" />
              ) : (
                <XCircle className="w-8 h-8 text-red-400 flex-shrink-0" />
              )}
              <div className="flex-1">
                <h3
                  className={`mb-2 ${
                    safetyResult.isSafe ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {safetyResult.isSafe ? 'System is SAFE' : 'System is UNSAFE'}
                </h3>
                {safetyResult.isSafe && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-slate-300">Safe Sequence:</span>
                    {safetyResult.safeSequence.map((proc: string, index: number) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-lg">
                          {proc}
                        </div>
                        {index < safetyResult.safeSequence.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {!safetyResult.isSafe && (
                  <p className="text-slate-400">
                    The system may enter a deadlock state. No safe sequence exists.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resource Request Section */}
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <ArrowRight className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-slate-100">Resource Request Algorithm</h2>
            <p className="text-slate-400">Request resources for a process</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Request Form */}
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
            <label className="text-slate-300 block mb-3">Select Process</label>
            <select
              value={selectedProcess}
              onChange={(e) => {
                setSelectedProcess(e.target.value);
                setRequestValues(new Array(state.resources.length).fill(0));
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-blue-500 transition-colors mb-4"
            >
              <option value="">Choose a process</option>
              {state.processes.map((process) => (
                <option key={process.id} value={process.id}>
                  {process.name}
                </option>
              ))}
            </select>

            {selectedProcess && (
              <>
                <label className="text-slate-300 block mb-3">Request Vector</label>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {state.resources.map((resource, index) => (
                    <div key={resource.id}>
                      <label className="text-slate-400 block mb-2 text-center">
                        {resource.name}
                      </label>
                      <input
                        type="number"
                        value={requestValues[index] || 0}
                        onChange={(e) => {
                          const newValues = [...requestValues];
                          newValues[index] = parseInt(e.target.value) || 0;
                          setRequestValues(newValues);
                        }}
                        min="0"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-center focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleRequestResources}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
                >
                  <Play className="w-4 h-4" />
                  Request Resources
                </button>
              </>
            )}
          </div>

          {/* Current State */}
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
            <h3 className="text-slate-300 mb-4">Current Available Resources</h3>
            <div className="space-y-3">
              {state.resources.map((resource, index) => (
                <div key={resource.id} className="flex items-center justify-between">
                  <span className="text-slate-400">{resource.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        style={{
                          width: `${(available[index] / resource.totalUnits) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-slate-100 w-16 text-right">
                      {available[index]} / {resource.totalUnits}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {requestResult && (
          <div
            className={`mt-6 rounded-xl p-6 border-2 ${
              requestResult.approved
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <div className="flex items-start gap-4">
              {requestResult.approved ? (
                <CheckCircle className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
              )}
              <div>
                <h3
                  className={`mb-1 ${
                    requestResult.approved ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  Request {requestResult.approved ? 'Approved' : 'Denied'}
                </h3>
                <p className="text-slate-300">{requestResult.reason}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Algorithm Log */}
      <AlgorithmLog />
    </div>
  );
}
