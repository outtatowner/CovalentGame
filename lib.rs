#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Rational {
    pub num: i32,
    pub den: i32,
}

impl Rational {
    /// Creates and normalizes a new Rational. Returns None if denominator is zero
    /// or if normalization causes 32-bit overflow.
    pub fn new(num: i32, den: i32) -> Option<Self> {
        if den == 0 {
            None
        } else if den < 0 {
            if num == i32::MIN || den == i32::MIN {
                None
            } else {
                Some(Self { num: -num, den: -den })
            }
        } else {
            Some(Self { num, den })
        }
    }

    pub fn is_valid(&self) -> bool {
        self.den > 0
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CovState {
    pub utility: Rational,
    pub confidence: Rational,
    pub active: bool,
}

/// Utility Functional (U) = value - cost.
/// Returns None on error (overflow or invalid denominators).
pub fn covalent_utility(value: Rational, cost: Rational) -> Option<Rational> {
    let val = Rational::new(value.num, value.den)?;
    let cst = Rational::new(cost.num, cost.den)?;

    let num_part1 = (val.num as i64).checked_mul(cst.den as i64)?;
    let num_part2 = (cst.num as i64).checked_mul(val.den as i64)?;
    let den_part = (val.den as i64).checked_mul(cst.den as i64)?;

    let num_final = num_part1.checked_sub(num_part2)?;

    let num_i32 = i32::try_from(num_final).ok()?;
    let den_i32 = i32::try_from(den_part).ok()?;

    Rational::new(num_i32, den_i32)
}

/// Coherence Invariant (chi): evaluates whether a === b exactly.
/// Comparisons use integer cross-multiplication with no epsilon tolerance.
pub fn covalent_coherence_invariant(a: Rational, b: Rational) -> bool {
    let norm_a = match Rational::new(a.num, a.den) {
        Some(r) => r,
        None => return false,
    };
    let norm_b = match Rational::new(b.num, b.den) {
        Some(r) => r,
        None => return false,
    };

    let cross_a = match (norm_a.num as i64).checked_mul(norm_b.den as i64) {
        Some(val) => val,
        None => return false,
    };
    let cross_b = match (norm_b.num as i64).checked_mul(norm_a.den as i64) {
        Some(val) => val,
        None => return false,
    };

    cross_a == cross_b
}

/// Confidence Transition (C_t)
/// If signal > threshold, new_confidence = current.confidence + (1 - current.confidence) * signal
/// Else, decays confidence by a factor of 2.
pub fn covalent_confidence_transition(
    current: CovState,
    signal: Rational,
    threshold: Rational,
) -> Option<CovState> {
    let curr_util = Rational::new(current.utility.num, current.utility.den)?;
    let curr_conf = Rational::new(current.confidence.num, current.confidence.den)?;
    let sig = Rational::new(signal.num, signal.den)?;
    let thresh = Rational::new(threshold.num, threshold.den)?;

    let sig_cross = (sig.num as i64).checked_mul(thresh.den as i64)?;
    let thresh_cross = (thresh.num as i64).checked_mul(sig.den as i64)?;

    let condition = sig_cross > thresh_cross;

    if condition {
        let term1 = (curr_conf.num as i64).checked_mul(sig.den as i64)?;
        let diff = (curr_conf.den as i64).checked_sub(curr_conf.num as i64)?;
        let term2 = diff.checked_mul(sig.num as i64)?;
        let num_new = term1.checked_add(term2)?;
        let den_new = (curr_conf.den as i64).checked_mul(sig.den as i64)?;

        let num_i32 = i32::try_from(num_new).ok()?;
        let den_i32 = i32::try_from(den_new).ok()?;

        let new_conf = Rational::new(num_i32, den_i32)?;
        Some(CovState {
            utility: curr_util,
            confidence: new_conf,
            active: true,
        })
    } else {
        let den_new = (curr_conf.den as i64).checked_mul(2)?;
        let den_i32 = i32::try_from(den_new).ok()?;
        let new_conf = Rational::new(curr_conf.num, den_i32)?;

        let scale_num = (new_conf.num as i64).checked_mul(100)?;
        let active = scale_num >= (new_conf.den as i64);

        Some(CovState {
            utility: curr_util,
            confidence: new_conf,
            active,
        })
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ZumasEdgeState {
    pub temperature: Rational,
    pub tension: Rational,
    pub capacity: bool,
}

/// Initializes the Zuma's @edge state.
/// Strictly chilled to optimal temperature (0/1) representing 0x00'.
pub fn covalent_zumas_init() -> Option<ZumasEdgeState> {
    let temperature = Rational::new(0, 1)?;
    let tension = Rational::new(0, 1)?;
    Some(ZumasEdgeState {
        temperature,
        tension,
        capacity: true,
    })
}

/// Evaluates whether state matches the absolute frictionless equilibrium of Zuma's @edge.
/// Returns true if tension is exactly 0 (no tectonic strain).
pub fn covalent_evaluate_friction(state: ZumasEdgeState) -> bool {
    let norm_temp = match Rational::new(state.temperature.num, state.temperature.den) {
        Some(r) => r,
        None => return false,
    };
    let norm_tension = match Rational::new(state.tension.num, state.tension.den) {
        Some(r) => r,
        None => return false,
    };

    norm_temp.is_valid() && norm_tension.is_valid() && norm_tension.num == 0
}
