#ifndef COVALENT_FFI_HPP
#define COVALENT_FFI_HPP

#include <stdint.h>
#include <stdbool.h>

#ifdef __cplusplus
extern "C" {
#endif

/* 
 * The exact representation of the Rational Pair to prevent FPU drift.
 * Maps 1:1 with covalent_kernel.h and Rust's Rational.
 */
typedef struct {
    int32_t num; /* Numerator */
    int32_t den; /* Denominator - strictly positive */
} CovRational;

/* 
 * Represents the status of a Covalent State Node inside the topological map
 */
typedef struct {
    CovRational utility;
    CovRational confidence;
    bool active;
} CovState;

/* 
 * Zuma's @edge Tavern Environment State.
 * Represents optimal frictionless capacity without commitment.
 */
typedef struct {
    CovRational temperature; /* Frosty chilled state, optimal Phi_T */
    CovRational tension;     /* Internal pressure / tectonic strain */
    bool capacity;        /* Capacity without commitment (true === ready) */
} ZumasEdgeState;

/* FFI Exported Functions */

#if defined(_WIN32)
#define COVALENT_API __declspec(dllexport)
#else
#define COVALENT_API __attribute__((visibility("default")))
#endif

COVALENT_API CovRational covalent_utility(CovRational value, CovRational cost);
COVALENT_API bool covalent_coherence_invariant(CovRational a, CovRational b);
COVALENT_API CovState covalent_confidence_transition(CovState current, CovRational signal, CovRational threshold);
COVALENT_API ZumasEdgeState covalent_zumas_init(void);
COVALENT_API bool covalent_evaluate_friction(ZumasEdgeState state);

#ifdef __cplusplus
}
#endif

#endif /* COVALENT_FFI_HPP */
