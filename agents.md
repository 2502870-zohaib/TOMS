# Project Overview

The Tactical Operations Management System (TOMS) is a sophisticated military team and operations management web application built with React, TypeScript, and Tailwind CSS. It's designed to manage military operations, personnel, vehicles, and teams across various branches of service (Infantry, Armored, Artillery, Air Support, Recon, Engineering, and Logistics).

This file serves as the **Single Source of Truth** for the entire project. All architectural decisions, dataflows, and dependencies must be reflected here. No changes should contradict this file.

# Architecture

- **Frontend Framework**: React 18.3.1 - Modern React with hooks
- **Language**: TypeScript - Type-safe JavaScript
- **Build Tool**: Vite 6.3.5 - Ultra-fast build tool and dev server
- **Styling**: Tailwind CSS 4.1.12 - Utility-first CSS framework
- **State Management**: Pure React hooks (useState, useEffect). No external state library. Parent-child prop drilling and callbacks for communication.
- **Form Handling**: Controlled components (value + onChange), real-time validation via `useEffect`, dynamic form fields based on selections.

# File Structure (Tree + Explanation)

```
/workspaces/default/code/
├── src/
│   ├── app/
│   │   ├── App.tsx                    # Main application entry point. Holds global state (user, operationData, teams).
│   │   └── components/
│   │       ├── LoginPage.tsx          # Authentication interface with role-based access.
│   │       ├── Header.tsx             # Top navigation bar.
│   │       ├── Sidebar.tsx            # Collapsible navigation menu.
│   │       ├── Dashboard.tsx          # Operations overview.
│   │       ├── OperationPage.tsx      # Operation details/planning.
│   │       ├── OperationNameModal.tsx # Initial setup modal for operation data.
│   │       ├── TeamsManagement.tsx    # Team list and management.
│   │       ├── TeamDetailPage.tsx     # Individual team details view.
│   │       ├── AddNewTeam.tsx         # CORE FEATURE: Comprehensive team creation across all military branches with validation.
│   │       ├── ui/                    # Reusable UI components from Radix UI / Shadcn UI (40+ files).
│   │       └── figma/
│   │           └── ImageWithFallback.tsx
│   └── styles/
│       ├── theme.css                  # CSS variables & design tokens.
│       ├── tailwind.css               # Tailwind imports.
│       ├── index.css                  # Global styles.
│       └── fonts.css                  # Font imports.
├── package.json                       # Dependencies and scripts.
└── vite.config.ts                     # Build configuration and Figma asset resolver.
```

# Component Hierarchy

```
App (Top-Level State Manager)
 ├── LoginPage (If not authenticated)
 ├── OperationNameModal (If no operation data)
 ├── Sidebar (Navigation)
 ├── Header
 └── Main Content Area (Dynamic based on active route)
      ├── Dashboard (Operation Overview & passing teams)
      ├── OperationPage
      └── Teams Area
           ├── TeamsManagement (List View)
           ├── AddNewTeam (Creation Form - Generates Hierarchy -> Ranks -> Crew Validation)
           └── TeamDetailPage (Read-only View)
```

# Data Flow

End-to-End Traces:
1. **Authentication**: `UI interaction` (login submit) → `component` (LoginPage) → `role/email` → `App.tsx state` (`user` set) → `UI update` (Dashboard opens).
2. **Operation Init**: `UI interaction` → `OperationNameModal` → `submit` → `App.tsx state` (`operationData` set) → `UI update`.
3. **Adding a Team**:
   - `UI interaction` (clicks "Add New Team") → `App.tsx state` (`showAddTeam` true) → `AddNewTeam component` loads.
   - `component` (AddNewTeam) → user sets parameters (Branch, Hierarchy) → `state` (dynamic calculations for crew/tanks).
   - `UI update` (auto-generates personnel and crew positions).
   - `UI interaction` (save) → `AddNewTeam` calls callback → `App.tsx` handles `onSaveTeam` → updates `teams` array state.
   - `UI update` (TeamsManagement rerenders with new team).

# API Layer

- Currently operates mostly in memory with pure React state.
- (If external APIs are introduced, endpoints and request/response structures will go here.)

# Dependencies

- `@emotion/react` & `@emotion/styled`: 11.14.x
- `@mui/icons-material` & `@mui/material`: 7.3.5 (Complex UI elements)
- `@radix-ui/*`: Foundational headless components for the design system.
- `class-variance-authority` (0.7.1), `clsx` (2.1.1), `tailwind-merge` (3.2.0): Tailwind class management and overriding.
- `lucide-react`: 0.487.0 (Military-themed icons)
- `motion`: 12.23.24 (Animations)
- `react-hook-form`: 7.55.0 (Form management)
- `recharts`: 2.15.2 (Data visualization)
- `sonner`: 2.0.3 (Toast notifications)
- `date-fns`: 3.6.0 (Date handling)
- `react-dnd` & `react-dnd-html5-backend`: 16.0.1 (Drag and Drop features)

# Design System (Figma Mapping)

- **Mapping Rules**: Auto-layout → flex/grid, Frames → components/pages, Variants → component states, Design tokens → CSS variables.
- **Color Palette (Tactical Theme)**:
  - Background: `#1B2B1B` (Dark olive green)
  - Foreground: `#E8EBE3` (Light cream)
  - Accent: `#5D4E37` (Brown/tan - tactical)
  - Card: `#2A3A2A` (Darker olive)
  - Destructive: `#8B3A3A` (Muted red for alerts)
- **Aesthetic**: Grid patterns, tactical borders, high contrast for readability, uppercase text for tactical elements, monospace for IDs.
- **UI Behaviors**: Status indicators (Green/Active, Yellow/Standby, Blue/Deployed, Red/Compromised). Hover effects on interactive cards.

# Rules & Constraints

- **Strict Mapping**: Every file must have a defined purpose in `agents.md`.
- **Dataflow Integrity**: Do not modify state structures or prop drilling without addressing upstream/downstream impact. No modification without understanding data flow.
- **UI Changes**: Match design intent, use existing CSS variables (tokens) from `theme.css`. Avoid hardcoding specific colors or paddings if tokens exist.
- **Complexity**: Do not rewrite entire files unless strictly required. Do not introduce Redux/Zustand or other state tools without extreme justification. Keep logic modular.
- **Dependency Guardrail**: Avoid redundant or overlapping libraries. Prefer existing utilities over new dependencies.
- **Validation Requirement**: Any code edit must self-check: Does this align with `agents.md`? Did I preserve data integrity? Did I reuse existing structures?

# Figma Design & System Specification (Auto-Generated)

## Figma System Overview
The TOMS system is modeled comprehensively in Figma, utilizing advanced auto-layout and component variants. All designs align tightly with military operations protocols, applying themes suited for low-light, high-contrast command center environments.

## Architecture & Tech Stack
- **Framework:** React 18.3.1 with TypeScript and Vite.
- **Styling:** Tailwind CSS 4.1.12, utilizing CSS variables scoped in `theme.css`.
- **State Management:** Pure React hooks (useState, useEffect) with strict parent-child prop passing.
- **UI Components:** Radix UI (headless), Material-UI (complex elements), Lucide React (icons).
- **Form Management:** React Hook Form 7.55.0.
- **Utilities:** React DnD (drag & drop), Recharts (visualization), Motion (animations), Sonner (toasts).

## Design System & Theme قواعد
- **Color Palette (Tactical Theme):** 
  - Background: `#1B2B1B` (Dark olive green)
  - Foreground: `#E8EBE3` (Light cream)
  - Accent: `#5D4E37` (Brown/tan)
  - Card: `#2A3A2A` (Darker olive)
  - Destructive: `#8B3A3A` (Muted red)
- **Typography & Aesthetics:** Grid patterns, tactical borders, uppercase text for visual hierarchy. Monospace fonts utilized specifically for Mission Codes and Personnel IDs. 
- **Status Indicators:** Green (Active), Yellow (Standby), Blue (Deployed), Red (Compromised/Destroyed).

## Application Flow
1. **Authentication:** Role-based (Commander, Operator, Analyst) access via `LoginPage.tsx`.
2. **Operation Init:** Configuration modal (`OperationNameModal.tsx`) captures operation details.
3. **Main Application:** `App.tsx` routes to Dashboard or Teams area, with sidebar navigation for seamless transitions.

## Core Features & Domain Logic
- **Infantry:** Supports Regular, Mountain, Mechanized (APC), Motorized, and SSG. Personnel generation includes matching ranks.
- **Armored Units:** Deep hierarchical structure enforcing regiment -> squadron -> troop limits. Calculates tank requirements based on hierarchy.
- **Artillery Units:** Towed, Self-Propelled, and Rocket types. Dynamic role switching adapts crew requirements based on artillery chosen.
- **Air Support:** Fighter jets (JF-17, F-16, etc.) and Helicopters. Filtering logic ensures only Officers pilot attack helicopters.

## Data Structures & Interfaces
```typescript
interface Personnel {
  id: string;                    // Internal UUID
  personnelId: string;           // Display ID (P-001, P-002, etc.)
  name: string;                  
  rank: string;                  // Pakistan Army rank
  roleType: string;              
  specialization: string;        
  status: "Active" | "Injured" | "Missing";
  assignedTo?: string;           
  assignedRole?: string;         
  specialRole?: string;          
}

interface VehicleConfig {
  id: string;                    
  type: string;                  
  category: string;              
  name: string;                  
  crew: { [key: string]: string }; 
  troopSlots: string[];          
}
```

## Data Flow & State Management
### Unified Data Flow (Figma + Codebase)
- **Component Communication:** The root `App.tsx` holds the single source of truth for global collections (like `teams[]`). Forms like `AddNewTeam.tsx` receive current states to validate and return constructed objects through callbacks (e.g., `onSaveTeam(newTeam)`).
- **Vehicle Assignment Lifecycle:** When role or configuration changes, personnel unassign automatically. Assigning personnel checks rank validity and double-assignment violations. 
- **Team Creation Flow:** UI Interaction (User clicks Add) -> Form Initialization (`AddNewTeam` mounts) -> Branch Configured -> Deep Hierarchy calculation triggers (e.g., 3 troops = 9 tanks) -> Personnel Auto-Generated -> Crew Validated -> Save Callback fires -> UI Rerenders via `App.tsx`.

## Component Mapping
- `App.tsx`: Global state holder (User, OperationData, Teams).
- `LoginPage.tsx`: Security and Role initialization.
- `Dashboard.tsx` & `OperationPage.tsx`: Visualization layer.
- `TeamsManagement.tsx`: Teams list viewer.
- `AddNewTeam.tsx`: Central logic hub for generating complex military structures.
- `TeamDetailPage.tsx`: Read-only team viewer.

## Validation & Dynamic Behavior
- **Squadron-Troop Constraints:** Strict boundaries (e.g., 0 Squadrons = Max 2 troops). Handled via `useEffect`.
- **Artillery Switcher:** Changing artillery class forcefully un-assigns incompatible personnel to "on-foot".
- **Rank Filters:** Commander positions strictly filter for Officers.

## UI/UX Patterns
- **Visual Hierarchy:** Left border accent bars, tactical corner brackets, subtle grid backgrounds.
- **Interactive States:** Hover effects on clickable cards, collapsable sidebars gracefully animated.
- **Figma Interpretation:** Auto-layout represented as flex/grid classes; Frame setups map to modular component pages.

## Technical Constraints & Patterns
- No external state container beyond React hooks unless absolutely justified.
- Avoid duplicate dependencies (e.g., don't add Axios if Fetch API is standard).
- Refactoring must preserve existing data traces.

## Local Development Setup & Execution

### How to Run Locally
This project has been set up to easily run on a local machine using the generated batch script or standard npm commands. It uses Vite as the development server to quickly compile and serve the React interface.

### Prerequisites
- Node.js (version >= 18)
- NPM or PNPM package manager installed globally

### Installation Steps
Dependencies are already documented in `package.json`. To set up the environment, you must install the node modules:
- Open the terminal at the repository root and run:
  ```bash
  npm install
  # or
  pnpm install
  ```

### Run Commands
We have provided a batch script for Windows users: `run_project.bat`. Running this will automatically install needed dependencies and start the Vite dev server.

Alternatively, via terminal:
- **Dev Server**: `npm run dev` or `pnpm dev`
- **Prod Build**: `npm run build`
- **Preview Prod**: `npm run preview`

### Troubleshooting
- **Missing modules / Vite errors:** Delete `node_modules` and run `npm install` again. Ensure `react`, `react-dom`, and `vite` are present in `package.json`.
- **"command not found: vite"**: Ensure your global execution path allows NPM scripts, or simply run `npx vite`.

## Artillery Structured Command System (Extended)
A secondary logic layer has been added to the Artillery branch to support structured configurations mirroring the complexity of Armored units.
- **Goal:** Regiment → Battery → Gun configuration.
- **Mode Isolation:** The `isStructuredArtilleryMode` state cleanly separates the Manual/Legacy and Structured logic blocks to prevent validation collision.
- **Constraints:** Battery 0 gives max 2 standalone guns. Battery 1+ gives `batteries * 3` guns. Regiment command gun unlocks at 2+ batteries and is excluded from the sequential battery distribution calculations.
- **Personnel Rank Assignments**: Regiment command targets Lt Colonel. Battery commands target Major. Stand-alone first gun (0 batteries) targets Captain. Regular guns target JCO.

## Codebase Refactor & Modularization (Enhanced Rules)

### Refactor Strategy Details
- **Architectural Shift:** Move monolithic components to a modular layout separating Types (`src/app/types`), Constants (`src/app/constants`), Logic (`src/app/logic`), Hooks (`src/app/hooks`), and pure UI (`src/app/components/features`).
- **Atomic Execution:** Operations MUST occur one concern at a time without batching large monolithic moves. We prioritize system stability over cleanliness.
- **Compatibility Layer Requirement:** During logic migrations, existing working code must remain active parallel to the new code until the replacement logic validates successfully.

### Extraction Safety Rules
- **No Full File Rewrites:** Files (especially `AddNewTeam.tsx`) cannot be fully rewritten in a single step.
- **Strict No Side-Effect Policy:** No extraction step is allowed to introduce new runtime side effects (no new APIs, no added timers).
- **Hooks vs Logic Rules:** 
  - Pure computations move to `logic/`.
  - React State dependent logic moves to `hooks/`.
- **Component Splitting Rules:** Break components exclusively based on distinct UI responsibility/Input-Output contracts, not strictly to arbitrarily lower line count.

### Dependency Mapping Rules
Before any phase execution, explicitly map and verify:
- All variable scopes
- All prop dependencies
- All state dependencies
- Event handlers and side effects

### Rollback Guidelines
- Every structural and refactor change MUST be independently reversible.
- If the compiler fails, the prior step must be reverted immediately.
- If runtime behavior breaks, revert the last change immediately instead of pushing fixes onto an unstable state.
