# Quick Start Guide - Deadlock Prevention & Recovery Toolkit

## 🚀 Get Running in 5 Minutes

### Step 1: Installation (2 minutes)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser to `http://localhost:5173`

### Step 2: Explore Pre-loaded Example (1 minute)

The application loads with a classic Banker's Algorithm example:

**Resources:**
- R1: 10 units
- R2: 5 units  
- R3: 7 units

**Processes:** P0, P1, P2, P3, P4 with pre-configured allocations

**Try this:**
1. Click on **"Banker's Algorithm"** tab
2. Click **"Run Safety Check"**
3. See the safe sequence: P1 → P3 → P4 → P0 → P2 ✓

### Step 3: Make a Resource Request (1 minute)

1. Stay in **Banker's Algorithm** tab
2. Select **"P1"** from dropdown
3. Enter request: `[1, 0, 2]`
4. Click **"Request Resources"**
5. Watch it get approved! 🎉

### Step 4: Detect Deadlock (1 minute)

1. Click on **"Deadlock Detection"** tab
2. Click **"Detect Deadlock"**
3. See the Wait-For Graph visualization
4. System should be deadlock-free ✓

---

## 🎯 Common Tasks

### Add a New Resource

```
1. Go to "System Setup" tab
2. In "Resource Types" section:
   - Name: R4
   - Total Units: 8
3. Click "Add"
```

### Add a New Process

```
1. Go to "System Setup" tab
2. In "Processes" section:
   - Name: P5
3. Click "Add"
4. Set Allocation values (e.g., 1, 0, 1, 0)
5. Set Maximum values (e.g., 3, 2, 2, 1)
```

### Create a Deadlock Scenario

```
1. Go to "System Setup"
2. Modify allocations to create circular wait:
   - P0: Holds R1, needs R2
   - P1: Holds R2, needs R3
   - P2: Holds R3, needs R1
3. Go to "Deadlock Detection"
4. Click "Detect Deadlock"
5. See the cycle! 🔴
```

### Run Recovery

```
1. After detecting deadlock:
2. Choose strategy:
   - "Process Termination" (quick but loses work)
   - "Resource Preemption" (rollback and restart)
3. Click "Execute Recovery"
4. System freed! ✓
```

### Run a Simulation

```
1. Go to "Simulation" tab
2. Adjust speed slider (slower = easier to follow)
3. Click "Generate" to create request sequence
4. Click "Auto Run" to watch it execute
5. Or click "Step" for manual control
```

---

## 📚 Learn by Example

### Example 1: Safe Request

**Scenario:** P1 requests [1, 0, 2]

**Available:** [3, 3, 2]  
**P1 Need:** [1, 2, 2]

**Check 1:** Request ≤ Need?
- [1,0,2] ≤ [1,2,2] ✓

**Check 2:** Request ≤ Available?
- [1,0,2] ≤ [3,3,2] ✓

**Check 3:** Safe after allocation?
- New Available: [2, 3, 0]
- Run safety check... ✓

**Result:** ✅ Request APPROVED

### Example 2: Unsafe Request

**Scenario:** P2 requests [6, 0, 0]

**Available:** [3, 3, 2]  
**P2 Need:** [6, 0, 0]

**Check 1:** Request ≤ Need?
- [6,0,0] ≤ [6,0,0] ✓

**Check 2:** Request ≤ Available?
- [6,0,0] ≤ [3,3,2] ❌

**Result:** ❌ Request DENIED (insufficient resources)

### Example 3: Deadlock Detection

**State:**
```
P0: Allocation [0,1,0], Max [7,5,3]
P1: Allocation [2,0,0], Max [2,0,0]  (can finish)
P2: Allocation [3,0,2], Max [3,0,2]  (can finish)
```

**Available:** [5, 4, 5]

**Wait-For Graph:**
- P0 → P1 (waiting for resources)
- No cycles

**Result:** ✅ No Deadlock

---

## 🎮 Interactive Tutorial

### Tutorial 1: Understanding Safe States (5 min)

```
Goal: Learn what makes a state "safe"

1. Load default configuration
2. Run safety check → See safe sequence
3. Go to System Setup
4. Increase P0's Maximum to [10, 10, 10]
5. Run safety check again → Now UNSAFE!
6. Understand: System can't guarantee all processes finish
```

### Tutorial 2: Resource Requests (5 min)

```
Goal: See how requests are evaluated

1. Note current Available: [3, 3, 2]
2. Try requesting [1, 0, 0] from P1 → Approved
3. Note new Available: [2, 3, 2]
4. Try requesting [3, 0, 0] from P0 → Denied!
5. Understand: Would lead to unsafe state
```

### Tutorial 3: Deadlock Creation & Recovery (10 min)

```
Goal: Create, detect, and recover from deadlock

1. Go to System Setup
2. Set up circular wait:
   P0: Allocation [2,0,0], Max [3,2,2]
   P1: Allocation [0,2,0], Max [2,3,2]
   P2: Allocation [0,0,2], Max [2,2,3]
   Available: [0,0,0]

3. Each process needs resources held by next
4. Go to Deadlock Detection
5. Click "Detect Deadlock" → Cycle found!
6. Choose "Process Termination"
7. Click "Execute Recovery" → System recovers
8. Check logs for details
```

### Tutorial 4: Simulation Mode (10 min)

```
Goal: Watch automatic resource management

1. Reset to default (click "Reset" in Simulation tab)
2. Set speed to 1500ms (slower)
3. Click "Generate" → Creates 10-15 random requests
4. Click "Auto Run"
5. Watch step-by-step execution
6. See some requests approved, some denied
7. Check logs for reasoning
8. Try different speeds
```

---

## 🐛 Troubleshooting

### Problem: "Cannot run safety check"
**Solution:** Make sure you have at least 1 resource and 1 process

### Problem: All requests denied
**Solution:** Check if Available resources are sufficient

### Problem: Can't add process
**Solution:** Add resources first (processes need resource columns)

### Problem: Simulation won't generate
**Solution:** Ensure processes have room to request (Need > 0)

### Problem: Graph not showing
**Solution:** Run deadlock detection first

### Problem: Recovery doesn't work
**Solution:** Make sure deadlock was detected first

---

## 💡 Pro Tips

### Tip 1: Understanding Need Matrix
```
Need = Maximum - Allocation

If P0 has:
  Allocation: [2, 1, 0]
  Maximum:    [7, 5, 3]
Then Need:    [5, 4, 3]

Process needs 5 more of R1, 4 more of R2, 3 more of R3
```

### Tip 2: Available Resources
```
Available = Total - Sum(All Allocations)

Total:       [10, 5, 7]
Allocated:   [ 7, 2, 5]  (sum of all processes)
Available:   [ 3, 3, 2]
```

### Tip 3: Creating Safe States
- Ensure sum of Max ≤ Total (for each resource)
- Start with low Allocation values
- Keep some resources Available

### Tip 4: Creating Deadlocks
- Set Available to [0, 0, 0]
- Make each process hold one resource type
- Make each need the next resource in cycle
- Classic: P0→R1→P1→R2→P2→R3→P0

### Tip 5: Reading Logs
- 🔵 Blue (Info): General information
- 🟢 Green (Success): Safe states, approved requests
- 🟡 Yellow (Warning): Unsafe states, denied requests  
- 🔴 Red (Error): Deadlocks detected

---

## 📖 Next Steps

### Beginner Path
1. ✅ Complete Quick Start
2. ✅ Run all 4 tutorials
3. ✅ Read README.md - "How to Use" section
4. ✅ Experiment with custom configurations

### Intermediate Path
1. ✅ Read ALGORITHMS_EXPLAINED.md
2. ✅ Understand Banker's Algorithm theory
3. ✅ Study Wait-For Graph construction
4. ✅ Compare recovery strategies

### Advanced Path
1. ✅ Read PROJECT_STRUCTURE.md
2. ✅ Examine algorithm implementations
3. ✅ Modify algorithms (e.g., add priority)
4. ✅ Extend functionality (e.g., time-based)

---

## 🎓 Learning Objectives

After completing this quick start, you should be able to:

- ✓ Explain what a safe state means
- ✓ Understand how Banker's Algorithm works
- ✓ Identify deadlock conditions
- ✓ Use Wait-For Graphs to detect cycles
- ✓ Compare recovery strategies
- ✓ Analyze resource allocation scenarios

---

## 🆘 Getting Help

### Documentation
- `README.md` - Complete user guide
- `ALGORITHMS_EXPLAINED.md` - Algorithm theory
- `PROJECT_STRUCTURE.md` - Code organization

### In-App Help
- **Algorithm Log** - See detailed execution steps
- **Hover tooltips** - Descriptions on components
- **Color coding** - Visual feedback (green=good, red=bad)

### Common Questions

**Q: What's the difference between Max and Need?**  
A: Max = total resources process may need. Need = Max - current Allocation.

**Q: Why is my safe state now unsafe?**  
A: Probably increased Max or decreased Available. Check matrices.

**Q: Can I undo a request?**  
A: Click "Reset" in Simulation tab to restore initial state.

**Q: How do I export my configuration?**  
A: Currently not supported (future feature).

---

## 🎉 You're Ready!

You now know enough to:
- Set up resource and process configurations
- Run safety checks and make requests
- Detect and recover from deadlocks
- Use simulation mode effectively

**Happy exploring! 🚀**

---

*Built with ❤️ for Operating Systems education*
