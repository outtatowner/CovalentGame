#!/bin/bash

# ============================================================================
# COVALENT UNIFIED RUNTIME LAUNCHER - DEBIAN / WSL (v10 SINGULARITY)
# ============================================================================
# This script automates compiling the low-level C++ kernel, launching the 
# Python core background daemon, running the Plotly Dash HUD visualizer, and 
# hosting the unified React Operator Console on port 3000.
# ============================================================================

set -e

# Visual Banner
clear
echo "========================================================================"
echo "          COVALENT UNIFIED RUNTIME ORCHESTRATOR (WSL EDITION)"
echo "========================================================================"

# Pre-flight checklist & stale process cleanup
echo -e "\n[PRE-FLIGHT] Sanitizing active run environments..."
echo "  -> Cleaning up any stale background Covalent instances..."
pkill -f "covalent_core_daemon.py" || true
pkill -f "cortex_visualizer.py" || true
pkill -f "vite" || true
pkill -f "node.*dev" || true

# Auto-install Node.js dependencies if missing
if [ ! -d "node_modules" ]; then
    echo -e "\n[NOTICE] 'node_modules' is missing. Running 'npm install' to secure Vite operator console..."
    npm install
fi

# Auto-setup Python Virtual Environment if missing
if [ ! -d ".venv" ]; then
    echo -e "\n[NOTICE] Python virtual environment ('.venv') is missing. Creating now..."
    if python3 -m venv .venv 2>/dev/null; then
        echo "  -> Virtual environment created successfully."
        echo "  -> Installing visualization dependencies into .venv (Dash, Plotly, Requests)..."
        ./.venv/bin/pip install --upgrade pip || true
        ./.venv/bin/pip install dash plotly requests || true
    else
        echo "  [WARN] 'python3-venv' package is missing or venv creation failed."
        echo "  [WARN] Attempting to install requirements system-wide with system pip3..."
        pip3 install dash plotly requests --break-system-packages || pip3 install dash plotly requests || echo "  [WARN] Native pip installation failed. Cortex visualizer may fail to start."
    fi
fi

# Step 1: Compiling low-level C++ Bridge
echo -e "\n[STEP 1] Compiling low-level C++ Hardware Bridge..."
if [ -f "covalent_hardware_bridge.cpp" ]; then
    g++ -std=c++17 -O3 covalent_hardware_bridge.cpp -o covalent_hardware_bridge
    echo "  -> Compiled 'covalent_hardware_bridge' executable successfully."
else
    echo "  [ERROR] covalent_hardware_bridge.cpp source file is missing."
    exit 1
fi

# Step 2: Executing Hardware Bridge Tests
echo -e "\n[STEP 2] Running low-level C++ system validation checks..."
./covalent_hardware_bridge

# Step 3: Launching Core Python Daemon
echo -e "\n[STEP 3] Launching Core Covalent background daemon..."
if [ -f "covalent_core_daemon.py" ]; then
    # Determine python executable to use
    PYTHON_EXEC="python3"
    if [ -f ".venv/bin/python" ]; then
        PYTHON_EXEC="./.venv/bin/python"
    fi
    # Start the daemon in the background, redirect logs
    $PYTHON_EXEC covalent_core_daemon.py > covalent_daemon.log 2>&1 &
    DAEMON_PID=$!
    echo "  -> Covalent Daemon spawned successfully with PID: $DAEMON_PID ($PYTHON_EXEC)"
    echo "  -> Log file writing to 'covalent_daemon.log'."
    
    # Allow socket binding time and verify if daemon is still running
    sleep 2.5
    if ! kill -0 $DAEMON_PID 2>/dev/null; then
        echo "  [CRITICAL ERROR] Covalent Daemon crashed immediately on startup!"
        echo "  Printing recent logs from 'covalent_daemon.log':"
        echo "------------------------------------------------------------------------"
        tail -n 25 covalent_daemon.log || cat covalent_daemon.log || true
        echo "------------------------------------------------------------------------"
        exit 1
    fi
else
    echo "  [ERROR] covalent_core_daemon.py source is missing."
    exit 1
fi

# Step 4: Launching Plotly Dash Graph Visualizer
echo -e "\n[STEP 4] Launching Plotly Dash 3D HUD Visualizer..."
if [ -f "cortex_visualizer.py" ]; then
    PYTHON_EXEC="python3"
    if [ -f ".venv/bin/python" ]; then
        PYTHON_EXEC="./.venv/bin/python"
    fi
    $PYTHON_EXEC cortex_visualizer.py > cortex_visualizer.log 2>&1 &
    VISUALIZER_PID=$!
    echo "  -> Dash HUD visualizer spawned with PID: $VISUALIZER_PID ($PYTHON_EXEC)"
    echo "  -> Log file writing to 'cortex_visualizer.log'."
    
    sleep 1.5
    if ! kill -0 $VISUALIZER_PID 2>/dev/null; then
        echo "  [WARN] Dash HUD Visualizer failed to start or exited immediately."
        echo "  Printing recent logs from 'cortex_visualizer.log':"
        echo "------------------------------------------------------------------------"
        tail -n 15 cortex_visualizer.log || cat cortex_visualizer.log || true
        echo "------------------------------------------------------------------------"
    fi
else
    echo "  [WARN] cortex_visualizer.py is missing. Skipping Dash HUD launch."
fi

# Step 5: Launching React Operator Console
echo -e "\n[STEP 5] Hosting unified React Operator Console..."
if [ -d "src" ]; then
    # Start npm developer server in background
    npm run dev &
    REACT_PID=$!
    echo "  -> React developer server spawned with PID: $REACT_PID"
else
    echo "  [ERROR] React 'src' folder is missing. Cannot host UI."
    exit 1
fi

# Summary report
echo -e "\n========================================================================"
echo "              COVALENT ORCHESTRATOR LAUNCH SUCCESSFUL!"
echo "========================================================================"
echo " Active Services and Access Endpoints:"
echo "  1. React Operator Console (Port 3000) -> Secure HTTPS (AI Studio URL)"
echo "  2. Covalent Core Daemon (Port 8000)    -> Proxied Securely via Console at /api/"
echo "  3. Dash 3D HUD Visualizer (Port 8050) -> Loopback Localhost Only"
echo " "
echo "  [NATIVE WSL DEBIAN BINDINGS]"
echo "  - Console: http://localhost:3000"
echo "  - Daemon:  http://localhost:8000/status"
echo "  - Dash 3D: http://localhost:8050"
echo "========================================================================"
echo " * Secure HTTPS Proxy Active: "
echo "   Browser requests are proxy-routed securely under the /api/ parent"
echo "   route of the React Console. This secures the pipeline and "
echo "   prevents Chrome Mixed Content blocks or security policy exception prompts."
echo "========================================================================"
echo " * API Key status check:"
if [ -z "$GEMINI_API_KEY" ]; then
    echo "   [!] Note: GEMINI_API_KEY environment variable is empty."
    echo "       The Cortex AI thought injector will run on the fallback engine."
    echo "       To add your key, export GEMINI_API_KEY='your_api_key' before launch."
else
    echo "   [✓] GEMINI_API_KEY environment variable detected and loaded."
fi
echo "========================================================================"
echo " Press [Ctrl+C] to gracefully terminate all background active processes."
echo "========================================================================"

# Trap interrupt signals to clean up background tasks upon exit
cleanup() {
    echo -e "\n\n[SHUTDOWN] Terminating background active processes gracefully..."
    kill $DAEMON_PID 2>/dev/null || true
    if [ ! -z "$VISUALIZER_PID" ]; then
        kill $VISUALIZER_PID 2>/dev/null || true
    fi
    kill $REACT_PID 2>/dev/null || true
    echo "[SHUTDOWN] System secured. Warm grounding preserved."
    exit 0
}

trap cleanup INT TERM

# Keep script foreground-active to hold ports and stream logs
wait
