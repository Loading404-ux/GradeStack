# Design System

A high-contrast, dark developer dashboard inspired by structured DSA sheet trackers. Clean, scannable, and progress-focused.

## 1. Color Tokens
- **Canvas Background:** `#0B0F19`
- **Card / Sidebar Surface:** `#111827`
- **Hairline Border:** `rgba(255, 255, 255, 0.08)` (`border-white/10`)
- **Primary Accent:** `#3B82F6` (Electric Blue)
- **Hero Glow:** `bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.15),_transparent_60%)]`
- **Difficulty Badges:**
  - Easy: `#22C55E` (`bg-emerald-500/15 text-emerald-400`)
  - Medium: `#F59E0B` (`bg-amber-500/15 text-amber-400`)
  - Hard: `#EF4444` (`bg-red-500/15 text-red-400`)
- **Streak Heatmap (Green Scale):**
  - 0 solves: `#1F2937`
  - 1 solve: `#14532D`
  - 2–3 solves: `#15803D`
  - 4+ solves: `#22C55E`

## 2. Typography
- **UI & Headings:** `Inter` or `Plus Jakarta Sans`
- **Code, Counts, & Timers:** `JetBrains Mono`

## 3. 3-Column Dashboard Layout
1. **Left Sidebar (Collapsible):**
   - Logo: **GreatStack**
   - Nav Links: `Dashboard`, `Course / Semester`, `DSA Folders`, `Answer Sheet Analyzer`, `Classroom Alarms`
2. **Center Main Canvas:**
   - Hero Header: Title + total solved summary + subtle blue radial glow
   - Filter Bar: `Difficulty`, `Category (DSA / Course)`, `Search`
   - Folder Accordions: Clean rows displaying **only** `Status`, `Problem Title`, `Difficulty`, `Practice (</>)`, and `Hints`. (No empty YouTube/Company placeholder columns.)
3. **Right Sticky Panel:**
   - Circular **Total Progress** ring
   - Easy / Medium / Hard progress bars
   - **GitHub-style Red Streak Heatmap** (unique solves per day)
   - **Next Assignment Deadline** alarm card

## 4. Split-Screen Coding Editor (`/solve/:slug`)
- **Left Pane:** Problem statement (Markdown), constraints, and 3 sample test cases.
- **Right Pane:** Monaco/CodeMirror editor, language selector (`C`, `C++`, `Java`, `Python`), `Run` (sample tests) & `Submit` (hidden tests) buttons, and output console.