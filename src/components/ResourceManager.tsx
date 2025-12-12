import { useState } from 'react';
import { useSystemState } from '../context/SystemStateContext';
import { Plus, Trash2, Database } from 'lucide-react';

export function ResourceManager() {
  const { state, addResource, removeResource, updateResource } = useSystemState();
  const [newResourceName, setNewResourceName] = useState('');
  const [newResourceUnits, setNewResourceUnits] = useState(10);

  const handleAddResource = () => {
    if (newResourceName.trim()) {
      addResource({
        name: newResourceName.trim(),
        totalUnits: newResourceUnits,
      });
      setNewResourceName('');
      setNewResourceUnits(10);
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
          <Database className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-slate-100">Resource Types</h2>
          <p className="text-slate-400">Manage system resources</p>
        </div>
      </div>

      {/* Add Resource Form */}
      <div className="bg-slate-800/50 rounded-xl p-4 mb-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-slate-400 block mb-2">Resource Name</label>
            <input
              type="text"
              value={newResourceName}
              onChange={(e) => setNewResourceName(e.target.value)}
              placeholder="e.g., R4"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              onKeyPress={(e) => e.key === 'Enter' && handleAddResource()}
            />
          </div>
          <div className="w-32">
            <label className="text-slate-400 block mb-2">Total Units</label>
            <input
              type="number"
              value={newResourceUnits}
              onChange={(e) => setNewResourceUnits(parseInt(e.target.value) || 0)}
              min="1"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAddResource}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Resource List */}
      <div className="space-y-2">
        {state.resources.map((resource, index) => (
          <div
            key={resource.id}
            className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4 flex items-center justify-between group hover:border-emerald-500/30 transition-colors"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                <span className="text-emerald-400">{resource.name}</span>
              </div>
              <div className="flex-1">
                <div className="text-slate-300">{resource.name}</div>
                <div className="text-slate-500">Total: {resource.totalUnits} units</div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={resource.totalUnits}
                  onChange={(e) =>
                    updateResource(resource.id, {
                      totalUnits: parseInt(e.target.value) || 0,
                    })
                  }
                  min="1"
                  className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <span className="text-slate-500">units</span>
              </div>
            </div>
            <button
              onClick={() => removeResource(resource.id)}
              className="ml-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {state.resources.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          No resources added yet. Add your first resource above.
        </div>
      )}
    </div>
  );
}
