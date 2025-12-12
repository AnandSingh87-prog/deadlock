import { useState } from 'react';
import { useSystemState } from '../context/SystemStateContext';
import { calculateAvailable } from '../algorithms/bankersAlgorithm';
import { detectDeadlock } from '../algorithms/deadlockDetection';
import { processTermination, resourcePreemption, suggestRecovery } from '../algorithms/recoveryStrategies';
import { AlertTriangle, CheckCircle, XCircle, Play, Zap, X } from 'lucide-react';
import { AlgorithmLog } from './AlgorithmLog';
import { WaitForGraph } from './WaitForGraph';

export function DeadlockDetection() {
  const { state, addLog, updateAvailable, removeProcess } = useSystemState();
  const [detectionResult, setDetectionResult] = useState<any>(null);
  const [recoveryPlan, setRecoveryPlan] = useState<any>(null);
  const [recoveryStrategy, setRecoveryStrategy] = useState<'terminate' | 'preempt'>('terminate');

  const runDeadlockDetection = () => {
    if (state.processes.length === 0 || state.resources.length === 0) {
      addLog({
        type: 'error',
        message: 'Cannot run deadlock detection',
        details: 'Add resources and processes first',
      });
      return;
    }

    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    const result = detectDeadlock(state.processes, available);
    setDetectionResult(result);
    setRecoveryPlan(null);

    addLog({
      type: result.hasDeadlock ? 'error' : 'success',
      message: result.hasDeadlock
        ? `DEADLOCK DETECTED - Processes: ${result.deadlockedProcesses.join(', ')}`
        : 'No deadlock detected',
      details: result.steps.join('\n'),
    });

    // Suggest recovery strategy if deadlock detected
    if (result.hasDeadlock) {
      const suggestion = suggestRecovery(
        result.deadlockedProcesses,
        state.processes,
        available,
        state.resources
      );
      setRecoveryStrategy(suggestion.strategy);
      
      addLog({
        type: 'info',
        message: 'Recovery Strategy Suggested',
        details: `Recommended: ${suggestion.strategy.toUpperCase()} - ${suggestion.reason}`,
      });
    }
  };

  const executeRecovery = () => {
    if (!detectionResult || !detectionResult.hasDeadlock) return;

    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    let plan;
    if (recoveryStrategy === 'terminate') {
      plan = processTermination(
        detectionResult.deadlockedProcesses,
        state.processes,
        available,
        state.resources
      );
    } else {
      plan = resourcePreemption(
        detectionResult.deadlockedProcesses,
        state.processes,
        available,
        state.resources
      );
    }

    setRecoveryPlan(plan);

    addLog({
      type: plan.success ? 'success' : 'error',
      message: plan.success ? 'Recovery executed successfully' : 'Recovery failed',
      details: plan.steps.join('\n'),
    });

    // Apply recovery actions
    if (plan.success) {
      updateAvailable(plan.newAvailable);
      
      // Remove terminated processes
      plan.actions.forEach((action) => {
        if (action.type === 'terminate') {
          const process = state.processes.find((p) => p.name === action.processName);
          if (process) {
            removeProcess(process.id);
          }
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Detection Section */}
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-slate-100">Deadlock Detection</h2>
            <p className="text-slate-400">Detect cycles in Wait-For Graph</p>
          </div>
          <button
            onClick={runDeadlockDetection}
            className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all"
          >
            <Play className="w-4 h-4" />
            Detect Deadlock
          </button>
        </div>

        {detectionResult && (
          <div
            className={`rounded-xl p-6 border-2 ${
              detectionResult.hasDeadlock
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-emerald-500/10 border-emerald-500/30'
            }`}
          >
            <div className="flex items-start gap-4">
              {detectionResult.hasDeadlock ? (
                <XCircle className="w-8 h-8 text-red-400 flex-shrink-0" />
              ) : (
                <CheckCircle className="w-8 h-8 text-emerald-400 flex-shrink-0" />
              )}
              <div className="flex-1">
                <h3
                  className={`mb-2 ${
                    detectionResult.hasDeadlock ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {detectionResult.hasDeadlock ? 'DEADLOCK DETECTED' : 'No Deadlock'}
                </h3>
                {detectionResult.hasDeadlock ? (
                  <div className="space-y-3">
                    <p className="text-slate-300">
                      Found {detectionResult.cycles.length} cycle(s) in the Wait-For Graph
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-slate-400">Deadlocked processes:</span>
                      {detectionResult.deadlockedProcesses.map((proc: string) => (
                        <div
                          key={proc}
                          className="bg-red-500/20 text-red-400 px-3 py-1 rounded-lg"
                        >
                          {proc}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400">
                    No circular wait conditions detected. System is deadlock-free.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wait-For Graph Visualization */}
      {detectionResult && <WaitForGraph detectionResult={detectionResult} />}

      {/* Recovery Section */}
      {detectionResult && detectionResult.hasDeadlock && (
        <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-slate-100">Deadlock Recovery</h2>
              <p className="text-slate-400">Select and execute recovery strategy</p>
            </div>
            <button
              onClick={executeRecovery}
              className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all"
            >
              <Zap className="w-4 h-4" />
              Execute Recovery
            </button>
          </div>

          {/* Strategy Selection */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setRecoveryStrategy('terminate')}
              className={`p-6 rounded-xl border-2 transition-all text-left ${
                recoveryStrategy === 'terminate'
                  ? 'bg-red-500/10 border-red-500 shadow-lg shadow-red-500/20'
                  : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <X className="w-6 h-6 text-red-400" />
                <h3 className="text-slate-100">Process Termination</h3>
              </div>
              <p className="text-slate-400">
                Terminate deadlocked processes to free resources. Complete loss of work
                for terminated processes.
              </p>
            </button>

            <button
              onClick={() => setRecoveryStrategy('preempt')}
              className={`p-6 rounded-xl border-2 transition-all text-left ${
                recoveryStrategy === 'preempt'
                  ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <Zap className="w-6 h-6 text-amber-400" />
                <h3 className="text-slate-100">Resource Preemption</h3>
              </div>
              <p className="text-slate-400">
                Preempt resources from selected process and rollback. Process can be
                restarted later.
              </p>
            </button>
          </div>

          {/* Recovery Plan */}
          {recoveryPlan && (
            <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
              <h3 className="text-slate-300 mb-4">Recovery Plan Executed</h3>
              <div className="space-y-3">
                {recoveryPlan.actions.map((action: any, index: number) => (
                  <div
                    key={index}
                    className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/30"
                  >
                    <div className="flex items-start gap-3">
                      {action.type === 'terminate' ? (
                        <X className="w-5 h-5 text-red-400 flex-shrink-0" />
                      ) : (
                        <Zap className="w-5 h-5 text-amber-400 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <div className="text-slate-100 mb-1">
                          {action.type === 'terminate' ? 'Terminated' : 'Preempted'}{' '}
                          {action.processName}
                        </div>
                        <div className="text-slate-400">{action.reason}</div>
                        {action.resourcesReleased && (
                          <div className="text-slate-500 mt-2">
                            Resources released: [{action.resourcesReleased.join(', ')}]
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">New Available Resources:</span>
                  <div className="flex gap-4">
                    {recoveryPlan.newAvailable.map((val: number, index: number) => (
                      <div key={index} className="text-center">
                        <div className="text-slate-500">{state.resources[index]?.name}</div>
                        <div className="text-emerald-400">{val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Algorithm Log */}
      <AlgorithmLog />
    </div>
  );
}