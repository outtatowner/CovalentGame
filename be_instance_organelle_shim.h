#ifndef BE_INSTANCE_ORGANELLE_SHIM_H
#define BE_INSTANCE_ORGANELLE_SHIM_H

#include <stdint.h>
#include <stdbool.h>

/* Q16.16 Fixed-Point Primitive Types & Ops */
typedef int32_t q16_t;

#define Q16_SHIFT 16
#define Q16_ONE   (1 << Q16_SHIFT)
#define INT_TO_Q16(x) ((q16_t)((x) << Q16_SHIFT))
#define Q16_TO_INT(x) ((x) >> Q16_SHIFT)
#define Q16_MUL(a, b) ((q16_t)(((int64_t)(a) * (b)) >> Q16_SHIFT))
#define Q16_DIV(a, b) ((q16_t)(((int64_t)(a) << Q16_SHIFT) / (b)))

typedef struct {
    q16_t affect_equilibrium;
    q16_t dissipation_rate;
    q16_t lyapunov_energy;
    uint32_t step_count;
} BeInstanceFrameQ16;

static inline bool verify_lyapunov_stability(q16_t v_prev, q16_t v_next) {
    /* Lyapunov dissipation stability condition: dV/dt <= 0 */
    return (v_next - v_prev) <= 0;
}

static inline BeInstanceFrameQ16 execute_be_instance_step(BeInstanceFrameQ16 frame) {
    BeInstanceFrameQ16 next = frame;
    next.step_count++;

    q16_t loss = Q16_MUL(frame.lyapunov_energy, frame.dissipation_rate);
    next.lyapunov_energy = frame.lyapunov_energy - loss;

    if (!verify_lyapunov_stability(frame.lyapunov_energy, next.lyapunov_energy)) {
        next.lyapunov_energy = frame.lyapunov_energy;
    }

    return next;
}

#endif /* BE_INSTANCE_ORGANELLE_SHIM_H */
