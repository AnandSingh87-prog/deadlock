# Algorithm Explanations - Deadlock Prevention & Recovery

## 📚 Table of Contents
1. [Banker's Algorithm](#bankers-algorithm)
2. [Deadlock Detection Algorithm](#deadlock-detection-algorithm)
3. [Recovery Strategies](#recovery-strategies)
4. [Complexity Analysis](#complexity-analysis)

---

## 1. Banker's Algorithm

### Overview
Banker's Algorithm is a **deadlock avoidance** algorithm developed by Edsger Dijkstra in 1965. It's named after the way bankers lend money - they must ensure they can satisfy all customers' maximum needs even in the worst case.

### Key Principle
The system is in a **safe state** if there exists a sequence of processes that can all complete without deadlock, even if all processes request their maximum resources simultaneously.

### Data Structures

| Structure | Type | Description |
|-----------|------|-------------|
| `Available` | Array[m] | Available instances of each resource type |
| `Max` | Matrix[n×m] | Maximum demand of each process |
| `Allocation` | Matrix[n×m] | Currently allocated resources to each process |
| `Need` | Matrix[n×m] | Remaining resource need (Need = Max - Allocation) |

Where:
- `n` = number of processes
- `m` = number of resource types

### Safety Algorithm

#### Purpose
Determine if the current system state is safe.

#### Algorithm Steps

```
1. Initialize:
   Work = Available                    // Available resources
   Finish[i] = false for all i        // All processes unfinished

2. Find an index i such that:
   a) Finish[i] == false              // Process not finished
   b) Need[i] ≤ Work                  // Resources available for process

3. If found:
   a) Work = Work + Allocation[i]     // Process completes, releases resources
   b) Finish[i] = true                // Mark as finished
   c) Go to step 2

4. If Finish[i] == true for all i:
   System is SAFE
   Else:
   System is UNSAFE
```

#### Example Walkthrough

**Initial State:**
```
Processes: P0, P1, P2, P3, P4
Resources: A(10), B(5), C(7)

         Allocation    Max        Need
         A  B  C      A  B  C    A  B  C
P0       0  1  0      7  5  3    7  4  3
P1       2  0  0      3  2  2    1  2  2
P2       3  0  2      9  0  2    6  0  0
P3       2  1  1      2  2  2    0  1  1
P4       0  0  2      4  3  3    4  3  1

Available: [3, 3, 2]
```

**Execution:**

**Iteration 1:**
- Check P0: Need[7,4,3] > Work[3,3,2] ❌
- Check P1: Need[1,2,2] ≤ Work[3,3,2] ✓
  - Execute P1
  - Work = [3,3,2] + [2,0,0] = [5,3,2]
  - Finish[P1] = true

**Iteration 2:**
- Check P0: Need[7,4,3] > Work[5,3,2] ❌
- Check P2: Need[6,0,0] > Work[5,3,2] ❌
- Check P3: Need[0,1,1] ≤ Work[5,3,2] ✓
  - Execute P3
  - Work = [5,3,2] + [2,1,1] = [7,4,3]
  - Finish[P3] = true

**Iteration 3:**
- Check P0: Need[7,4,3] ≤ Work[7,4,3] ✓
  - Execute P0
  - Work = [7,4,3] + [0,1,0] = [7,5,3]
  - Finish[P0] = true

**Iteration 4:**
- Check P2: Need[6,0,0] ≤ Work[7,5,3] ✓
  - Execute P2
  - Work = [7,5,3] + [3,0,2] = [10,5,5]
  - Finish[P2] = true

**Iteration 5:**
- Check P4: Need[4,3,1] ≤ Work[10,5,5] ✓
  - Execute P4
  - Work = [10,5,5] + [0,0,2] = [10,5,7]
  - Finish[P4] = true

**Result:** System is **SAFE**  
**Safe Sequence:** P1 → P3 → P0 → P2 → P4

### Resource Request Algorithm

#### Purpose
Determine if a resource request can be safely granted.

#### Algorithm Steps

```
Request[i] = request vector for process Pi

1. If Request[i] ≤ Need[i]:
   Go to step 2
   Else:
   ERROR: Process exceeded maximum claim

2. If Request[i] ≤ Available:
   Go to step 3
   Else:
   Pi must wait (resources not available)

3. Pretend to allocate:
   Available = Available - Request[i]
   Allocation[i] = Allocation[i] + Request[i]
   Need[i] = Need[i] - Request[i]

4. Run Safety Algorithm:
   If SAFE:
     Grant request (keep changes)
   Else:
     Deny request (rollback changes)
     Pi must wait
```

#### Example: Resource Request

**Request:** P1 requests [1, 0, 2]

**Step 1:** Check Request ≤ Need
- Request[1,0,2] ≤ Need[1,2,2] ✓

**Step 2:** Check Request ≤ Available
- Request[1,0,2] ≤ Available[3,3,2] ✓

**Step 3:** Simulate Allocation
```
New Available = [3,3,2] - [1,0,2] = [2,3,0]
New Allocation[P1] = [2,0,0] + [1,0,2] = [3,0,2]
New Need[P1] = [1,2,2] - [1,0,2] = [0,2,0]
```

**Step 4:** Run Safety Check
- If safe sequence exists ✓ → Grant request
- If no safe sequence ❌ → Deny request

---

## 2. Deadlock Detection Algorithm

### Overview
Deadlock detection determines if the system is currently in a deadlocked state by analyzing resource dependencies.

### Wait-For Graph (WFG)

#### Definition
A directed graph where:
- **Nodes** = Processes
- **Edge Pi → Pj** = Process Pi is waiting for resources held by Pj

#### Construction Algorithm

```
For each process Pi:
  If Pi needs resources:
    If Pi cannot be satisfied with Available:
      For each process Pj (j ≠ i):
        If Pj holds resources that Pi needs:
          Add edge Pi → Pj
```

#### Example

**State:**
```
         Allocation    Need      Available
         A  B  C      A  B  C    A  B  C
P0       0  1  0      7  4  3    [3, 3, 2]
P1       2  0  0      1  2  2
P2       3  0  2      6  0  0
```

**Wait-For Graph Construction:**
1. P0 needs [7,4,3] but Available is [3,3,2]
   - P0 waits for P1 (holds A) → Edge: P0 → P1
   - P0 waits for P2 (holds A) → Edge: P0 → P2

2. P2 needs [6,0,0] but Available is [3,3,2]
   - P2 waits for P1 (holds A) → Edge: P2 → P1

3. P1 can be satisfied → No edges from P1

**Resulting WFG:**
```
P0 → P1
P0 → P2
P2 → P1
```

### Cycle Detection Algorithm (DFS)

#### Purpose
Find cycles in the Wait-For Graph using Depth-First Search.

#### Algorithm

```
visited = empty set
recursionStack = empty set
path = []

function DFS(node):
  visited.add(node)
  recursionStack.add(node)
  path.push(node)

  for each neighbor of node:
    if neighbor not in visited:
      if DFS(neighbor):
        return true  // Cycle found
    else if neighbor in recursionStack:
      // Cycle detected!
      cycle = path[indexOf(neighbor):]
      return true

  path.pop()
  recursionStack.remove(node)
  return false

// Run DFS from each unvisited node
for each process in processes:
  if process not in visited:
    DFS(process)
```

#### Example: Cycle Detection

**WFG with Cycle:**
```
P0 → P1 → P2 → P0    (Cycle!)
```

**DFS Execution:**
1. Start at P0: visited={P0}, stack={P0}, path=[P0]
2. Visit P1: visited={P0,P1}, stack={P0,P1}, path=[P0,P1]
3. Visit P2: visited={P0,P1,P2}, stack={P0,P1,P2}, path=[P0,P1,P2]
4. Check neighbor P0: P0 is in stack! **Cycle detected**
5. Cycle: [P0, P1, P2]

---

## 3. Recovery Strategies

### Strategy 1: Process Termination

#### Abort All Deadlocked Processes
- **Advantages**: Simple, breaks all cycles immediately
- **Disadvantages**: High cost, all work lost

#### Abort One Process at a Time
- **Advantages**: Minimal process loss
- **Disadvantages**: Overhead of repeated detection

#### Victim Selection Criteria
1. **Priority**: Terminate lowest priority first
2. **Computation Time**: Terminate least completed first
3. **Resources Held**: Terminate process holding most resources
4. **Resources Needed**: Terminate process needing most resources
5. **Termination Count**: Avoid starvation

#### Algorithm

```
function ProcessTermination(deadlockedProcesses, processes, available):
  // Select victim (lowest cost)
  victim = selectVictim(deadlockedProcesses)
  
  // Release all resources
  for each resource r held by victim:
    available[r] += victim.allocation[r]
  
  // Remove process
  remove(victim)
  
  // Log action
  log("Terminated " + victim.name)
  
  return available
```

### Strategy 2: Resource Preemption

#### Steps
1. **Select Victim**: Choose process to preempt
2. **Rollback**: Return to safe state before resource allocation
3. **Starvation Prevention**: Ensure same process not always victim

#### Cost Factors
```
Cost(Pi) = α × ResourcesHeld(Pi) + β × RemainingWork(Pi) + γ × RollbackDistance(Pi)
```

Where:
- α, β, γ are weight factors
- ResourcesHeld = Total resources currently allocated
- RemainingWork = Resources still needed
- RollbackDistance = Number of steps to roll back

#### Algorithm

```
function ResourcePreemption(deadlockedProcesses, processes, available):
  // Calculate cost for each process
  costs = []
  for each process p in deadlockedProcesses:
    cost = calculateCost(p)
    costs.push({process: p, cost: cost})
  
  // Select minimum cost victim
  victim = min(costs).process
  
  // Preempt resources
  for each resource r held by victim:
    available[r] += victim.allocation[r]
    victim.allocation[r] = 0
  
  // Save checkpoint for rollback
  checkpoint(victim)
  
  // Log action
  log("Preempted resources from " + victim.name)
  
  return available
```

### Strategy Comparison

| Aspect | Termination | Preemption |
|--------|------------|------------|
| **Work Lost** | Complete | Partial |
| **Implementation** | Simple | Complex |
| **Restart Cost** | High | Lower |
| **Rollback Needed** | No | Yes |
| **Starvation Risk** | Low | Higher |

---

## 4. Complexity Analysis

### Banker's Algorithm - Safety Check

**Time Complexity:** O(n² × m)

**Reasoning:**
- Outer loop: Up to n iterations (one per process)
- Inner loop: Find suitable process, check m resources
- Each iteration: O(n × m) to find next process
- Total: O(n × n × m) = O(n²m)

**Space Complexity:** O(n × m)
- Need matrix: n × m
- Work array: m
- Finish array: n

### Resource Request Algorithm

**Time Complexity:** O(n² × m)

**Reasoning:**
- Request validation: O(m)
- Simulate allocation: O(m)
- Safety check: O(n²m)
- Total: O(n²m)

### Deadlock Detection - Wait-For Graph

**Time Complexity:** O(n²)

**Reasoning:**
- Build WFG: Check each pair of processes → O(n²)
- DFS cycle detection: O(n + e) where e ≤ n² → O(n²)
- Total: O(n²)

**Space Complexity:** O(n²)
- Graph edges: At most n² edges

### Recovery - Process Termination

**Time Complexity:** O(n)

**Reasoning:**
- Select victim: O(n) to find minimum cost
- Release resources: O(m)
- Total: O(n + m) = O(n) assuming m << n

### Recovery - Resource Preemption

**Time Complexity:** O(n × m)

**Reasoning:**
- Calculate cost for each process: O(n × m)
- Select victim: O(n)
- Preempt resources: O(m)
- Total: O(nm)

---

## 📊 Algorithm Comparison

| Algorithm | Purpose | Time | Space | Result |
|-----------|---------|------|-------|--------|
| **Banker's Safety** | Avoidance | O(n²m) | O(nm) | Safe/Unsafe + Sequence |
| **Resource Request** | Avoidance | O(n²m) | O(nm) | Grant/Deny |
| **Deadlock Detection** | Detection | O(n²) | O(n²) | Deadlock/No Deadlock + Cycles |
| **Process Termination** | Recovery | O(n) | O(n) | Victim Process |
| **Resource Preemption** | Recovery | O(nm) | O(nm) | Preempted Resources |

---

## 🎯 When to Use Each Algorithm

### Use Banker's Algorithm When:
- System has known maximum resource needs
- Processes declare maximum needs in advance
- Number of resources is relatively small
- Prevention/avoidance is preferred over recovery
- System can afford O(n²m) overhead per request

### Use Deadlock Detection When:
- Maximum needs unknown or variable
- Processes don't declare needs upfront
- Deadlock is rare (infrequent detection acceptable)
- Recovery is acceptable alternative to prevention
- Lower overhead during normal operation preferred

### Use Process Termination When:
- Quick recovery needed
- Processes can be restarted easily
- Checkpointing not available
- Work loss is acceptable

### Use Resource Preemption When:
- Checkpointing is available
- Processes are expensive to restart
- Resources can be saved/restored
- Starvation prevention in place

---

## 💡 Key Insights

### Banker's Algorithm
- **Strength**: Guarantees no deadlock
- **Weakness**: Requires advance knowledge
- **Best for**: Batch systems, database transactions

### Deadlock Detection
- **Strength**: No advance knowledge needed
- **Weakness**: Deadlock can occur
- **Best for**: Interactive systems, dynamic workloads

### Recovery
- **Strength**: Simple to implement
- **Weakness**: Work may be lost
- **Best for**: When prevention/avoidance fails

---

## 🧪 Testing Edge Cases

### Case 1: All Resources Held
```
Available = [0, 0, 0]
```
- Banker's: Will likely be unsafe
- Detection: May find deadlock if circular wait exists

### Case 2: Single Resource
```
m = 1 (one resource type)
```
- Simplifies to circular wait detection
- No deadlock if no circular dependency

### Case 3: Zero Need
```
Need[i] = [0, 0, 0]
```
- Process can finish immediately
- Should be first in safe sequence

### Case 4: Multiple Cycles
```
Cycle 1: P0 → P1 → P0
Cycle 2: P2 → P3 → P2
```
- Detection finds both
- Recovery must address all

---

**This comprehensive guide provides the theoretical foundation and practical implementation details for understanding deadlock algorithms in operating systems.**
