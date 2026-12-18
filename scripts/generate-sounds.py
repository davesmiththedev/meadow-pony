#!/usr/bin/env python3
"""
Generate 16 warm, organic, iPhone-speaker-friendly 16kHz 16-bit PCM WAV files
for Meadow Pony using Python stdlib DSP (Rosenberg-C glottal pulses, vocal-tract
biquad formants, pink/brown noise foley, damped woody resonances, and soft
storybook celesta chimes). Zero harsh sawtooth waves or clipping.
"""
import math
import os
import random
import struct
import wave

SR = 16000
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "sounds")
os.makedirs(OUT_DIR, exist_ok=True)

rng = random.Random(42)


def smooth_step(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def fade_edges(samples: list[float], fade_in_s: float = 0.012, fade_out_s: float = 0.025) -> list[float]:
    n = len(samples)
    fi = min(n // 2, max(1, int(fade_in_s * SR)))
    fo = min(n // 2, max(1, int(fade_out_s * SR)))
    out = list(samples)
    for i in range(fi):
        out[i] *= 0.5 * (1.0 - math.cos(math.pi * i / fi))
    for i in range(fo):
        idx = n - 1 - i
        out[idx] *= 0.5 * (1.0 - math.cos(math.pi * i / fo))
    return out


def pink_noise(n: int) -> list[float]:
    """Paul Kellet's warm pink-noise filter."""
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    out = []
    for _ in range(n):
        white = rng.uniform(-1.0, 1.0)
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.96900 * b2 + white * 0.1538520
        b3 = 0.86650 * b3 + white * 0.3104856
        b4 = 0.55000 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.0168980
        pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
        b6 = white * 0.115926
        out.append(pink * 0.14)
    return out


def biquad_filter(samples: list[float], ftype: str, fc_fn, q: float = 1.5) -> list[float]:
    """Time-varying biquad IIR filter supporting constant or per-sample frequency."""
    x1 = x2 = y1 = y2 = 0.0
    out = []
    const_fc = isinstance(fc_fn, (int, float))
    b0 = b1 = b2 = a1 = a2 = 0.0
    last_fc = -1.0

    for i, x in enumerate(samples):
        fc = float(fc_fn) if const_fc else float(fc_fn(i / SR))
        fc = max(30.0, min(SR * 0.45, fc))
        if not const_fc or fc != last_fc:
            last_fc = fc
            w0 = 2.0 * math.pi * fc / SR
            cos_w = math.cos(w0)
            alpha = math.sin(w0) / (2.0 * max(0.2, q))
            a0 = 1.0 + alpha
            if ftype == "lowpass":
                b0 = ((1.0 - cos_w) * 0.5) / a0
                b1 = (1.0 - cos_w) / a0
                b2 = b0
            elif ftype == "highpass":
                b0 = ((1.0 + cos_w) * 0.5) / a0
                b1 = -(1.0 + cos_w) / a0
                b2 = b0
            elif ftype == "bandpass":
                b0 = alpha / a0
                b1 = 0.0
                b2 = -alpha / a0
            elif ftype == "resonator":
                # Constant-skirt bandpass scaled for smooth formant warmth
                b0 = (q * alpha) / a0
                b1 = 0.0
                b2 = -b0
            a1 = (-2.0 * cos_w) / a0
            a2 = (1.0 - alpha) / a0

        y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        # Soft numerical guard
        if abs(y) > 8.0:
            y = max(-8.0, min(8.0, y))
        x2, x1 = x1, x
        y2, y1 = y1, y
        out.append(y)
    return out


def rosenberg_glottal(phase: float, tp: float = 0.42, tn: float = 0.16) -> float:
    """Smooth Rosenberg-C glottal volume-velocity waveform (zero sawtooth harshness)."""
    u = phase % 1.0
    if u < tp:
        val = 0.5 * (1.0 - math.cos(math.pi * u / tp))
    elif u < tp + tn:
        val = math.cos(0.5 * math.pi * (u - tp) / tn)
    else:
        val = 0.0
    # Center around 0 slightly by removing DC bias (~0.35)
    return val - 0.35


def add_meadow_room(samples: list[float], wet: float = 0.14) -> list[float]:
    """Soft early-reflection warmth tail so sounds don't feel dry/boxy."""
    taps = [(int(0.018 * SR), 0.45), (int(0.037 * SR), 0.28), (int(0.061 * SR), 0.16)]
    out = list(samples)
    n = len(samples)
    for delay, gain in taps:
        for i in range(delay, n):
            out[i] += samples[i - delay] * gain * wet
    return biquad_filter(out, "highpass", 42.0, q=0.707)


def normalize_peak(samples: list[float], target_peak: float = 0.80) -> list[float]:
    peak = max((abs(s) for s in samples), default=0.0)
    if peak < 1e-6:
        return samples
    scale = target_peak / peak
    return [math.tanh(s * scale * 1.08) * (target_peak / math.tanh(target_peak * 1.08)) for s in samples]


def write_wav(filename: str, samples: list[float], peak: float = 0.80) -> tuple[float, float]:
    clean = normalize_peak(fade_edges(samples), peak)
    path = os.path.join(OUT_DIR, filename)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        max_abs = 0.0
        sq_sum = 0.0
        for s in clean:
            clamped = max(-0.99, min(0.99, s))
            max_abs = max(max_abs, abs(clamped))
            sq_sum += clamped * clamped
            frames.extend(struct.pack("<h", int(round(clamped * 32767.0))))
        wf.writeframes(bytes(frames))
    rms = math.sqrt(sq_sum / max(1, len(clean)))
    return max_abs, rms


# -------------------- 1. NICKEr (Warm Greeting Rumble) --------------------
def gen_nicker() -> list[float]:
    dur = 0.58
    n = int(dur * SR)
    noise = pink_noise(n)
    glottal = [0.0] * n
    phase = 0.0
    sub_phase = 0.0
    vib = 0.0

    for i in range(n):
        t = i / SR
        u = t / dur
        # Warm pitch arc: 92 -> 104 -> 84 Hz
        f0 = 92.0 + 12.0 * math.sin(math.pi * min(1.0, u * 1.15)) - 10.0 * smooth_step((u - 0.55) / 0.45)
        vib = 0.995 * vib + 0.005 * rng.uniform(-1.0, 1.0)
        f_inst = f0 * (1.0 + 0.012 * vib)
        phase += f_inst / SR
        sub_phase += (f_inst * 0.5) / SR

        # Gentle 5-syllable nicker chest pulse (11.5 Hz decaying to 9.5 Hz)
        mod_freq = lerp(12.2, 9.2, u)
        syllable = 0.46 + 0.54 * (0.5 + 0.5 * math.sin(2.0 * math.pi * mod_freq * t - 0.4)) ** 1.4
        env = math.sin(math.pi * u) ** 0.72 * syllable
        g = (rosenberg_glottal(phase, 0.44, 0.18) + 0.25 * math.sin(2.0 * math.pi * sub_phase)) * env
        glottal[i] = g

    f1 = biquad_filter(glottal, "resonator", 265.0, q=2.8)
    f2 = biquad_filter(glottal, "resonator", 620.0, q=3.2)
    voice = [0.72 * f1[i] + 0.34 * f2[i] + 0.18 * glottal[i] for i in range(n)]
    voice = biquad_filter(voice, "lowpass", 760.0, q=0.85)

    # Velvety nostril air cushion
    breath_raw = biquad_filter(noise, "bandpass", 340.0, q=1.3)
    out = []
    for i in range(n):
        u = (i / SR) / dur
        b_env = math.sin(math.pi * u) ** 0.85
        out.append(voice[i] + 0.42 * breath_raw[i] * b_env)
    return add_meadow_room(out, 0.12)


# -------------------- 2. WHINNY (Cheerful Cozy Pony Greeting) --------------------
def gen_whinny() -> list[float]:
    dur = 0.78
    n = int(dur * SR)
    noise = pink_noise(n)
    glottal = [0.0] * n
    phase = 0.0
    jitter = 0.0

    for i in range(n):
        t = i / SR
        u = t / dur
        # Cozy expressive pony greeting contour (friendly, never harsh siren)
        if u < 0.22:
            f0 = lerp(290.0, 415.0, smooth_step(u / 0.22))
        elif u < 0.62:
            f0 = lerp(415.0, 215.0, smooth_step((u - 0.22) / 0.40))
        else:
            f0 = lerp(215.0, 105.0, smooth_step((u - 0.62) / 0.38))

        jitter = 0.992 * jitter + 0.008 * rng.uniform(-1.0, 1.0)
        vib = 0.024 * math.sin(2.0 * math.pi * 11.5 * t) * (1.0 - 0.35 * u)
        phase += (f0 * (1.0 + vib + 0.014 * jitter)) / SR

        # End chuckle flutter (~13 Hz) as the whinny settles into a nicker
        flutter_amt = smooth_step((u - 0.48) / 0.25)
        flutter = 1.0 - flutter_amt * 0.42 * (0.5 - 0.5 * math.cos(2.0 * math.pi * 13.5 * t))
        amp_env = smooth_step(u / 0.08) * (1.0 - 0.85 * smooth_step((u - 0.58) / 0.42)) * flutter
        glottal[i] = rosenberg_glottal(phase, 0.46, 0.20) * amp_env

    f1 = biquad_filter(glottal, "resonator", lambda t: lerp(480.0, 270.0, min(1.0, t / dur)), q=2.6)
    f2 = biquad_filter(glottal, "resonator", lambda t: lerp(1240.0, 680.0, min(1.0, t / dur)), q=3.0)
    voice = [0.68 * f1[i] + 0.38 * f2[i] + 0.14 * glottal[i] for i in range(n)]
    voice = biquad_filter(voice, "lowpass", 1320.0, q=0.8)

    breath = biquad_filter(noise, "bandpass", lambda t: lerp(650.0, 380.0, min(1.0, t / dur)), q=1.4)

    # Subtle cozy celesta greeting sparkle underneath tail
    notes = [(0.16, 523.25), (0.28, 659.25), (0.40, 783.99)]
    out = []
    for i in range(n):
        t = i / SR
        u = t / dur
        b_env = math.sin(math.pi * u) ** 0.75
        chime = 0.0
        for t0, nf in notes:
            dt = t - t0
            if dt > 0.0:
                c_env = math.exp(-dt * 7.5) * min(1.0, dt / 0.008)
                chime += 0.16 * c_env * (math.sin(2.0 * math.pi * nf * dt) + 0.25 * math.sin(4.0 * math.pi * nf * dt))
        out.append(voice[i] + 0.38 * breath[i] * b_env + chime)
    return add_meadow_room(out, 0.16)


# -------------------- 3. SNORT (Soft Nostril Blow) --------------------
def gen_snort() -> list[float]:
    dur = 0.42
    n = int(dur * SR)
    noise = pink_noise(n)
    c1 = biquad_filter(noise, "resonator", 240.0, q=2.0)
    c2 = biquad_filter(noise, "resonator", 660.0, q=2.2)
    out = []
    lip_phase = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        lip_freq = lerp(23.0, 12.0, u)
        lip_phase += lip_freq / SR
        # Smooth organic rounded lip-flutter puffs
        flutter = 0.34 + 0.66 * (0.5 + 0.5 * math.sin(2.0 * math.pi * lip_phase)) ** 1.3
        env = smooth_step(u / 0.07) * math.exp(-u * 3.1) * flutter
        sub = 0.22 * math.sin(2.0 * math.pi * lerp(88.0, 56.0, u) * t) * math.exp(-u * 4.0)
        out.append((0.72 * c1[i] + 0.45 * c2[i]) * env + sub)
    out = biquad_filter(out, "lowpass", 1500.0, q=0.75)
    return add_meadow_room(out, 0.12)


# -------------------- 4. BOOP (Cute Velvety Muzzle Boop) --------------------
def gen_boop() -> list[float]:
    dur = 0.24
    n = int(dur * SR)
    noise = pink_noise(n)
    puff = biquad_filter(noise, "bandpass", 520.0, q=1.8)
    out = []
    ph1 = 0.0
    ph2 = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        # Soft bouncy upward pop followed by friendly puff
        freq = lerp(205.0, 390.0, smooth_step(min(1.0, u / 0.55)))
        ph1 += freq / SR
        ph2 += (freq * 1.5) / SR
        pop_env = smooth_step(u / 0.06) * math.exp(-max(0.0, u - 0.12) * 8.5)
        pop = (0.75 * math.sin(2.0 * math.pi * ph1) + 0.22 * math.sin(2.0 * math.pi * ph2)) * pop_env
        p_env = smooth_step(u / 0.10) * math.exp(-max(0.0, u - 0.14) * 9.0)
        out.append(pop + 0.35 * puff[i] * p_env)
    return add_meadow_room(out, 0.14)


# -------------------- 5. SIGH (Cozy Relaxed Exhale) --------------------
def gen_sigh() -> list[float]:
    dur = 0.68
    n = int(dur * SR)
    noise = pink_noise(n)
    breath = biquad_filter(noise, "bandpass", lambda t: lerp(420.0, 175.0, min(1.0, t / dur)), q=1.35)
    out = []
    for i in range(n):
        t = i / SR
        u = t / dur
        env = smooth_step(u / 0.18) * ((1.0 - smooth_step((u - 0.32) / 0.68)) ** 1.1)
        # Gentle sleepy warm hum fade (G4 -> E4)
        lull = 0.0
        if t < 0.42:
            lull += 0.10 * math.sin(2.0 * math.pi * 392.0 * t) * math.sin(math.pi * min(1.0, t / 0.42))
        if t > 0.18:
            dt = t - 0.18
            lull += 0.11 * math.sin(2.0 * math.pi * 329.63 * dt) * math.exp(-dt * 4.5) * min(1.0, dt / 0.04)
        out.append(1.4 * breath[i] * env + lull)
    return add_meadow_room(out, 0.18)


# -------------------- 6. CRUNCH-CARROT (Crisp Juicy Apple/Carrot) --------------------
def gen_crunch_carrot() -> list[float]:
    dur = 0.62
    n = int(dur * SR)
    noise = pink_noise(n)
    crisp = biquad_filter(noise, "bandpass", 1750.0, q=1.6)
    mid = biquad_filter(noise, "bandpass", 780.0, q=1.5)
    bites = [0.02, 0.21, 0.41]
    out = [0.0] * n
    for b_idx, b0 in enumerate(bites):
        # Multiple micro-cracks per bite
        cracks = [0.0, 0.018, 0.036, 0.055, 0.075]
        for c_off in cracks:
            t0 = b0 + c_off + rng.uniform(-0.003, 0.003)
            s_idx = max(0, int(t0 * SR))
            c_len = int(0.038 * SR)
            for k in range(c_len):
                idx = s_idx + k
                if idx >= n:
                    break
                lt = k / SR
                c_env = math.exp(-lt * 75.0) * min(1.0, lt / 0.002)
                thud = 0.25 * math.sin(2.0 * math.pi * (160.0 + b_idx * 18.0) * lt) * math.exp(-lt * 45.0)
                out[idx] += (1.15 * crisp[idx] + 0.75 * mid[idx]) * c_env + thud
    return add_meadow_room(out, 0.10)


# -------------------- 7. CRUNCH-HAY (Warm Fibrous Hay Chew) --------------------
def gen_crunch_hay() -> list[float]:
    dur = 0.56
    n = int(dur * SR)
    noise = pink_noise(n)
    fib = biquad_filter(noise, "bandpass", 1180.0, q=1.35)
    low = biquad_filter(noise, "lowpass", 460.0, q=0.8)
    chews = [0.02, 0.19, 0.37]
    out = [0.0] * n
    for c0 in chews:
        s_idx = int(c0 * SR)
        c_len = int(0.14 * SR)
        for k in range(c_len):
            idx = s_idx + k
            if idx >= n:
                break
            u = k / c_len
            env = math.sin(math.pi * u) ** 1.15
            grain = 0.7 + 0.3 * math.sin(2.0 * math.pi * 42.0 * (k / SR))
            out[idx] += (1.25 * fib[idx] + 0.65 * low[idx]) * env * grain
    return add_meadow_room(out, 0.10)


# -------------------- 8. HOOF-WALK (Hollow Woody Clop on Grass) --------------------
def single_hoof_clop(n: int, base_pitch: float = 285.0) -> list[float]:
    noise = pink_noise(n)
    grass = biquad_filter(noise, "bandpass", 520.0, q=1.4)
    out = []
    for i in range(n):
        t = i / SR
        # Hollow keratin cup (coupled two-mode wood resonance)
        wood1 = math.sin(2.0 * math.pi * base_pitch * t) * math.exp(-t * 36.0)
        wood2 = 0.65 * math.sin(2.0 * math.pi * (base_pitch * 2.38) * t) * math.exp(-t * 58.0)
        turf = 0.45 * math.sin(2.0 * math.pi * 92.0 * t) * math.exp(-t * 42.0)
        g_env = math.exp(-t * 34.0) * min(1.0, t / 0.004)
        out.append((0.72 * wood1 + 0.42 * wood2 + turf + 0.45 * grass[i]) * g_env)
    return biquad_filter(out, "lowpass", 1600.0, q=0.75)


def gen_hoof_walk() -> list[float]:
    n = int(0.16 * SR)
    return add_meadow_room(single_hoof_clop(n, 280.0), 0.12)


# -------------------- 9. HOOF-TROT (Crisp Double Cadence) --------------------
def gen_hoof_trot() -> list[float]:
    dur = 0.28
    n = int(dur * SR)
    clop1 = single_hoof_clop(int(0.14 * SR), 305.0)
    clop2 = single_hoof_clop(int(0.14 * SR), 342.0)
    out = [0.0] * n
    for i, v in enumerate(clop1):
        out[i] += v
    off = int(0.115 * SR)
    for i, v in enumerate(clop2):
        if off + i < n:
            out[off + i] += v * 0.88
    return add_meadow_room(out, 0.12)


# -------------------- 10. BRUSH (Velvety Coat Bristle Swish) --------------------
def gen_brush() -> list[float]:
    dur = 0.24
    n = int(dur * SR)
    noise = pink_noise(n)
    swish = biquad_filter(noise, "bandpass", lambda t: lerp(950.0, 2200.0, math.sin(math.pi * min(1.0, t / dur))), q=1.2)
    out = []
    for i in range(n):
        u = (i / SR) / dur
        env = math.sin(math.pi * u) ** 0.85
        out.append(swish[i] * env)
    return add_meadow_room(out, 0.08)


# -------------------- 11. HOOF-SCRAPE (Crisp Gentle Hoof Pick) --------------------
def gen_hoof_scrape() -> list[float]:
    dur = 0.16
    n = int(dur * SR)
    noise = pink_noise(n)
    grit = biquad_filter(noise, "bandpass", 1550.0, q=1.8)
    out = []
    for i in range(n):
        t = i / SR
        u = t / dur
        env = smooth_step(u / 0.12) * math.exp(-u * 4.5)
        tap = 0.22 * math.sin(2.0 * math.pi * 410.0 * t) * math.exp(-t * 48.0)
        out.append(grit[i] * env + tap)
    return add_meadow_room(out, 0.08)


# -------------------- 12. HOOF-POP (Hollow Cork Pop + Clean Sparkle) --------------------
def gen_hoof_pop() -> list[float]:
    dur = 0.22
    n = int(dur * SR)
    out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        f = lerp(290.0, 620.0, min(1.0, t / 0.055))
        ph += f / SR
        pop = math.sin(2.0 * math.pi * ph) * math.exp(-t * 36.0)
        ping = 0.36 * math.sin(2.0 * math.pi * 987.77 * max(0.0, t - 0.025)) * math.exp(-max(0.0, t - 0.025) * 18.0)
        out.append(pop + (ping if t > 0.025 else 0.0))
    return add_meadow_room(out, 0.14)


# -------------------- 13. EAR-FLICK (Playful Double Ear Wiggle) --------------------
def gen_ear_flick() -> list[float]:
    dur = 0.20
    n = int(dur * SR)
    noise = pink_noise(n)
    flutter = biquad_filter(noise, "bandpass", 1400.0, q=1.5)
    out = []
    for i in range(n):
        t = i / SR
        f_env = math.exp(-t * 18.0) * (0.5 + 0.5 * math.cos(2.0 * math.pi * 16.0 * t))
        b1 = math.sin(2.0 * math.pi * 659.25 * t) * math.exp(-t * 28.0) * min(1.0, t / 0.005)
        dt2 = max(0.0, t - 0.075)
        b2 = (math.sin(2.0 * math.pi * 783.99 * dt2) * math.exp(-dt2 * 24.0) * min(1.0, dt2 / 0.005)) if t > 0.075 else 0.0
        out.append(0.55 * flutter[i] * f_env + 0.5 * b1 + 0.55 * b2)
    return add_meadow_room(out, 0.14)


# -------------------- 14. TAIL-SWISH (Silk Tail Swoosh + Hop Tap) --------------------
def gen_tail_swish() -> list[float]:
    dur = 0.34
    n = int(dur * SR)
    noise = pink_noise(n)
    sw = biquad_filter(noise, "bandpass", lambda t: lerp(600.0, 2100.0, math.sin(math.pi * min(1.0, t / 0.24))), q=1.15)
    clop = single_hoof_clop(int(0.12 * SR), 320.0)
    out = []
    for i in range(n):
        t = i / SR
        s_env = math.sin(math.pi * min(1.0, t / 0.25)) ** 1.1 if t < 0.25 else 0.0
        c_val = clop[i - int(0.16 * SR)] * 0.72 if 0 <= i - int(0.16 * SR) < len(clop) else 0.0
        out.append(sw[i] * s_env + c_val)
    return add_meadow_room(out, 0.12)


# -------------------- 15. WISH-CHIME (Warm Celesta Sky Sparkle) --------------------
def gen_wish_chime() -> list[float]:
    dur = 0.85
    n = int(dur * SR)
    notes = [
        (0.00, 523.25),   # C5
        (0.07, 659.25),   # E5
        (0.14, 783.99),   # G5
        (0.22, 987.77),   # B5
        (0.30, 1174.66),  # D6
        (0.39, 1567.98),  # G6
    ]
    out = [0.0] * n
    for t0, freq in notes:
        s_idx = int(t0 * SR)
        for i in range(s_idx, n):
            dt = (i - s_idx) / SR
            env = min(1.0, dt / 0.007) * math.exp(-dt * 4.8)
            val = (
                0.78 * math.sin(2.0 * math.pi * freq * dt)
                + 0.22 * math.sin(4.0 * math.pi * freq * dt) * math.exp(-dt * 6.0)
            ) * env
            out[i] += val
    return add_meadow_room(out, 0.20)


# -------------------- 16. LEVELUP-CHIME (Storybook Harp Fanfare) --------------------
def gen_levelup_chime() -> list[float]:
    dur = 0.95
    n = int(dur * SR)
    notes = [
        (0.00, 523.25),   # C5
        (0.09, 659.25),   # E5
        (0.18, 783.99),   # G5
        (0.28, 1046.50),  # C6
        (0.40, 1318.51),  # E6
    ]
    out = [0.0] * n
    for t0, freq in notes:
        s_idx = int(t0 * SR)
        for i in range(s_idx, n):
            dt = (i - s_idx) / SR
            env = min(1.0, dt / 0.008) * math.exp(-dt * 4.0)
            val = (
                0.80 * math.sin(2.0 * math.pi * freq * dt)
                + 0.25 * math.sin(4.0 * math.pi * freq * dt) * math.exp(-dt * 7.0)
            ) * env
            out[i] += val
    return add_meadow_room(out, 0.22)


GENERATORS = [
    ("nicker.wav", gen_nicker, 0.80),
    ("whinny.wav", gen_whinny, 0.80),
    ("snort.wav", gen_snort, 0.80),
    ("boop.wav", gen_boop, 0.80),
    ("sigh.wav", gen_sigh, 0.78),
    ("crunch-carrot.wav", gen_crunch_carrot, 0.82),
    ("crunch-hay.wav", gen_crunch_hay, 0.80),
    ("hoof-walk.wav", gen_hoof_walk, 0.76),
    ("hoof-trot.wav", gen_hoof_trot, 0.78),
    ("brush.wav", gen_brush, 0.75),
    ("hoof-scrape.wav", gen_hoof_scrape, 0.78),
    ("hoof-pop.wav", gen_hoof_pop, 0.80),
    ("ear-flick.wav", gen_ear_flick, 0.80),
    ("tail-swish.wav", gen_tail_swish, 0.80),
    ("wish-chime.wav", gen_wish_chime, 0.80),
    ("levelup-chime.wav", gen_levelup_chime, 0.82),
]


def main():
    total_bytes = 0
    for fname, fn, target_peak in GENERATORS:
        samples = fn()
        max_abs, rms = write_wav(fname, samples, target_peak)
        path = os.path.join(OUT_DIR, fname)
        sz = os.path.getsize(path)
        total_bytes += sz
        if rms <= 0.03:
            raise AssertionError(f"{fname}: RMS too low ({rms:.4f})")
        if not (0.55 <= max_abs <= 0.92):
            raise AssertionError(f"{fname}: peak out of safe range ({max_abs:.4f})")
        # Verify valid WAV header
        with wave.open(path, "rb") as wf:
            assert wf.getnchannels() == 1
            assert wf.getframerate() == SR
            assert wf.getnframes() > int(0.1 * SR)
        print(f"OK {fname:18s} {sz:6d} B  peak={max_abs:.3f}  rms={rms:.3f}")
    print(f"ALL {len(GENERATORS)} SOUNDS VERIFIED ({total_bytes / 1024:.1f} KB total)")


if __name__ == "__main__":
    main()
