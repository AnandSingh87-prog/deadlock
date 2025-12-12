import { useSystemState } from '../context/SystemStateContext';
import { FileText, Trash2, Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export function AlgorithmLog() {
  const { state, clearLogs } = useSystemState();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-500/10 border-emerald-500/30';
      case 'warning':
        return 'bg-amber-500/10 border-amber-500/30';
      case 'error':
        return 'bg-red-500/10 border-red-500/30';
      default:
        return 'bg-blue-500/10 border-blue-500/30';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-slate-100">Algorithm Execution Log</h2>
          <p className="text-slate-400">Step-by-step algorithm execution details</p>
        </div>
        {state.logs.length > 0 && (
          <button
            onClick={clearLogs}
            className="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>

      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {state.logs.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            No logs yet. Run an algorithm to see execution details here.
          </div>
        ) : (
          state.logs.map((log) => (
            <div
              key={log.id}
              className={`rounded-xl p-4 border ${getBackgroundColor(log.type)}`}
            >
              <div className="flex items-start gap-4">
                {getIcon(log.type)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="text-slate-100">{log.message}</div>
                    <div className="text-slate-500 whitespace-nowrap">
                      {formatTimestamp(log.timestamp)}
                    </div>
                  </div>
                  {log.details && (
                    <div className="bg-slate-900/50 rounded-lg p-3 mt-2">
                      <pre className="text-slate-300 overflow-x-auto whitespace-pre-wrap break-words">
                        {log.details}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
