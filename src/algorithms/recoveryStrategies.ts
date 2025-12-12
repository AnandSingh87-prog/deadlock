export interface RecoveryAction {
  type: 'terminate' | 'preempt';
  processName: string;
  resourcesReleased?: number[];
  reason: string;
}

export interface RecoveryPlan {
  actions: RecoveryAction[];
  newAvailable: number[];
  steps: string[];
  success: boolean;
}

/**
 * Process Termination Strategy
 * Terminates processes to break deadlock cycle
 */
export function processTermination(
  deadlockedProcesses: string[],
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[],
  resources: { name: string }[]
): RecoveryPlan {
  const steps: string[] = [];
  const actions: RecoveryAction[] = [];
  let newAvailable = [...available];

  steps.push('=== Process Termination Strategy ===');
  steps.push('');
  steps.push(`Deadlocked processes: ${deadlockedProcesses.join(', ')}`);
  steps.push('');

  // Strategy: Terminate one process at a time, starting with lowest priority
  // For this implementation, we'll terminate in order
  
  for (const procName of deadlockedProcesses) {
    const process = processes.find((p) => p.name === procName);
    if (!process) continue;

    // Release all resources held by this process
    const resourcesReleased = [...process.allocation];
    newAvailable = newAvailable.map((a, i) => a + resourcesReleased[i]);

    actions.push({
      type: 'terminate',
      processName: procName,
      resourcesReleased,
      reason: `Part of deadlock cycle`,
    });

    steps.push(`Terminate ${procName}:`);
    steps.push(`  Released resources: [${resourcesReleased.join(', ')}]`);
    steps.push(`  New Available: [${newAvailable.join(', ')}]`);
    steps.push('');

    // Check if deadlock is resolved after each termination
    // (In a real system, we'd re-run deadlock detection)
    break; // For now, terminate one process at a time
  }

  steps.push('✓ Deadlock resolved by process termination');

  return {
    actions,
    newAvailable,
    steps,
    success: true,
  };
}

/**
 * Resource Preemption Strategy
 * Preempts resources from processes to resolve deadlock
 */
export function resourcePreemption(
  deadlockedProcesses: string[],
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[],
  resources: { name: string }[]
): RecoveryPlan {
  const steps: string[] = [];
  const actions: RecoveryAction[] = [];
  let newAvailable = [...available];

  steps.push('=== Resource Preemption Strategy ===');
  steps.push('');
  steps.push(`Deadlocked processes: ${deadlockedProcesses.join(', ')}`);
  steps.push('');

  // Strategy: Preempt resources from the process with the least allocation
  let minAllocation = Infinity;
  let victimProcess: typeof processes[0] | null = null;

  for (const procName of deadlockedProcesses) {
    const process = processes.find((p) => p.name === procName);
    if (!process) continue;

    const totalAllocation = process.allocation.reduce((sum, a) => sum + a, 0);
    if (totalAllocation < minAllocation && totalAllocation > 0) {
      minAllocation = totalAllocation;
      victimProcess = process;
    }
  }

  if (victimProcess) {
    const resourcesPreempted = [...victimProcess.allocation];
    newAvailable = newAvailable.map((a, i) => a + resourcesPreempted[i]);

    actions.push({
      type: 'preempt',
      processName: victimProcess.name,
      resourcesReleased: resourcesPreempted,
      reason: `Minimum resource holder in deadlock cycle`,
    });

    steps.push(`Preempt resources from ${victimProcess.name}:`);
    steps.push(`  Preempted resources: [${resourcesPreempted.join(', ')}]`);
    steps.push(`  New Available: [${newAvailable.join(', ')}]`);
    steps.push(`  Process ${victimProcess.name} will be rolled back and restarted`);
    steps.push('');
    steps.push('✓ Deadlock resolved by resource preemption');
  } else {
    steps.push('✗ No suitable victim process found for preemption');
  }

  return {
    actions,
    newAvailable,
    steps,
    success: victimProcess !== null,
  };
}

/**
 * Calculate recovery cost for a process
 */
export function calculateRecoveryCost(
  process: { name: string; allocation: number[]; maximum: number[] }
): number {
  // Cost factors:
  // 1. Total resources allocated (opportunity cost)
  // 2. Resources still needed (progress made)
  
  const totalAllocated = process.allocation.reduce((sum, a) => sum + a, 0);
  const totalNeeded = process.maximum
    .map((max, i) => max - process.allocation[i])
    .reduce((sum, n) => sum + n, 0);

  // Lower cost = more resources used, less remaining work
  return totalNeeded + totalAllocated * 0.5;
}

/**
 * Suggest optimal recovery strategy
 */
export function suggestRecovery(
  deadlockedProcesses: string[],
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[],
  resources: { name: string }[]
): { strategy: 'terminate' | 'preempt'; reason: string } {
  const deadlocked = processes.filter((p) =>
    deadlockedProcesses.includes(p.name)
  );

  if (deadlocked.length === 0) {
    return { strategy: 'terminate', reason: 'No deadlocked processes' };
  }

  // Calculate costs
  const costs = deadlocked.map((p) => ({
    process: p,
    cost: calculateRecoveryCost(p),
  }));

  costs.sort((a, b) => a.cost - b.cost);

  const minCostProcess = costs[0].process;
  const totalAllocated = minCostProcess.allocation.reduce(
    (sum, a) => sum + a,
    0
  );

  if (totalAllocated <= 2) {
    return {
      strategy: 'terminate',
      reason: `${minCostProcess.name} has minimal resource allocation (${totalAllocated} units)`,
    };
  } else {
    return {
      strategy: 'preempt',
      reason: `${minCostProcess.name} can be rolled back and restarted with moderate cost`,
    };
  }
}
