# 🔐 Automated Lock System — Interactive Flowchart & Control Flow Simulator

An interactive web application built based on the **Automated Lock System** algorithm and pseudocode specification. As the user enters inputs or tests scenarios, the application **dynamically highlights the exact flow of control** across the flowchart, animates state transitions, illuminates traversed paths with glowing conduits, and synchronizes with real-time algorithm pseudocode.

---

## 🚀 Quick Start

You can open the web app in either of two ways:

### Option 1: Open Directly in Any Browser
- Double-click `index.html` or open it with Google Chrome, Microsoft Edge, Firefox, or Safari. (No installation or build step needed!)

### Option 2: Run via Node Local Server
```bash
npm start
# or: node server.js
```
Then visit: `http://localhost:3000/`

---

## 🧠 Algorithmic Logic & Flowchart Mapping

The flowchart directly mirrors the specification in your reference document:

1. **System Boot (`START` -> `INIT`)**:
   - `attempts = 0`
   - `door = LOCKED`
2. **Authentication Method Selection (`SELECT_AUTH`)**:
   - Branch A: **Fingerprint** (`FP_SCAN`)
   - Branch B: **Passcode** (`INPUT_PASSCODE`)
3. **Fingerprint Evaluation**:
   - **Quality Check (`FP_QUALITY`)**:
     - If *Unclear*: Triggers `"Unable to scan"` message & Rescan loop (`FP_UNCLEAR` -> `FP_SCAN`).
     - If *Clear*: Evaluates match.
   - **Match Check (`FP_MATCH`)**:
     - If *Match*: Grants access (`GRANT_ACCESS` -> `LOCK_AFTER_SESSION` -> `STOP`).
     - If *Mismatch*: Triggers `"Fingerprint mismatch"` & redirects to Passcode (`FP_MISMATCH` -> `INPUT_PASSCODE`).
4. **Passcode & 3-Attempt Monitoring**:
   - User inputs 4-digit PIN.
   - If *Correct* (`1234`): Unlocks door (`GRANT_ACCESS`).
   - If *Incorrect*: Increments `attempts = attempts + 1`.
     - If `attempts < 3`: Loops back to `INPUT_PASSCODE`.
     - If `attempts = 3`: Initiates security lockout (`TEMP_LOCK`).
5. **Temporary Lockout & Remote Owner Notification (`TEMP_LOCK` -> `NOTIFY_OWNER`)**:
   - Triggers temporary security lockdown.
   - Starts 5-minute cooldown timer.
   - Dispatches emergency alert to Owner's Mobile Device interface.
   - **Owner Decision (`OWNER_DECISION`)**:
     - If *Approves*: Grants access remotely (`GRANT_ACCESS`).
     - If *Denies*: Keeps door locked (`KEEP_LOCKED`) and activates Emergency Passcode option (`EMERGENCY_PROMPT`).
6. **Emergency Override Option**:
   - If Emergency Code (`9999`) matches: Door unlocks (`GRANT_ACCESS`).
   - If Denied / Incorrect: System locks out completely (`ACCESS_DENIED` -> `STOP`).
7. **Session Completion**:
   - `LOCK_AFTER_SESSION` -> `STOP`.

---

## 🌟 Key Features

- **Dynamic Flow of Control Highlighting**:
  - Traversed nodes glow neon cyan / emerald / rose.
  - Directional connection paths animate with marching dashed pulses.
  - Visited history trail keeps prior execution steps visible.
- **Synchronized Pseudocode Tracker**:
  - Highlights the exact lines of pseudocode corresponding to the current state in real time.
- **Live Hardware Simulator**:
  - OLED Display with animated messages and progress bars.
  - Tactile Biometric Scanner simulation (Clear, Unclear, Mismatch).
  - Physical numeric Keypad (0-9, Clear, Enter, quick auto-fill buttons).
  - Smartphone notification simulation for remote Owner approval / denial.
  - 5-Minute lockout timer with fast-forward button.
- **8 Pre-Configured Demo Scenarios**:
  - 1. Fingerprint Success (Clear & Matched)
  - 2. Unclear Fingerprint (Rescan loop -> Success)
  - 3. Fingerprint Mismatch -> Automatic Passcode Redirect
  - 4. Direct Passcode Success
  - 5. Passcode Retry (1 Failure -> Retry -> Success)
  - 6. 3 Passcode Failures -> Owner Approves
  - 7. 3 Failures -> Owner Denies -> Emergency PIN Valid
  - 8. 3 Failures -> Owner Denies -> Emergency PIN Invalid (Lockout)
- **Built-in Sound Effects**:
  - Key clicks, biometric scanner sweeps, access granted chimes, warning buzzers, and alarm sirens (synthesized via Web Audio API, with mute toggle).
- **Interactive SVG Controls**:
  - Smooth Zoom In / Zoom Out / Fit to View.
  - Click-and-drag mouse panning across the flowchart canvas.

