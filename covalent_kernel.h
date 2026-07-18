#ifndef COVALENT_KERNEL_H
#define COVALENT_KERNEL_H

#include <stdint.h>
#include <stdbool.h>

/*
 * Covalent Rational representation to prevent floating point (FPU) drift.
 * All evaluations are absolute.
 */
typedef struct {
    int32_t num; /* Numerator */
    int32_t den; /* Denominator - strictly positive in normalized state */
} Rational;

/*
 * Represents the status of a covalent state node
 */
typedef struct {
    Rational utility;
    Rational confidence;
    bool active;
} CovState;

/*
 * Zuma's @edge Tavern Environment State.
 * Represents optimal frictionless capacity without commitment.
 */
typedef struct {
    Rational temperature; /* Frosty chilled state, optimal Phi_T */
    Rational tension;     /* Internal pressure / tectonic strain */
    bool capacity;        /* Capacity without commitment (true === ready) */
} ZumasEdgeState;

/*
 * Utility functional (U): computes utility value from a value and a cost.
 * U = value - cost
 */
Rational covalent_utility(Rational value, Rational cost);

/*
 * Confidence transition (C_t): transition state based on signal and threshold.
 * If signal > threshold, confidence is strengthened.
 * Otherwise, confidence is decayed.
 */
CovState covalent_confidence_transition(CovState current, Rational signal, Rational threshold);

/*
 * Coherence Invariant (chi): evaluates whether a === b exactly.
 * Uses integer cross-multiplication: a.num * b.den == b.num * a.den.
 * Any overflow or drift instantly returns a hard failure state.
 */
bool covalent_coherence_invariant(Rational a, Rational b);

/*
 * Initializes the Zuma's @edge state.
 * Strictly chilled to optimal temperature (0/1) representing 0x00'.
 */
ZumasEdgeState covalent_zumas_init(void);

/*
 * Evaluates whether state matches the absolute frictionless equilibrium of Zuma's @edge.
 * Returns true if tension is exactly 0/1 (no tectonic strain).
 */
bool covalent_evaluate_friction(ZumasEdgeState state);

#endif /* COVALENT_KERNEL_H */
