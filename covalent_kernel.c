#include "covalent_kernel.h"

/* Helper to check if a 64-bit integer fits into int32_t limits */
static bool is_safe_int32(int64_t val) {
    return val >= -2147483648LL && val <= 2147483647LL;
}

/* Helper to normalize the sign of the denominator (making it strictly positive) */
static Rational normalize_rational(Rational r, bool *ok) {
    if (r.den == 0) {
        *ok = false;
        return (Rational){0, 1};
    }
    if (r.den < 0) {
        if (r.num == INT32_MIN || r.den == INT32_MIN) {
            *ok = false;
            return (Rational){0, 1};
        }
        r.num = -r.num;
        r.den = -r.den;
    }
    return r;
}

/* 
 * Utility Functional: U = value - cost 
 * Returns {0, 0} on error (hard contradiction)
 */
Rational covalent_utility(Rational value, Rational cost) {
    bool ok = true;
    value = normalize_rational(value, &ok);
    cost = normalize_rational(cost, &ok);
    if (!ok) {
        return (Rational){0, 0};
    }
    
    int64_t num_part1 = (int64_t)value.num * cost.den;
    int64_t num_part2 = (int64_t)cost.num * value.den;
    int64_t den_part = (int64_t)value.den * cost.den;
    
    int64_t num_final = num_part1 - num_part2;
    
    if (!is_safe_int32(num_part1) || !is_safe_int32(num_part2) || 
        !is_safe_int32(den_part) || !is_safe_int32(num_final)) {
        return (Rational){0, 0}; /* Hard error represented by 0/0 */
    }
    
    return (Rational){(int32_t)num_final, (int32_t)den_part};
}

/* 
 * Coherence Invariant (chi): a === b. 
 * Absolute evaluation with zero epsilon tolerance.
 * Returns true if a and b are exactly equal under cross-multiplication, and no overflow occurred.
 */
bool covalent_coherence_invariant(Rational a, Rational b) {
    bool ok_a = true, ok_b = true;
    a = normalize_rational(a, &ok_a);
    b = normalize_rational(b, &ok_b);
    
    if (!ok_a || !ok_b || a.den == 0 || b.den == 0) {
        return false; /* !(1===1) */
    }
    
    int64_t cross_a = (int64_t)a.num * b.den;
    int64_t cross_b = (int64_t)b.num * a.den;
    
    if (!is_safe_int32(cross_a) || !is_safe_int32(cross_b)) {
        return false; /* Overflow triggers hard failure */
    }
    
    return cross_a == cross_b;
}

/* 
 * Confidence Transition (C_t):
 * If signal > threshold, new_confidence = current.confidence + (1 - current.confidence) * signal
 * Else, decays confidence by a factor of 2.
 */
CovState covalent_confidence_transition(CovState current, Rational signal, Rational threshold) {
    bool ok = true;
    current.utility = normalize_rational(current.utility, &ok);
    current.confidence = normalize_rational(current.confidence, &ok);
    signal = normalize_rational(signal, &ok);
    threshold = normalize_rational(threshold, &ok);
    
    if (!ok || current.confidence.den == 0 || signal.den == 0 || threshold.den == 0) {
        return (CovState){{0, 0}, {0, 0}, false};
    }
    
    /* Compare signal and threshold via cross-multiplication */
    int64_t sig_cross = (int64_t)signal.num * threshold.den;
    int64_t thresh_cross = (int64_t)threshold.num * signal.den;
    
    if (!is_safe_int32(sig_cross) || !is_safe_int32(thresh_cross)) {
        return (CovState){{0, 0}, {0, 0}, false};
    }
    
    bool condition = sig_cross > thresh_cross;
    
    if (condition) {
        /*
         * confidence_new = confidence_curr + (1 - confidence_curr) * signal
         * Simplified representation:
         * num_new = confidence_curr.num * signal.den + (confidence_curr.den - confidence_curr.num) * signal.num
         * den_new = confidence_curr.den * signal.den
         */
        int64_t term1 = (int64_t)current.confidence.num * signal.den;
        int64_t diff = (int64_t)current.confidence.den - current.confidence.num;
        int64_t term2 = diff * signal.num;
        int64_t num_new = term1 + term2;
        int64_t den_new = (int64_t)current.confidence.den * signal.den;
        
        if (!is_safe_int32(term1) || !is_safe_int32(diff) || !is_safe_int32(term2) || 
            !is_safe_int32(num_new) || !is_safe_int32(den_new)) {
            return (CovState){{0, 0}, {0, 0}, false};
        }
        
        current.confidence = (Rational){(int32_t)num_new, (int32_t)den_new};
        current.active = true;
    } else {
        /* Decay confidence: confidence_new = confidence_curr / 2 */
        int64_t den_new = (int64_t)current.confidence.den * 2;
        if (!is_safe_int32(den_new)) {
            return (CovState){{0, 0}, {0, 0}, false};
        }
        current.confidence.den = (int32_t)den_new;
        
        /* Deactivate if confidence falls below 1/100 */
        int64_t scale_num = (int64_t)current.confidence.num * 100;
        if (!is_safe_int32(scale_num)) {
            return (CovState){{0, 0}, {0, 0}, false};
        }
        if (scale_num < current.confidence.den) {
            current.active = false;
        }
    }
    
    return current;
}

/* 
 * Initializes the Zuma's @edge state.
 * Chilled to 0/1 (0x00' / optimal Phi_T).
 */
ZumasEdgeState covalent_zumas_init(void) {
    ZumasEdgeState state;
    state.temperature = (Rational){0, 1}; /* Frosty chilled */
    state.tension = (Rational){0, 1};     /* Frictionless sanctuary of absolute trust */
    state.capacity = true;                /* Capacity without commitment */
    return state;
}

/* 
 * Evaluates whether state matches the absolute frictionless equilibrium of Zuma's @edge.
 * Absolute validation of zero strain: tension === 0/1.
 */
bool covalent_evaluate_friction(ZumasEdgeState state) {
    bool ok_temp = true, ok_tension = true;
    state.temperature = normalize_rational(state.temperature, &ok_temp);
    state.tension = normalize_rational(state.tension, &ok_tension);
    
    if (!ok_temp || !ok_tension || state.temperature.den == 0 || state.tension.den == 0) {
        return false; /* hard contradiction */
    }
    
    /* Perfect equilibrium means tension numerator is exactly 0 */
    return state.tension.num == 0;
}
