#!/bin/bash

# ============================================================================
# COVALENT SYSTEM DEPLOYMENT INSTALLER - DEBIAN / WSL (v10 SINGULARITY)
# ============================================================================
# This script automates preparing a clean Linux Debian environment (in WSL)
# to compile and run the combined C++ / Python core daemon and React UI.
# ============================================================================

set -e

# Visual formatting
echo "========================================================================"
echo "          COVALENT CORE & UI UNIFIED SYSTEM INSTALLER (WSL)"
echo "========================================================================"

# Step 1: Update debian apt registers
echo "\n[STEP 1] Updating Debian system package registry..."
sudo apt-get update -y

# Step 2: Install core build dependencies
echo "\n[STEP 2] Installing build-essential (GCC/G++ Compiler) & Python 3..."
sudo apt-get install -y build-essential python3 python3-pip python3-venv curl

# Step 3: Install Node.js & NPM via NodeSource (Node 20.x LTS)
if ! command -v node &> /dev/null; then
    echo "\n[STEP 3] Node.js not found. Installing Node.js v20.x LTS..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    echo "\n[STEP 3] Node.js is already installed: $(node -v)"
fi

# Step 4: Install Python requirements for cortex visualization
echo "\n[STEP 4] Creating Python Virtual Environment and installing dependencies (Dash, Plotly)..."
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi
./.venv/bin/pip install --upgrade pip
./.venv/bin/pip install dash plotly requests

# Step 5: Install React UI node dependencies
echo "\n[STEP 5] Installing React UI package dependencies..."
npm install

# Step 6: Compilation check
echo "\n[STEP 6] Performing production check build of React UI..."
npm run build

echo "========================================================================"
echo " [SUCCESS] Covalent unified dependencies successfully secured for WSL!"
echo " To launch the entire synchronized core system, run:"
echo "   chmod +x start_wsl.sh"
echo "   ./start_wsl.sh"
echo "========================================================================"
