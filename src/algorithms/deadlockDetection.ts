export interface WaitForEdge {
  from: string;
  to: string;
}

export interface Cycle {
  processes: string[];
  edges: WaitForEdge[];
}

export interface DeadlockDetectionResult {
  hasDeadlock: boolean;
  cycles: Cycle[];
  deadlockedProcesses: string[];
  steps: string[];
}

/**
 * Build Wait-For Graph from allocation and request data
 */
export function buildWaitForGraph(
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[]
): WaitForEdge[] {
  const edges: WaitForEdge[] = [];
  const n = processes.length;
  const m = available.length;

  // Calculate need (request) for each process
  const need = processes.map((p) =>
    p.maximum.map((max, i) => max - p.allocation[i])
  );

  // For each process, check if it's waiting for resources held by others
  for (let i = 0; i < n; i++) {
    // Check if process i needs any resources
    const needsResources = need[i].some((n) => n > 0);
    
    if (needsResources) {
      // Check if process i can be satisfied with available resources
      let canBeSatisfied = true;
      for (let j = 0; j < m; j++) {
        if (need[i][j] > available[j]) {
          canBeSatisfied = false;
          break;
        }
      }

      // If cannot be satisfied, it's waiting for resources held by others
      if (!canBeSatisfied) {
        for (let k = 0; k < n; k++) {
          if (i !== k) {
            // Check if process k holds resources that process i needs
            for (let j = 0; j < m; j++) {
              if (need[i][j] > 0 && processes[k].allocation[j] > 0) {
                // Process i is waiting for resources held by process k
                edges.push({
                  from: processes[i].name,
                  to: processes[k].name,
                });
                break; // One edge per pair is enough
              }
            }
          }
        }
      }
    }
  }

  return edges;
}

/**
 * Detect cycles in the Wait-For Graph using DFS
 */
export function detectCycles(edges: WaitForEdge[]): Cycle[] {
  const cycles: Cycle[] = [];
  const processNames = new Set<string>();

  // Get all unique process names
  edges.forEach((edge) => {
    processNames.add(edge.from);
    processNames.add(edge.to);
  });

  const processes = Array.from(processNames);
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const path: string[] = [];

  function dfs(node: string): boolean {
    visited.add(node);
    recursionStack.add(node);
    path.push(node);

    // Get neighbors
    const neighbors = edges.filter((e) => e.from === node).map((e) => e.to);

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) {
          return true;
        }
      } else if (recursionStack.has(neighbor)) {
        // Cycle detected
        const cycleStartIndex = path.indexOf(neighbor);
        const cycleProcesses = path.slice(cycleStartIndex);
        
        const cycleEdges: WaitForEdge[] = [];
        for (let i = 0; i < cycleProcesses.length; i++) {
          const from = cycleProcesses[i];
          const to = cycleProcesses[(i + 1) % cycleProcesses.length];
          cycleEdges.push({ from, to });
        }

        cycles.push({
          processes: cycleProcesses,
          edges: cycleEdges,
        });

        return true;
      }
    }

    path.pop();
    recursionStack.delete(node);
    return false;
  }

  // Run DFS from each unvisited node
  for (const process of processes) {
    if (!visited.has(process)) {
      dfs(process);
    }
  }

  return cycles;
}

/**
 * Detect deadlock in the system
 */
export function detectDeadlock(
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[]
): DeadlockDetectionResult {
  const steps: string[] = [];

  steps.push('=== Deadlock Detection ===');
  steps.push('');

  // Build Wait-For Graph
  steps.push('Step 1: Building Wait-For Graph');
  const edges = buildWaitForGraph(processes, available);
  
  if (edges.length === 0) {
    steps.push('  No waiting relationships found');
    steps.push('  All processes can be satisfied with available resources');
    steps.push('');
    steps.push('✓ No Deadlock Detected');
    
    return {
      hasDeadlock: false,
      cycles: [],
      deadlockedProcesses: [],
      steps,
    };
  }

  steps.push('  Wait-For Edges:');
  edges.forEach((edge) => {
    steps.push(`    ${edge.from} → ${edge.to}`);
  });
  steps.push('');

  // Detect cycles
  steps.push('Step 2: Detecting Cycles in Wait-For Graph');
  const cycles = detectCycles(edges);

  if (cycles.length === 0) {
    steps.push('  No cycles found in Wait-For Graph');
    steps.push('');
    steps.push('✓ No Deadlock Detected');

    return {
      hasDeadlock: false,
      cycles: [],
      deadlockedProcesses: [],
      steps,
    };
  }

  // Deadlock detected
  steps.push(`  Found ${cycles.length} cycle(s)`);
  steps.push('');

  const deadlockedProcesses = new Set<string>();
  cycles.forEach((cycle, index) => {
    steps.push(`  Cycle ${index + 1}:`);
    steps.push(`    ${cycle.processes.join(' → ')} → ${cycle.processes[0]}`);
    cycle.processes.forEach((p) => deadlockedProcesses.add(p));
  });

  steps.push('');
  steps.push(`✗ DEADLOCK DETECTED`);
  steps.push(`  Deadlocked processes: ${Array.from(deadlockedProcesses).join(', ')}`);

  return {
    hasDeadlock: true,
    cycles,
    deadlockedProcesses: Array.from(deadlockedProcesses),
    steps,
  };
}

/**
 * Resource Allocation Graph representation
 */
export interface RAGNode {
  id: string;
  type: 'process' | 'resource';
  label: string;
}

export interface RAGEdge {
  from: string;
  to: string;
  type: 'allocation' | 'request';
}

export function buildResourceAllocationGraph(
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  resources: { name: string }[]
): { nodes: RAGNode[]; edges: RAGEdge[] } {
  const nodes: RAGNode[] = [];
  const edges: RAGEdge[] = [];

  // Add process nodes
  processes.forEach((p) => {
    nodes.push({ id: `p_${p.name}`, type: 'process', label: p.name });
  });

  // Add resource nodes
  resources.forEach((r) => {
    nodes.push({ id: `r_${r.name}`, type: 'resource', label: r.name });
  });

  // Add allocation edges (resource → process)
  processes.forEach((p) => {
    p.allocation.forEach((alloc, i) => {
      if (alloc > 0) {
        edges.push({
          from: `r_${resources[i].name}`,
          to: `p_${p.name}`,
          type: 'allocation',
        });
      }
    });
  });

  // Add request edges (process → resource)
  processes.forEach((p) => {
    const need = p.maximum.map((max, i) => max - p.allocation[i]);
    need.forEach((n, i) => {
      if (n > 0) {
        edges.push({
          from: `p_${p.name}`,
          to: `r_${resources[i].name}`,
          type: 'request',
        });
      }
    });
  });

  return { nodes, edges };
}
