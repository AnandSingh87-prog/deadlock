export interface SafetyCheckResult {
  isSafe: boolean;
  safeSequence: string[];
  steps: string[];
  finalWork: number[];
}

export interface RequestResult {
  approved: boolean;
  reason: string;
  safetyCheck?: SafetyCheckResult;
}

/**
 * Banker's Algorithm - Safety Check
 * Determines if the system is in a safe state
 */
export function checkSafety(
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[],
  resources: { name: string }[]
): SafetyCheckResult {
  const n = processes.length;
  const m = resources.length;
  const steps: string[] = [];

  // Calculate Need matrix
  const need = processes.map((p) =>
    p.maximum.map((max, i) => max - p.allocation[i])
  );

  // Initialize work and finish arrays
  const work = [...available];
  const finish = new Array(n).fill(false);
  const safeSequence: string[] = [];

  steps.push(`Initial Available: [${work.join(', ')}]`);
  steps.push('');
  steps.push('Need Matrix:');
  processes.forEach((p, i) => {
    steps.push(`  ${p.name}: [${need[i].join(', ')}]`);
  });
  steps.push('');

  let foundProcess = true;
  let iteration = 0;

  while (foundProcess) {
    foundProcess = false;
    iteration++;

    for (let i = 0; i < n; i++) {
      if (!finish[i]) {
        // Check if Need[i] <= Work
        let canAllocate = true;
        for (let j = 0; j < m; j++) {
          if (need[i][j] > work[j]) {
            canAllocate = false;
            break;
          }
        }

        if (canAllocate) {
          steps.push(`Iteration ${iteration}:`);
          steps.push(`  Process ${processes[i].name} can be allocated`);
          steps.push(`  Need: [${need[i].join(', ')}] <= Work: [${work.join(', ')}]`);
          
          // Allocate resources
          for (let j = 0; j < m; j++) {
            work[j] += processes[i].allocation[j];
          }
          
          steps.push(`  After completing ${processes[i].name}, Work: [${work.join(', ')}]`);
          steps.push('');
          
          finish[i] = true;
          safeSequence.push(processes[i].name);
          foundProcess = true;
          break;
        }
      }
    }
  }

  // Check if all processes finished
  const isSafe = finish.every((f) => f);

  if (isSafe) {
    steps.push(`✓ System is in SAFE state`);
    steps.push(`Safe Sequence: ${safeSequence.join(' → ')}`);
  } else {
    steps.push(`✗ System is in UNSAFE state`);
    steps.push('Not all processes could complete');
    const unfinished = processes
      .filter((_, i) => !finish[i])
      .map((p) => p.name);
    steps.push(`Unfinished processes: ${unfinished.join(', ')}`);
  }

  return {
    isSafe,
    safeSequence,
    steps,
    finalWork: work,
  };
}

/**
 * Resource Request Algorithm
 * Determines if a resource request can be granted safely
 */
export function requestResources(
  processIndex: number,
  request: number[],
  processes: { name: string; allocation: number[]; maximum: number[] }[],
  available: number[],
  resources: { name: string }[]
): RequestResult {
  const process = processes[processIndex];
  const m = resources.length;

  // Step 1: Check if Request <= Need
  const need = process.maximum.map((max, i) => max - process.allocation[i]);
  
  for (let i = 0; i < m; i++) {
    if (request[i] > need[i]) {
      return {
        approved: false,
        reason: `Request [${request.join(', ')}] exceeds Need [${need.join(', ')}] for ${process.name}`,
      };
    }
  }

  // Step 2: Check if Request <= Available
  for (let i = 0; i < m; i++) {
    if (request[i] > available[i]) {
      return {
        approved: false,
        reason: `Request [${request.join(', ')}] exceeds Available [${available.join(', ')}]`,
      };
    }
  }

  // Step 3: Pretend to allocate and check safety
  const newAvailable = available.map((a, i) => a - request[i]);
  const newProcesses = processes.map((p, i) => {
    if (i === processIndex) {
      return {
        ...p,
        allocation: p.allocation.map((a, j) => a + request[j]),
      };
    }
    return p;
  });

  const safetyCheck = checkSafety(newProcesses, newAvailable, resources);

  if (safetyCheck.isSafe) {
    return {
      approved: true,
      reason: `Request granted. System remains in safe state.`,
      safetyCheck,
    };
  } else {
    return {
      approved: false,
      reason: `Request denied. Would lead to unsafe state.`,
      safetyCheck,
    };
  }
}

/**
 * Calculate the Need matrix
 */
export function calculateNeed(
  processes: { allocation: number[]; maximum: number[] }[]
): number[][] {
  return processes.map((p) => p.maximum.map((max, i) => max - p.allocation[i]));
}

/**
 * Calculate available resources from total and allocations
 */
export function calculateAvailable(
  totalResources: number[],
  processes: { allocation: number[] }[]
): number[] {
  const allocated = totalResources.map((_, i) =>
    processes.reduce((sum, p) => sum + p.allocation[i], 0)
  );
  return totalResources.map((total, i) => total - allocated[i]);
}
