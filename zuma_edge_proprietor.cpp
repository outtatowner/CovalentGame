#include "covalent_ffi.hpp"
#include <iostream>
#include <stdexcept>
#include <string>
#include <sstream>

/*
 * ==========================================================================
 * ZUMA'S @EDGE PROPRIETOR (zuma_edge_proprietor.cpp)
 * The in-game proxy for the Be <> Daemon.
 * Strictly schedules and evaluates all topological state transitions 
 * against the 1===1 absolute invariant.
 * ==========================================================================
 */

class ZumasEdgeProprietor {
private:
    ZumasEdgeState tavern_state;
    CovRational current_entropy;
    uint64_t causal_sequence;

    void trigger_annihilate(const std::string& reason) {
        std::cerr << "\n[OP_ANNIHILATE] !!! HARD EXCEPTION OCCURRED IN ZUMA'S @EDGE !!!" << std::endl;
        std::cerr << "REASON: " << reason << std::endl;
        std::cerr << "STATE INVARIANT BROKEN: !(1===1)" << std::endl;
        std::cerr << "SHUTTING DOWN TOPOLOGY PROCESS TO PREVENT CORRUPTION.\n" << std::endl;
        throw std::runtime_error("!(1===1) : " + reason);
    }

public:
    ZumasEdgeProprietor() : causal_sequence(0) {
        // Initialize the environment using the Covalent Core Spec
        tavern_state = covalent_zumas_init();
        current_entropy = {0, 1};
        std::cout << "[BE <> DEPLOYED] Zuma's @edge Proprietor established at 0x00'." << std::endl;
    }

    // Process a rational state transition for the tavern tension
    void report_interaction(int32_t signal_num, int32_t signal_den, int32_t thresh_num, int32_t thresh_den) {
        CovRational signal = {signal_num, signal_den};
        CovRational threshold = {thresh_num, thresh_den};

        if (signal.den <= 0 || threshold.den <= 0) {
            trigger_annihilate("Invalid rational signal/threshold denominator");
        }

        // Evaluate whether the signal breaks structural equilibrium
        bool coherent = covalent_coherence_invariant(signal, threshold);
        
        if (!coherent) {
            // Tectonic strain introduced. Increase tavern tension.
            tavern_state.tension.num += 1;
            std::cout << "[SIEVE WARNING] State mismatch. Tension increased to: " 
                      << tavern_state.tension.num << "/" << tavern_state.tension.den << std::endl;
            
            // Check if friction limit exceeded (more than 10 units of tectonic strain)
            if (tavern_state.tension.num > 10) {
                trigger_annihilate("Tectonic friction limits exceeded in Zuma's @edge.");
            }
        } else {
            // Re-stabilize to zero friction
            tavern_state.tension.num = 0;
            std::cout << "[SIEVE COHERENCE] Rational convergence verified. Tension reset to 0/1." << std::endl;
        }

        causal_sequence++;
    }

    // Verify transactional value transfer without FPU approximation
    void verify_transaction(int32_t val_num, int32_t val_den, int32_t cost_num, int32_t cost_den) {
        CovRational value = {val_num, val_den};
        CovRational cost = {cost_num, cost_den};

        if (value.den <= 0 || cost.den <= 0) {
            trigger_annihilate("Transaction denominator anomaly detected");
        }

        // U = value - cost
        CovRational utility = covalent_utility(value, cost);

        // If utility is 0/0, an overflow occurred in the kernel
        if (utility.num == 0 && utility.den == 0) {
            trigger_annihilate("Hardware overflow detected during transaction evaluation");
        }

        std::cout << "[RECONCILIATION] Causal sequence " << causal_sequence 
                  << " -> Utility calculated: " << utility.num << "/" << utility.den << std::endl;

        causal_sequence++;
    }

    // Expose the current topological time DAG signature
    std::string get_causal_signature() const {
        std::stringstream ss;
        ss << "DAG_SIG: [SEQ=" << causal_sequence 
           << "][T_TENS=" << tavern_state.tension.num << "/" << tavern_state.tension.den 
           << "][T_TEMP=" << tavern_state.temperature.num << "/" << tavern_state.temperature.den 
           << "]";
        return ss.str();
    }
};

// Entry point showcasing bare-metal compilation and test run
int main() {
    try {
        ZumasEdgeProprietor proprietor;
        
        // Step 1: Record congruent interactions (equal)
        proprietor.report_interaction(2, 4, 1, 2); // 2/4 === 1/2
        
        // Step 2: Verify high-fidelity transaction
        proprietor.verify_transaction(100, 1, 35, 1); // 100 - 35 = 65/1
        
        // Step 3: Introduce an incongruent signal (unequal)
        proprietor.report_interaction(3, 4, 1, 2); // 3/4 !== 1/2
        
        std::cout << "\n=== CURRENT CAUSAL STATE ===" << std::endl;
        std::cout << proprietor.get_causal_signature() << std::endl;
        std::cout << "============================\n" << std::endl;

        // Step 4: Intentional exception test (triggering OP_ANNIHILATE with float approximation)
        std::cout << "[TESTING ANNIHILATION INTRUSION]" << std::endl;
        proprietor.verify_transaction(1, 0, 1, 1); // Denominator 0 -> Boom!
        
    } catch (const std::exception& e) {
        std::cout << "Proprietor trapped expected exception: " << e.what() << std::endl;
    }
    return 0;
}
