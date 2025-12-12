# Deadlock Prevention & Recovery Toolkit

A comprehensive Operating Systems simulator for understanding and visualizing deadlock prevention, detection, and recovery strategies. Built with React, TypeScript, and Tailwind CSS.

## 🎯 Features

### Core Functionality
- **Resource & Process Management**: Add, edit, and remove system resources and processes
- **Real-time State Matrices**: View Allocation, Maximum, and Need matrices
- **Banker's Algorithm**: Safety check and resource request approval
- **Deadlock Detection**: Wait-For Graph generation and cycle detection
- **Recovery Strategies**: Process termination and resource preemption
- **Simulation Mode**: Automated resource request simulation with step-by-step execution
- **Algorithm Logging**: Detailed step-by-step execution logs with timestamps

### Visual Components
- **Wait-For Graph**: Canvas-based visualization of process dependencies
- **Resource Allocation Graph (RAG)**: Visual representation of resource allocation
- **Interactive Tables**: Real-time allocation, maximum, and need matrices
- **Progress Indicators**: Visual feedback for resource availability

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ installed
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Clone or download this project
2. Open terminal in the project directory
3. Install dependencies:
```bash
npm install
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

## 📚 How to Use

### 1. System Setup
Navigate to the **System Setup** tab to configure your system:

#### Add Resources
- Click on "Resource Types" section
- Enter resource name (e.g., R1, R2, Printers, CPUs)
- Set total units available
- Click "Add" to create the resource

#### Add Processes
- Click on "Processes" section
- Enter process name (e.g., P0, P1, Process A)
- Click "Add" to create the process
- Set **Allocation** values: Resources currently held by the process
- Set **Maximum** values: Maximum resources the process may need

#### View System State
The system automatically displays:
- **Allocation Matrix**: Current resource allocation
- **Maximum Matrix**: Maximum resource needs
- **Need Matrix**: Remaining resource requirements (Max - Allocation)
- **Available Resources**: Free resources in the system

### 2. Banker's Algorithm

#### Safety Check
1. Navigate to **Banker's Algorithm** tab
2. Click "Run Safety Check"
3. View results:
   - **Safe State**: Green indicator with safe sequence
   - **Unsafe State**: Red indicator with warning

#### Resource Request
1. Select a process from the dropdown
2. Enter request values for each resource type
3. Click "Request Resources"
4. System will:
   - Validate request against Need and Available
   - Run safety check with hypothetical allocation
   - Approve or deny based on safety

### 3. Deadlock Detection

#### Run Detection
1. Navigate to **Deadlock Detection** tab
2. Click "Detect Deadlock"
3. View results:
   - **No Deadlock**: Green indicator
   - **Deadlock Detected**: Red indicator with affected processes
4. Examine the Wait-For Graph visualization

#### Execute Recovery
If deadlock is detected:
1. Choose recovery strategy:
   - **Process Termination**: Kill deadlocked process(es)
   - **Resource Preemption**: Take resources and rollback process
2. Click "Execute Recovery"
3. View recovery plan and updated system state

### 4. Simulation Mode

#### Generate Simulation
1. Navigate to **Simulation** tab
2. Adjust simulation speed (100ms - 3000ms per step)
3. Click "Generate" to create random resource requests
4. Use controls:
   - **Step**: Execute one request at a time
   - **Auto Run**: Continuous execution
   - **Pause**: Stop auto-run
   - **Reset**: Return to initial state

#### Full Analysis
- Click "Run Full Analysis" for complete system evaluation
- Runs both Safety Check and Deadlock Detection
- View comprehensive results in the log

## 🧮 Understanding Banker's Algorithm

### What is Banker's Algorithm?
Banker's Algorithm is a deadlock avoidance algorithm developed by Edsger Dijkstra. It tests for safety by simulating the allocation of predetermined maximum possible amounts of all resources, and then makes an "s-state" check to test for possible activities before deciding whether allocation should be allowed to continue.

### Key Concepts

#### 1. Data Structures
- **Available**: Vector of length m indicating available instances of each resource
- **Max**: n × m matrix defining maximum demand of each process
- **Allocation**: n × m matrix defining resources currently allocated to each process
- **Need**: n × m matrix indicating remaining resource need (Need = Max - Allocation)

#### 2. Safety Algorithm
The system is in a safe state if there exists a sequence of all processes <P₁, P₂, ..., Pₙ> such that for each Pᵢ:
- Resources that Pᵢ can still request ≤ Available + Resources held by all Pⱼ (j < i)

**Steps:**
1. Initialize Work = Available and Finish[i] = false for all i
2. Find an i such that:
   - Finish[i] = false
   - Need[i] ≤ Work
3. If found:
   - Work = Work + Allocation[i]
   - Finish[i] = true
   - Go to step 2
4. If Finish[i] = true for all i, system is SAFE

#### 3. Resource Request Algorithm
When process Pᵢ requests resources Request[i]:

1. **Check if Request ≤ Need**: Request doesn't exceed declared maximum
2. **Check if Request ≤ Available**: Resources are available
3. **Pretend to allocate**:
   ```
   Available = Available - Request
   Allocation[i] = Allocation[i] + Request
   Need[i] = Need[i] - Request
   ```
4. **Run Safety Algorithm**: If safe, grant request; else, deny and rollback

### Example Walkthrough

#### Initial State
```
Processes: P0, P1, P2
Resources: R1(10), R2(5), R3(7)

Allocation:  Max:        Need:
   R1 R2 R3  R1 R2 R3    R1 R2 R3
P0  0  1  0   7  5  3     7  4  3
P1  2  0  0   3  2  2     1  2  2
P2  3  0  2   9  0  2     6  0  0

Available: [5, 4, 5]
```

#### Safety Check
1. P1 can run: Need[1] = [1,2,2] ≤ Available[5,4,5]
   - After P1: Available = [5+2, 4+0, 5+0] = [7,4,5]
2. P0 can run: Need[0] = [7,4,3] ≤ Available[7,4,5]
   - After P0: Available = [7+0, 4+1, 5+0] = [7,5,5]
3. P2 can run: Need[2] = [6,0,0] ≤ Available[7,5,5]
   - After P2: Available = [7+3, 5+0, 5+2] = [10,5,7]

**Safe Sequence**: P1 → P0 → P2 ✓

## 🔧 Technical Architecture

### Project Structure
```
/
├── App.tsx                          # Main application component
├── context/
│   └── SystemStateContext.tsx      # Global state management
├── algorithms/
│   ├── bankersAlgorithm.ts         # Safety check & request validation
│   ├── deadlockDetection.ts        # Wait-For Graph & cycle detection
│   └── recoveryStrategies.ts       # Recovery algorithms
├── components/
│   ├── ResourceManager.tsx         # Resource CRUD operations
│   ├── ProcessManager.tsx          # Process CRUD operations
│   ├── AllocationMatrix.tsx        # Matrix displays
│   ├── BankersAlgorithm.tsx        # Safety check UI
│   ├── DeadlockDetection.tsx       # Detection & recovery UI
│   ├── WaitForGraph.tsx            # Canvas-based graph visualization
│   ├── SimulationControls.tsx      # Simulation engine
│   └── AlgorithmLog.tsx            # Execution logging
└── README.md
```

### State Management
- **React Context API** for global state
- Centralized resource and process management
- Real-time updates across all components
- Persistent algorithm execution logs

### Algorithm Implementations

#### Banker's Algorithm (`bankersAlgorithm.ts`)
- `checkSafety()`: Determines if system is in safe state
- `requestResources()`: Validates and processes resource requests
- `calculateNeed()`: Computes Need matrix
- `calculateAvailable()`: Computes available resources

#### Deadlock Detection (`deadlockDetection.ts`)
- `buildWaitForGraph()`: Constructs Wait-For Graph from allocation state
- `detectCycles()`: DFS-based cycle detection
- `detectDeadlock()`: Complete deadlock detection pipeline

#### Recovery Strategies (`recoveryStrategies.ts`)
- `processTermination()`: Terminates deadlocked processes
- `resourcePreemption()`: Preempts resources and rollback
- `suggestRecovery()`: AI-based strategy recommendation
- `calculateRecoveryCost()`: Cost analysis for victim selection

## 🎨 Design System

### Color Palette
- **Primary**: Cyan/Blue gradients for main actions
- **Success**: Emerald/Teal for safe states
- **Warning**: Amber/Yellow for unsafe states
- **Error**: Red/Orange for deadlocks
- **Neutral**: Slate shades for UI elements

### Typography
- System uses default font sizes from globals.css
- No custom font weight or line-height overrides
- Consistent spacing and hierarchy

## 🔬 Testing Scenarios

### Scenario 1: Safe State
Use the default configuration (provided on load):
- Should show safe sequence
- All resource requests within limits should be approved

### Scenario 2: Create Unsafe State
1. Increase all Maximum values to exceed total resources
2. Run safety check
3. Should show unsafe state warning

### Scenario 3: Deadlock Creation
1. Set up circular wait:
   - P0 holds R1, needs R2
   - P1 holds R2, needs R3
   - P2 holds R3, needs R1
2. Run deadlock detection
3. Should detect cycle in Wait-For Graph

### Scenario 4: Recovery
1. Create deadlock (Scenario 3)
2. Try both recovery strategies
3. Verify system returns to safe state

## 📖 References

### Academic Resources
- **Operating System Concepts** by Silberschatz, Galvin, and Gagne
- **Modern Operating Systems** by Andrew S. Tanenbaum
- Original Banker's Algorithm paper by Edsger Dijkstra (1965)

### Key Concepts
- **Deadlock Conditions**: Mutual exclusion, Hold and wait, No preemption, Circular wait
- **Prevention**: Negate one of the four conditions
- **Avoidance**: Banker's Algorithm (safe state check)
- **Detection**: Wait-For Graph cycle detection
- **Recovery**: Process termination or resource preemption

## 🛠️ Troubleshooting

### Issue: Simulation won't start
- Ensure you have added both resources and processes
- Check that processes have valid Allocation and Maximum values

### Issue: Request always denied
- Verify request doesn't exceed Need matrix
- Check Available resources are sufficient
- Ensure request wouldn't lead to unsafe state

### Issue: No deadlock detected when expected
- Confirm processes actually need unavailable resources
- Verify circular wait condition exists
- Check allocation state creates dependency cycle

## 🤝 Contributing

This is an educational project. Feel free to:
- Add new visualization modes
- Implement additional algorithms
- Enhance the UI/UX
- Add more recovery strategies
- Create test suites

## 📝 License

This project is created for educational purposes.

## 👨‍💻 Development

Built with:
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool

---

**Made with ❤️ for Operating Systems students**
