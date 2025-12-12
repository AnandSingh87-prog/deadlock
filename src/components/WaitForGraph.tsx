import { useEffect, useRef } from 'react';
import { useSystemState } from '../context/SystemStateContext';
import { buildWaitForGraph } from '../algorithms/deadlockDetection';
import { calculateAvailable } from '../algorithms/bankersAlgorithm';
import { Network } from 'lucide-react';

interface WaitForGraphProps {
  detectionResult: any;
}

export function WaitForGraph({ detectionResult }: WaitForGraphProps) {
  const { state } = useSystemState();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !detectionResult) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = 400;
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const available = calculateAvailable(
      state.resources.map((r) => r.totalUnits),
      state.processes
    );

    const edges = buildWaitForGraph(state.processes, available);

    // Get unique processes
    const processNames = new Set<string>();
    edges.forEach((edge) => {
      processNames.add(edge.from);
      processNames.add(edge.to);
    });

    const processes = Array.from(processNames);
    const n = processes.length;

    if (n === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No waiting relationships', canvas.width / 2, canvas.height / 2);
      return;
    }

    // Calculate positions in a circle
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 3;

    const positions: { [key: string]: { x: number; y: number } } = {};
    processes.forEach((proc, i) => {
      const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
      positions[proc] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });

    // Check if edge is part of a cycle
    const isCycleEdge = (from: string, to: string) => {
      return detectionResult.cycles.some((cycle: any) =>
        cycle.edges.some((e: any) => e.from === from && e.to === to)
      );
    };

    // Draw edges
    edges.forEach((edge) => {
      const fromPos = positions[edge.from];
      const toPos = positions[edge.to];
      const isCycle = isCycleEdge(edge.from, edge.to);

      // Draw arrow
      ctx.strokeStyle = isCycle ? '#ef4444' : '#64748b';
      ctx.lineWidth = isCycle ? 3 : 2;
      ctx.beginPath();

      // Calculate arrow points
      const dx = toPos.x - fromPos.x;
      const dy = toPos.y - fromPos.y;
      const angle = Math.atan2(dy, dx);
      const length = Math.sqrt(dx * dx + dy * dy);

      // Start from edge of source node
      const startX = fromPos.x + (30 * dx) / length;
      const startY = fromPos.y + (30 * dy) / length;
      // End at edge of target node
      const endX = toPos.x - (40 * dx) / length;
      const endY = toPos.y - (40 * dy) / length;

      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Draw arrowhead
      const arrowSize = 12;
      ctx.fillStyle = isCycle ? '#ef4444' : '#64748b';
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - arrowSize * Math.cos(angle - Math.PI / 6),
        endY - arrowSize * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        endX - arrowSize * Math.cos(angle + Math.PI / 6),
        endY - arrowSize * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
    });

    // Draw nodes
    processes.forEach((proc) => {
      const pos = positions[proc];
      const isDeadlocked = detectionResult.deadlockedProcesses.includes(proc);

      // Draw circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 30, 0, 2 * Math.PI);
      ctx.fillStyle = isDeadlocked ? '#7f1d1d' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = isDeadlocked ? '#ef4444' : '#475569';
      ctx.lineWidth = isDeadlocked ? 3 : 2;
      ctx.stroke();

      // Draw process name
      ctx.fillStyle = isDeadlocked ? '#fca5a5' : '#e2e8f0';
      ctx.font = '16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(proc, pos.x, pos.y);
    });
  }, [detectionResult, state.processes, state.resources]);

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center">
          <Network className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-slate-100">Wait-For Graph</h2>
          <p className="text-slate-400">Visual representation of process dependencies</p>
        </div>
      </div>

      <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
        <canvas ref={canvasRef} className="w-full" />
      </div>

      <div className="mt-4 flex items-center justify-center gap-6 text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-slate-700 border-2 border-slate-500" />
          <span>Safe Process</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-red-900 border-2 border-red-500" />
          <span>Deadlocked Process</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-0.5 bg-slate-500" />
          <span>Wait Edge</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-0.5 bg-red-500" />
          <span>Cycle Edge</span>
        </div>
      </div>
    </div>
  );
}
