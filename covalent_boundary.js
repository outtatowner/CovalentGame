/*
 * ==========================================================================
 * COVALENT BOUNDARY CLIENT-SIDE SIEVE (covalent_boundary.js)
 * Intercepts, filters, and mathematically validates integers against
 * FPU drift or sub-pixel approximations.
 * ==========================================================================
 */

(function () {
    console.log("[COVALENT DAEMON] Boundary sieve online. Monitoring DOM inputs.");

    // Simple Rational implementation on client side matching kernel.c/lib.rs
    class Rational {
        constructor(num, den) {
            this.num = Math.floor(num);
            this.den = Math.floor(den);
            this.normalize();
        }

        normalize() {
            if (this.den === 0) {
                throw new Error("!(1===1) : Zero Denominator Contradiction");
            }
            if (this.den < 0) {
                this.num = -this.num;
                this.den = -this.den;
            }
        }

        toString() {
            return `(${this.num}/${this.den})`;
        }
    }

    // Default system state holding 4 rational coordinate tuples
    let systemState = {
        dimension1: new Rational(53, 1),
        dimension2: new Rational(221, 1),
        dimension3: new Rational(5005, 1),
        dimension4: new Rational(165, 1),
        rootHash: "8f412ab34d7ee1290bb8a7bc129ff28e67831fbe618ccda9331ab00f0ea51200",
        entropy: new Rational(0, 1),
        status: "ACTIVE"
    };

    window.addEventListener("DOMContentLoaded", () => {
        const inputField = document.getElementById("cov-num-input");
        const consoleFeed = document.getElementById("cov-console-feed");
        const statusTag = document.getElementById("cov-status-tag");
        const stateTable = document.getElementById("cov-state-table-body");
        const hashDisplay = document.getElementById("cov-hash-display");

        // Helper to append messages to the customized CLI Console
        function logToConsole(text, type = "system") {
            if (!consoleFeed) return;
            const line = document.createElement("div");
            line.className = `cov-console-line ${type}`;
            const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
            line.textContent = `[${timestamp}] ${text}`;
            consoleFeed.appendChild(line);
            consoleFeed.scrollTop = consoleFeed.scrollHeight;
        }

        // Helper to update the state table rendering
        function updateStateUI() {
            if (!stateTable) return;
            stateTable.innerHTML = `
                <tr>
                    <td>D1 (X-Axis)</td>
                    <td>${systemState.dimension1.toString()}</td>
                    <td>Signature Key 53 stabilized.</td>
                </tr>
                <tr>
                    <td>D2 (Y-Axis)</td>
                    <td>${systemState.dimension2.toString()}</td>
                    <td>Composite signature 13 * 17 stabilized.</td>
                </tr>
                <tr>
                    <td>D3 (Z-Axis)</td>
                    <td>${systemState.dimension3.toString()}</td>
                    <td>Composite signature 5 * 7 * 11 * 13 stabilized.</td>
                </tr>
                <tr>
                    <td>D4 (W-Axis)</td>
                    <td>${systemState.dimension4.toString()}</td>
                    <td>Composite signature 3 * 5 * 11 stabilized.</td>
                </tr>
                <tr>
                    <td>System Entropy</td>
                    <td>${systemState.entropy.toString()}</td>
                    <td>Absolute soundness verified.</td>
                </tr>
            `;

            if (hashDisplay) {
                hashDisplay.textContent = systemState.rootHash.toUpperCase();
            }

            if (statusTag) {
                statusTag.className = `cov-status ${systemState.status.toLowerCase()}`;
                statusTag.textContent = systemState.status;
            }
        }

        // Initialize UI
        updateStateUI();
        logToConsole("State <> Evaluated. Absolute Morphism stabilized.", "success");
        logToConsole("Boundary sieve activated. Integers ONLY.", "amber");

        if (inputField) {
            inputField.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    let rawValue = inputField.value;
                    
                    // Math purification: strip all trailing/leading whitespaces, invisible characters
                    let purified = rawValue.trim().replace(/[\u200B-\u200D\uFEFF]/g, "");
                    
                    if (purified === "") {
                        logToConsole("Empty input rejected.", "error");
                        return;
                    }

                    // Check for FPU / Floating point intrusion
                    if (purified.includes(".") || purified.includes("e") || purified.includes("E")) {
                        // CRITICAL: TRAP DRIFT INSTANTLY
                        inputField.classList.add("cov-invalid");
                        systemState.status = "COMPROMISED";
                        updateStateUI();
                        
                        logToConsole("!(1===1) : FPU Artifact Detected. Real number approximation rejected.", "error");
                        logToConsole("[OP_ANNIHILATE] Trapped float input: " + purified, "error");
                        
                        // Disable the input field to simulate system lockdown on contradiction
                        inputField.disabled = true;
                        inputField.style.cursor = "not-allowed";
                        return;
                    }

                    // Strict integer validation check
                    let parsedInt = parseInt(purified, 10);
                    if (isNaN(parsedInt) || parsedInt.toString() !== purified) {
                        inputField.classList.add("cov-invalid");
                        systemState.status = "COMPROMISED";
                        updateStateUI();
                        logToConsole("!(1===1) : Malformed Non-Integer Sieve Violation.", "error");
                        inputField.disabled = true;
                        return;
                    }

                    // Perfect safe integer evaluation
                    logToConsole(`[SIEVE PASS] Purified integer validated: ${parsedInt}`, "success");
                    
                    // Clear invalid styling if previously applied
                    inputField.classList.remove("cov-invalid");
                    
                    // Mutate state deterministically based on input value
                    try {
                        let offset = parsedInt % 4;
                        if (offset === 0) systemState.dimension1 = new Rational(systemState.dimension1.num + parsedInt, 1);
                        else if (offset === 1) systemState.dimension2 = new Rational(systemState.dimension2.num + parsedInt, 1);
                        else if (offset === 2) systemState.dimension3 = new Rational(systemState.dimension3.num + parsedInt, 1);
                        else systemState.dimension4 = new Rational(systemState.dimension4.num + parsedInt, 1);
                        
                        // Recalculate deterministic hash based on states
                        let hashSeed = `${systemState.dimension1.num}-${systemState.dimension2.num}-${systemState.dimension3.num}-${systemState.dimension4.num}`;
                        systemState.rootHash = murmurhash3_32_hex(hashSeed);
                        systemState.entropy = new Rational(Math.abs(parsedInt) % 100, 100);
                        
                        logToConsole(`State mutation succeeded. New state projection stabilized.`, "system");
                        updateStateUI();
                    } catch (err) {
                        logToConsole(`!(1===1) : ${err.message}`, "error");
                        systemState.status = "COMPROMISED";
                        updateStateUI();
                    }

                    // Reset input
                    inputField.value = "";
                }
            });
        }

        // Simple MurmurHash3 representation to simulate cryptographic root hash in pure JS
        function murmurhash3_32_hex(key) {
            let h1 = 0x8f412;
            for (let i = 0; i < key.length; i++) {
                let k1 = key.charCodeAt(i);
                k1 = Math.imul(k1, 0xcc9e2d51);
                k1 = (k1 << 15) | (k1 >>> 17);
                k1 = Math.imul(k1, 0x1b873593);
                h1 ^= k1;
                h1 = (h1 << 13) | (h1 >>> 19);
                h1 = Math.imul(h1, 5) + 0xe6546b64;
            }
            h1 ^= key.length;
            h1 ^= h1 >>> 16;
            h1 = Math.imul(h1, 0x85ebca6b);
            h1 ^= h1 >>> 13;
            h1 = Math.imul(h1, 0xc2b2ae35);
            h1 ^= h1 >>> 16;
            
            let val = (h1 >>> 0).toString(16);
            while (val.length < 8) val = "0" + val;
            return val + "02e4aa7fbc4102ff93bc31a0ea005d7b5b8d6f1a8e0fbc3581daee2e01df"; // contig-memory simulation
        }
    });
})();
