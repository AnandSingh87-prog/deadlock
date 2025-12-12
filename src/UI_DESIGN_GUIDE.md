# UI Design Guide - Deadlock Prevention & Recovery Toolkit

## 🎨 Design Philosophy

### Core Principles
1. **Dark Theme** - Reduces eye strain during long study sessions
2. **Gradient Accents** - Modern, engaging visual hierarchy
3. **Color-Coded Feedback** - Instant understanding of system state
4. **Spacious Layout** - Breathing room between components
5. **Responsive Design** - Works on desktop, tablet, and mobile

### Color System

#### Primary Colors
```
🔵 Cyan/Blue Gradients
   - Main actions, primary buttons
   - System analysis, general information
   - Hex: #06b6d4 → #3b82f6

🟢 Emerald/Teal Gradients
   - Success states, safe conditions
   - Approved requests, no deadlock
   - Hex: #10b981 → #14b8a6

🟡 Amber/Yellow Gradients
   - Warnings, unsafe states
   - Recovery actions, preemption
   - Hex: #f59e0b → #eab308

🔴 Red/Orange Gradients
   - Errors, deadlock detected
   - Denied requests, termination
   - Hex: #ef4444 → #f97316

⚪ Slate Shades
   - Background, borders, text
   - Neutral UI elements
   - Range: slate-950 to slate-100
```

---

## 📐 Layout Structure

### Overall Application Layout

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER                                                     │
│  ┌─────┐ Deadlock Prevention & Recovery Toolkit           │
│  │ 🛡️  │ Operating System Resource Management Simulator    │
│  └─────┘                                                    │
├─────────────────────────────────────────────────────────────┤
│  NAVIGATION TABS                                            │
│  [System Setup] [Banker's Algorithm] [Detection] [Simulate]│
│       ─────                                                  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  MAIN CONTENT AREA                                          │
│  (Changes based on active tab)                              │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │                                                     │    │
│  │                                                     │    │
│  │                                                     │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│  FOOTER                                                      │
│  Built with React & TypeScript • OS Simulator               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🖼️ Tab Layouts

### 1. System Setup Tab

```
┌─────────────────────────────────────────────────────────────┐
│  SYSTEM SETUP                                                │
├──────────────────────────┬──────────────────────────────────┤
│                          │                                  │
│  RESOURCE MANAGER        │  PROCESS MANAGER                 │
│  ┌──────────────────┐   │  ┌──────────────────────────┐   │
│  │ 💾 Resource Types│   │  │ 💻 Processes             │   │
│  │                  │   │  │                          │   │
│  │ [Add Resource]   │   │  │ [Add Process]            │   │
│  │                  │   │  │                          │   │
│  │ ┌──────────────┐ │   │  │ ┌──────────────────┐   │   │
│  │ │ R1: 10 units │ │   │  │ │ P0               │   │   │
│  │ └──────────────┘ │   │  │ │ Alloc: [0,1,0]   │   │   │
│  │ ┌──────────────┐ │   │  │ │ Max:   [7,5,3]   │   │   │
│  │ │ R2: 5 units  │ │   │  │ └──────────────────┘   │   │
│  │ └──────────────┘ │   │  │ ┌──────────────────┐   │   │
│  │ ┌──────────────┐ │   │  │ │ P1               │   │   │
│  │ │ R3: 7 units  │ │   │  │ │ Alloc: [2,0,0]   │   │   │
│  │ └──────────────┘ │   │  │ │ Max:   [3,2,2]   │   │   │
│  └──────────────────┘   │  │ └──────────────────┘   │   │
│                          │  └──────────────────────────┘   │
├──────────────────────────┴──────────────────────────────────┤
│  ALLOCATION MATRICES                                         │
│  ┌──────────────┬──────────────┬──────────────┐            │
│  │ 🟢 Allocation │ 🟣 Maximum   │ 🟡 Need      │            │
│  │              │              │              │            │
│  │ Process  R1  │ Process  R1  │ Process  R1  │            │
│  │ ───────────  │ ───────────  │ ───────────  │            │
│  │ P0        0  │ P0        7  │ P0        7  │            │
│  │ P1        2  │ P1        3  │ P1        1  │            │
│  └──────────────┴──────────────┴──────────────┘            │
│                                                              │
│  📈 Available Resources: [3, 3, 2]                          │
└─────────────────────────────────────────────────────────────┘
```

### 2. Banker's Algorithm Tab

```
┌─────────────────────────────────────────────────────────────┐
│  BANKER'S ALGORITHM                                          │
├─────────────────────────────────────────────────────────────┤
│  SAFETY ALGORITHM                                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🛡️ Safety Check                    [▶️ Run Check]   │   │
│  │                                                      │   │
│  │ ┌──────────────────────────────────────────────┐   │   │
│  │ │ ✅ System is SAFE                            │   │   │
│  │ │                                               │   │   │
│  │ │ Safe Sequence:                                │   │   │
│  │ │ [P1] → [P3] → [P4] → [P0] → [P2]            │   │   │
│  │ └──────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  RESOURCE REQUEST                                            │
│  ┌──────────────────────────┬─────────────────────────┐    │
│  │ ➡️ Request Resources     │ 📊 Available Resources  │    │
│  │                          │                         │    │
│  │ Process: [P1 ▼]         │ R1: [███░░░░] 3/10     │    │
│  │                          │ R2: [██████░] 3/5      │    │
│  │ Request Vector:          │ R3: [████░░░] 2/7      │    │
│  │ R1: [1] R2: [0] R3: [2] │                         │    │
│  │                          │                         │    │
│  │ [▶️ Request Resources]   │                         │    │
│  │                          │                         │    │
│  │ ┌──────────────────────┐ │                         │    │
│  │ │ ✅ Request APPROVED  │ │                         │    │
│  │ │ System remains safe  │ │                         │    │
│  │ └──────────────────────┘ │                         │    │
│  └──────────────────────────┴─────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│  ALGORITHM LOG                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 📋 Execution Log                       [🗑️ Clear]   │   │
│  │                                                      │   │
│  │ ✅ 14:23:45  Safety Check: SAFE                     │   │
│  │    Safe sequence: P1 → P3 → P4 → P0 → P2           │   │
│  │                                                      │   │
│  │ ✅ 14:24:12  Request APPROVED for P1                │   │
│  │    Granted: [1, 0, 2]                               │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 3. Deadlock Detection Tab

```
┌─────────────────────────────────────────────────────────────┐
│  DEADLOCK DETECTION                                          │
├─────────────────────────────────────────────────────────────┤
│  DETECTION                                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ⚠️ Deadlock Detection           [▶️ Detect Deadlock] │   │
│  │                                                      │   │
│  │ ┌──────────────────────────────────────────────┐   │   │
│  │ │ ❌ DEADLOCK DETECTED                          │   │   │
│  │ │                                               │   │   │
│  │ │ Found 1 cycle(s) in Wait-For Graph           │   │   │
│  │ │ Deadlocked: [P0] [P1] [P2]                   │   │   │
│  │ └──────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  WAIT-FOR GRAPH                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🔗 Wait-For Graph Visualization                      │   │
│  │                                                      │   │
│  │           (P1)                                       │   │
│  │           ↗   ↖                                      │   │
│  │         ↗       ↖                                    │   │
│  │      (P0) ─────→ (P2)                               │   │
│  │         ↖       ↗                                    │   │
│  │           ↖   ↗                                      │   │
│  │           (P3)                                       │   │
│  │                                                      │   │
│  │ Legend: 🔴 Deadlocked  ⚪ Safe  ─ Wait  ━ Cycle     │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  RECOVERY                                                    │
│  ┌──────────────────────────┬──────────────────────────┐   │
│  │ ⚡ Recovery Strategy      │                          │   │
│  │                          │                          │   │
│  │ ┌──────────────────────┐ │ ┌──────────────────┐   │   │
│  │ │ ✅ Terminate Process │ │ │ ⚡ Preempt Resource│  │   │
│  │ │                      │ │ │                  │   │   │
│  │ │ Kill process, lose   │ │ │ Rollback process │   │   │
│  │ │ all work             │ │ │ and restart      │   │   │
│  │ └──────────────────────┘ │ └──────────────────┘   │   │
│  │                          │                          │   │
│  │    [⚡ Execute Recovery]  │                          │   │
│  └──────────────────────────┴──────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 4. Simulation Tab

```
┌─────────────────────────────────────────────────────────────┐
│  SIMULATION                                                  │
├─────────────────────────────────────────────────────────────┤
│  CONTROLS                                                    │
│  ┌──────────────────────────┬──────────────────────────┐   │
│  │ 🎮 Simulation            │ 📊 Analysis              │   │
│  │                          │                          │   │
│  │ Speed: [━━━━━░░░] 1000ms│ Processes: 5             │   │
│  │                          │ Resources: 3             │   │
│  │ Progress: 3/10 steps     │ Allocations: 15          │   │
│  │ [████░░░░░░] 30%         │                          │   │
│  │                          │ [▶️ Run Full Analysis]   │   │
│  │ ┌─────┐ ┌─────┐         │                          │   │
│  │ │ 🔄  │ │ ⏭️  │         │                          │   │
│  │ │ Gen │ │ Step│         │                          │   │
│  │ └─────┘ └─────┘         │                          │   │
│  │ ┌─────┐ ┌─────┐         │                          │   │
│  │ │ ▶️  │ │ 🔄  │         │                          │   │
│  │ │ Auto│ │Reset│         │                          │   │
│  │ └─────┘ └─────┘         │                          │   │
│  └──────────────────────────┴──────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  CURRENT STEP                                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Step 3: P1 request [1, 0, 2]                        │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  ALGORITHM LOG                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ✅ Step 1: P3 request [0, 1, 1] GRANTED             │   │
│  │ ✅ Step 2: P1 request [1, 0, 0] GRANTED             │   │
│  │ ✅ Step 3: P1 request [1, 0, 2] GRANTED             │   │
│  │ ⚠️ Step 4: P0 request [5, 0, 0] DENIED              │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Component Design Details

### Card Component Pattern

```
┌─────────────────────────────────────────────────────────┐
│ ┌───┐ Component Title                      [Action Btn] │
│ │ 🎨│ Subtitle description                               │
│ └───┘                                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Content Area                                            │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │ Nested card with darker background            │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
└─────────────────────────────────────────────────────────┘

CSS Classes:
- Container: bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6
- Icon box: w-10 h-10 bg-gradient-to-br rounded-lg
- Nested: bg-slate-800/30 rounded-xl p-4 border border-slate-700/50
```

### Button Styles

```
Primary Button (Gradient):
┌──────────────────────┐
│  ▶️ Action Text      │
└──────────────────────┘
bg-gradient-to-r from-cyan-500 to-blue-500
hover:from-cyan-600 hover:to-blue-600
text-white px-6 py-3 rounded-lg

Secondary Button (Solid):
┌──────────────────────┐
│  🔄 Secondary        │
└──────────────────────┘
bg-slate-700 hover:bg-slate-600
text-slate-100 px-4 py-3 rounded-lg

Success Button:
bg-gradient-to-r from-emerald-500 to-teal-500

Warning Button:
bg-gradient-to-r from-amber-500 to-yellow-500

Danger Button:
bg-gradient-to-r from-red-500 to-orange-500
```

### Input Fields

```
Text Input:
┌────────────────────────────┐
│ Resource Name              │
└────────────────────────────┘
bg-slate-900 border border-slate-700 rounded-lg
px-4 py-2 text-slate-100
focus:outline-none focus:border-cyan-500

Number Input:
┌──────┐
│  10  │
└──────┘
bg-slate-900 border border-slate-700 rounded-lg
px-3 py-2 text-slate-100 text-center
```

### Tables

```
┌─────────┬────┬────┬────┐
│ Process │ R1 │ R2 │ R3 │
├─────────┼────┼────┼────┤
│ P0      │  0 │  1 │  0 │
│ P1      │  2 │  0 │  0 │
│ P2      │  3 │  0 │  2 │
└─────────┴────┴────┴────┘

Header: text-slate-400 px-3 py-2
Rows: text-slate-100 px-3 py-2 hover:bg-slate-700/20
Border: border-b border-slate-700
```

### Status Badges

```
Safe State:
┌──────────────┐
│ ✅ SAFE      │
└──────────────┘
bg-emerald-500/10 border-emerald-500/30 text-emerald-400

Unsafe State:
┌──────────────┐
│ ⚠️ UNSAFE    │
└──────────────┘
bg-amber-500/10 border-amber-500/30 text-amber-400

Deadlock:
┌──────────────────┐
│ ❌ DEADLOCK      │
└──────────────────┘
bg-red-500/10 border-red-500/30 text-red-400
```

### Progress Bars

```
Resource Availability:
R1: [███████░░░] 7/10
    ─────────────
    bg-slate-700 (track)
    bg-gradient-to-r from-cyan-500 to-blue-500 (fill)

Simulation Progress:
Step 5/10 [█████░░░░░] 50%
```

---

## 📱 Responsive Design

### Desktop (1200px+)

```
┌───────────────────────────────────────────────┐
│               Full Width Layout               │
│  ┌─────────────────┐  ┌─────────────────┐   │
│  │  Left Column    │  │  Right Column   │   │
│  │                 │  │                 │   │
│  └─────────────────┘  └─────────────────┘   │
│                                               │
│  ┌─────────────────────────────────────────┐│
│  │         Full Width Bottom Section       ││
│  └─────────────────────────────────────────┘│
└───────────────────────────────────────────────┘
```

### Tablet (768px - 1199px)

```
┌──────────────────────────────────┐
│      Two Column Layout           │
│  ┌──────────┐  ┌──────────┐     │
│  │  Column  │  │  Column  │     │
│  └──────────┘  └──────────┘     │
│                                  │
│  ┌────────────────────────────┐ │
│  │    Stacked Sections        │ │
│  └────────────────────────────┘ │
└──────────────────────────────────┘
```

### Mobile (< 768px)

```
┌─────────────────┐
│  Single Column  │
│  ┌───────────┐  │
│  │  Section  │  │
│  └───────────┘  │
│  ┌───────────┐  │
│  │  Section  │  │
│  └───────────┘  │
│  ┌───────────┐  │
│  │  Section  │  │
│  └───────────┘  │
└─────────────────┘

Responsive Classes:
- grid lg:grid-cols-2
- flex flex-col md:flex-row
- hidden md:block
- text-sm md:text-base
```

---

## 🎭 Animation & Transitions

### Hover Effects

```css
/* Button Hover */
transition: all 0.3s ease
hover:scale-105
hover:shadow-lg

/* Card Hover */
transition: border-color 0.3s
hover:border-cyan-500/30

/* Tab Hover */
transition: color 0.2s
hover:text-slate-300
```

### Active States

```css
/* Active Tab */
text-cyan-400
└─── (underline with gradient)

/* Button Active */
active:scale-95
```

### Loading States

```css
/* Shimmer Effect */
animate-pulse
bg-slate-700/50
```

---

## 🖌️ Icon Usage

### Icon Library: Lucide React

```typescript
// System Icons
<Shield />      // Security, Banker's Algorithm
<Activity />    // Processes, Activity
<Database />    // Resources
<Cpu />         // CPU/Process management
<Network />     // Graph visualization

// Action Icons
<Play />        // Start, Execute
<Pause />       // Pause simulation
<SkipForward /> // Next step
<RotateCcw />   // Reset, Regenerate

// Status Icons
<CheckCircle /> // Success
<XCircle />     // Error
<AlertTriangle/> // Warning
<Info />        // Information

// Utility Icons
<Trash2 />      // Delete
<Plus />        // Add
<ArrowRight />  // Next, Sequence
<Zap />         // Recovery, Quick action
```

---

## 🎯 Accessibility

### Color Contrast
- All text meets WCAG AA standards
- Minimum contrast ratio: 4.5:1
- Status colors distinguishable without color

### Focus States
- Visible focus rings on all interactive elements
- Keyboard navigation supported
- Tab order follows visual flow

### Screen Readers
- Semantic HTML elements
- ARIA labels on icon buttons
- Status announcements on state changes

---

## 💎 Design Tokens (CSS Variables)

```css
/* Spacing */
--space-xs: 0.25rem;    /* 4px */
--space-sm: 0.5rem;     /* 8px */
--space-md: 1rem;       /* 16px */
--space-lg: 1.5rem;     /* 24px */
--space-xl: 2rem;       /* 32px */

/* Border Radius */
--radius-sm: 0.5rem;    /* 8px */
--radius-md: 0.75rem;   /* 12px */
--radius-lg: 1rem;      /* 16px */
--radius-xl: 1.5rem;    /* 24px */

/* Shadows */
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);

/* Gradients */
--gradient-primary: linear-gradient(to right, #06b6d4, #3b82f6);
--gradient-success: linear-gradient(to right, #10b981, #14b8a6);
--gradient-warning: linear-gradient(to right, #f59e0b, #eab308);
--gradient-danger: linear-gradient(to right, #ef4444, #f97316);
```

---

## 🎨 Component Examples

### Example 1: Resource Card

```jsx
<div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
  <div className="flex items-center gap-4">
    <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
      <span className="text-emerald-400">R1</span>
    </div>
    <div className="flex-1">
      <div className="text-slate-300">R1</div>
      <div className="text-slate-500">Total: 10 units</div>
    </div>
    <input
      type="number"
      className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1"
      value={10}
    />
  </div>
</div>
```

### Example 2: Status Alert

```jsx
<div className="rounded-xl p-6 border-2 bg-emerald-500/10 border-emerald-500/30">
  <div className="flex items-start gap-4">
    <CheckCircle className="w-8 h-8 text-emerald-400" />
    <div>
      <h3 className="text-emerald-400 mb-2">System is SAFE</h3>
      <p className="text-slate-300">Safe sequence: P1 → P3 → P0 → P2</p>
    </div>
  </div>
</div>
```

### Example 3: Action Button

```jsx
<button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all">
  <Play className="w-4 h-4" />
  Run Safety Check
</button>
```

---

**This design system ensures a consistent, modern, and educational user experience throughout the application.**
