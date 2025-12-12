import { useState } from 'react';
import { useSystemState } from '../context/SystemStateContext';
import { Plus, Trash2, Cpu } from 'lucide-react';

export function ProcessManager() {
  const { state, addProcess, removeProcess, updateProcess } = useSystemState();
  const [newProcessName, setNewProcessName] = useState('');

  const handleAddProcess = () => {
    if (newProcessName.trim()) {
      addProcess({
        name: newProcessName.trim(),
        allocation: new Array(state.resources.length).fill(0),
        maximum: new Array(state.resources.length).fill(0),
      });
      setNewProcessName('');
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-slate-100">Processes</h2>
          <p className="text-slate-400">Manage system processes</p>
        </div>
      </div>

      {/* Add Process Form */}
      <div className="bg-slate-800/50 rounded-xl p-4 mb-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-slate-400 block mb-2">Process Name</label>
            <input
              type="text"
              value={newProcessName}
              onChange={(e) => setNewProcessName(e.target.value)}
              placeholder="e.g., P5"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
              onKeyPress={(e) => e.key === 'Enter' && handleAddProcess()}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAddProcess}
              disabled={state.resources.length === 0}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>
        {state.resources.length === 0 && (
          <p className="text-amber-400/80 mt-2">
            Add resources first before creating processes
          </p>
        )}
      </div>

      {/* Process List */}
      <div className="space-y-3">
        {state.processes.map((process) => (
          <div
            key={process.id}
            className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4 group hover:border-purple-500/30 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-purple-400">{process.name}</span>
                </div>
                <div className="text-slate-300">{process.name}</div>
              </div>
              <button
                onClick={() => removeProcess(process.id)}
                className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Allocation & Maximum */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-500 block mb-2">
                  Allocation
                </label>
                <div className="flex gap-2">
                  {process.allocation.map((alloc, index) => (
                    <div key={index} className="flex-1">
                      <div className="text-slate-400 text-center mb-1">
                        {state.resources[index]?.name}
                      </div>
                      <input
                        type="number"
                        value={alloc}
                        onChange={(e) => {
                          const newAllocation = [...process.allocation];
                          newAllocation[index] = parseInt(e.target.value) || 0;
                          updateProcess(process.id, {
                            allocation: newAllocation,
                          });
                        }}
                        min="0"
                        max={process.maximum[index]}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-center focus:outline-none focus:border-purple-500 transition-colors"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-slate-500 block mb-2">
                  Maximum
                </label>
                <div className="flex gap-2">
                  {process.maximum.map((max, index) => (
                    <div key={index} className="flex-1">
                      <div className="text-slate-400 text-center mb-1">
                        {state.resources[index]?.name}
                      </div>
                      <input
                        type="number"
                        value={max}
                        onChange={(e) => {
                          const newMaximum = [...process.maximum];
                          newMaximum[index] = parseInt(e.target.value) || 0;
                          updateProcess(process.id, { maximum: newMaximum });
                        }}
                        min={process.allocation[index]}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-center focus:outline-none focus:border-purple-500 transition-colors"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {state.processes.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          No processes added yet. Add your first process above.
        </div>
      )}
    </div>
  );
}
