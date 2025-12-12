import { useSystemState } from '../context/SystemStateContext';
import { calculateNeed, calculateAvailable } from '../algorithms/bankersAlgorithm';
import { Table, TrendingUp } from 'lucide-react';

export function AllocationMatrix() {
  const { state } = useSystemState();

  if (state.processes.length === 0 || state.resources.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-8">
        <div className="text-center text-slate-500">
          Add resources and processes to view the allocation matrix
        </div>
      </div>
    );
  }

  const need = calculateNeed(state.processes);
  const available = calculateAvailable(
    state.resources.map((r) => r.totalUnits),
    state.processes
  );

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center">
          <Table className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-slate-100">System State Matrices</h2>
          <p className="text-slate-400">Current allocation, maximum, and need</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Allocation Matrix */}
        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
          <h3 className="text-slate-300 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            Allocation
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-slate-400 px-3 py-2 text-left">Process</th>
                  {state.resources.map((resource) => (
                    <th
                      key={resource.id}
                      className="text-slate-400 px-3 py-2 text-center"
                    >
                      {resource.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.processes.map((process) => (
                  <tr
                    key={process.id}
                    className="border-b border-slate-700/30 hover:bg-slate-700/20"
                  >
                    <td className="text-slate-300 px-3 py-2">{process.name}</td>
                    {process.allocation.map((alloc, index) => (
                      <td
                        key={index}
                        className="text-slate-100 px-3 py-2 text-center"
                      >
                        {alloc}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Maximum Matrix */}
        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
          <h3 className="text-slate-300 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            Maximum
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-slate-400 px-3 py-2 text-left">Process</th>
                  {state.resources.map((resource) => (
                    <th
                      key={resource.id}
                      className="text-slate-400 px-3 py-2 text-center"
                    >
                      {resource.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.processes.map((process) => (
                  <tr
                    key={process.id}
                    className="border-b border-slate-700/30 hover:bg-slate-700/20"
                  >
                    <td className="text-slate-300 px-3 py-2">{process.name}</td>
                    {process.maximum.map((max, index) => (
                      <td
                        key={index}
                        className="text-slate-100 px-3 py-2 text-center"
                      >
                        {max}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Need Matrix */}
        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
          <h3 className="text-slate-300 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
            Need (Max - Allocation)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-slate-400 px-3 py-2 text-left">Process</th>
                  {state.resources.map((resource) => (
                    <th
                      key={resource.id}
                      className="text-slate-400 px-3 py-2 text-center"
                    >
                      {resource.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.processes.map((process, pIndex) => (
                  <tr
                    key={process.id}
                    className="border-b border-slate-700/30 hover:bg-slate-700/20"
                  >
                    <td className="text-slate-300 px-3 py-2">{process.name}</td>
                    {need[pIndex].map((n, index) => (
                      <td
                        key={index}
                        className="text-slate-100 px-3 py-2 text-center"
                      >
                        {n}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Available Resources */}
      <div className="mt-6 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <h3 className="text-slate-300">Available Resources</h3>
          </div>
          <div className="flex gap-4">
            {state.resources.map((resource, index) => (
              <div key={resource.id} className="text-center">
                <div className="text-slate-400">{resource.name}</div>
                <div className="text-cyan-400">{available[index]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
