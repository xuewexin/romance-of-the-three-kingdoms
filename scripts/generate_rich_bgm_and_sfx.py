from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile

ROOT = Path(r"e:\Romance of the Three Kingdoms")
AUDIO_DIR = ROOT / "public" / "assets" / "audio"
SFX_DIR = AUDIO_DIR / "sfx"
FFMPEG = r"E:\ffmpeg\bin\ffmpeg.exe"
SR = 22050


def to_mp3(samples: np.ndarray, out_mp3: Path, bitrate: str = "128k"):
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = out_mp3.with_suffix(".tmp.wav")
    peak = float(np.max(np.abs(samples)))
    if peak > 1e-6:
        samples = samples / peak * 0.88
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    wavfile.write(tmp_wav, SR, pcm)
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(tmp_wav), "-b:a", bitrate, str(out_mp3)],
        check=True,
    )
    tmp_wav.unlink(missing_ok=True)


def add_reverb(sig: np.ndarray, wet: float = 0.25) -> np.ndarray:
    out = sig.copy()
    for d_ms, g in [(37, 0.32), (71, 0.22), (113, 0.14), (179, 0.09)]:
        d = int(SR * d_ms / 1000)
        if d < len(sig):
            out[d:] += sig[:-d] * g * wet
    return out


def pluck_string(freq: float, dur: float, brightness: float = 0.5, amp: float = 0.4) -> np.ndarray:
    n = int(SR * dur)
    delay = max(2, int(round(SR / max(40.0, freq))))
    buf = np.random.uniform(-1.0, 1.0, delay).astype(np.float64)
    # Smooth initial burst for warmer guzheng/pipa tone
    b, a = butter(1, min(0.95, max(0.08, brightness)), btype="low")
    buf = lfilter(b, a, buf)
    out = np.zeros(n, dtype=np.float64)
    decay = 0.996 - 0.002 * (1.0 - brightness)
    for i in range(n):
        idx = i % delay
        nxt = (i + 1) % delay
        out[i] = buf[idx]
        buf[idx] = decay * 0.5 * (buf[idx] + buf[nxt])
    env = np.exp(-np.linspace(0, 3.2, n))
    return out * env * amp


def flute_note(freq: float, dur: float, amp: float = 0.25, vibrato: float = 5.2) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    vib = 1.0 + 0.007 * np.sin(2 * np.pi * vibrato * t) * np.minimum(1.0, t / 0.25)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    wave = 0.72 * np.sin(phase) + 0.22 * np.sin(2 * phase) + 0.06 * np.sin(3 * phase)
    breath = np.random.normal(0, 0.03, n)
    b, a = butter(2, min(0.9, (freq * 3.0) / (SR * 0.5)), btype="low")
    wave = wave + lfilter(b, a, breath)
    atk = min(n // 3, int(SR * 0.14))
    rel = min(n // 3, int(SR * 0.18))
    env = np.ones(n)
    if atk > 0:
        env[:atk] = np.linspace(0, 1, atk)
    if rel > 0:
        env[-rel:] = np.linspace(1, 0, rel)
    return wave * env * amp


def war_drum(dur: float = 0.45, base_f: float = 95.0, amp: float = 0.7) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = base_f * np.exp(-t * 8.5) + 34.0
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t * 7.5)
    snap = np.random.normal(0, 1, n) * np.exp(-t * 28.0)
    b, a = butter(2, 0.18, btype="low")
    snap = lfilter(b, a, snap)
    return (body * 0.85 + snap * 0.35) * amp


def bronze_bell(freq: float, dur: float = 1.4, amp: float = 0.28) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    out = np.zeros(n)
    for ratio, weight, dec in [(1.0, 1.0, 2.2), (2.0, 0.55, 3.0), (2.41, 0.35, 3.8), (3.85, 0.2, 5.2)]:
        out += weight * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t * dec)
    return out * amp


def mix_at(buf: np.ndarray, clip: np.ndarray, sec: float):
    start = int(round(sec * SR))
    if start >= len(buf) or start < 0:
        return
    end = min(len(buf), start + len(clip))
    buf[start:end] += clip[: end - start]


def compose_track(
    name: str,
    bpm: float,
    bars: int,
    scale_hz: list[float],
    melody_pattern: list[int],
    bass_pattern: list[int],
    drum_style: str,
    lead_kind: str,
):
    beat = 60.0 / bpm
    total_sec = bars * 4 * beat
    n = int(SR * total_sec)
    mix = np.zeros(n, dtype=np.float64)

    for bar in range(bars):
        bar_t = bar * 4 * beat
        # Bass drone / guzheng root pluck
        b_idx = bass_pattern[bar % len(bass_pattern)]
        root_f = scale_hz[b_idx] * 0.5
        mix_at(mix, pluck_string(root_f, 4 * beat, brightness=0.35, amp=0.42), bar_t)
        mix_at(mix, flute_note(root_f, 4 * beat, amp=0.14, vibrato=3.5), bar_t)

        # Arpeggiated plucked accompaniment (8th notes)
        for step in range(8):
            t_step = bar_t + step * (beat * 0.5)
            m_idx = melody_pattern[(bar * 8 + step) % len(melody_pattern)]
            if m_idx >= 0:
                f = scale_hz[m_idx % len(scale_hz)]
                if m_idx >= len(scale_hz):
                    f *= 2.0
                mix_at(mix, pluck_string(f, beat * 1.4, brightness=0.58, amp=0.28), t_step)

        # Lead melody (half/quarter notes)
        for b in range(4):
            t_beat = bar_t + b * beat
            idx = melody_pattern[(bar * 4 + b) % len(melody_pattern)]
            if idx >= 0 and (b % 2 == 0 or lead_kind == "intense"):
                f = scale_hz[idx % len(scale_hz)] * (2.0 if idx >= len(scale_hz) else 1.0)
                if lead_kind in ("flute", "intense"):
                    mix_at(mix, flute_note(f, beat * 1.6, amp=0.22), t_beat)
                elif lead_kind == "bell":
                    mix_at(mix, bronze_bell(f, beat * 2.2, amp=0.20), t_beat)

        # War drums / percussion
        if drum_style == "war":
            for b in [0.0, 1.5, 2.0, 3.0, 3.5]:
                mix_at(mix, war_drum(0.4, 102.0 if b == 0 else 82.0, amp=0.52 if b == 0 else 0.34), bar_t + b * beat)
        elif drum_style == "intense":
            for b in [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]:
                mix_at(mix, war_drum(0.32, 112.0 if b in (0.0, 2.0) else 86.0, amp=0.58 if b in (0.0, 2.0) else 0.30), bar_t + b * beat)
            if bar % 2 == 0:
                mix_at(mix, bronze_bell(scale_hz[0], 1.5, amp=0.22), bar_t)
        elif drum_style == "march":
            for b in [0.0, 2.0, 3.0]:
                mix_at(mix, war_drum(0.45, 92.0, amp=0.38 if b == 0 else 0.24), bar_t + b * beat)
        elif drum_style == "cover":
            mix_at(mix, war_drum(0.7, 78.0, amp=0.42), bar_t)
            if bar % 2 == 0:
                mix_at(mix, bronze_bell(scale_hz[0] * 0.5, 2.2, amp=0.24), bar_t)

    # Smooth loop boundaries
    fade = int(SR * 0.12)
    mix[:fade] *= np.linspace(0, 1, fade)
    mix[-fade:] *= np.linspace(1, 0, fade)
    mix = add_reverb(mix, wet=0.32)
    to_mp3(mix, AUDIO_DIR / name)
    print(f"Generated BGM: {name} ({total_sec:.1f}s)")


def generate_sfx():
    # 1. Sword slash (steel whoosh + ring)
    n = int(SR * 0.38)
    t = np.linspace(0, 0.38, n, endpoint=False)
    noise = np.random.normal(0, 1, n) * np.exp(-t * 14)
    b, a = butter(2, [0.15, 0.65], btype="band")
    whoosh = lfilter(b, a, noise)
    ring = bronze_bell(1480, 0.38, 0.25) + np.sin(2 * np.pi * np.linspace(1900, 420, n) * t / 2) * np.exp(-t * 11) * 0.4
    to_mp3(whoosh * 0.7 + ring, SFX_DIR / "sfx_sword_slash.mp3")

    # 2. Heavy cleave (bass impact + crunch)
    cleave = war_drum(0.48, 130.0, 0.9) + bronze_bell(280, 0.48, 0.3)
    to_mp3(cleave, SFX_DIR / "sfx_heavy_cleave.mp3")

    # 3. Spear thrust (sharp high whistle)
    n3 = int(SR * 0.30)
    t3 = np.linspace(0, 0.30, n3, endpoint=False)
    f3 = np.linspace(2400, 680, n3)
    spear = np.sin(2 * np.pi * np.cumsum(f3) / SR) * np.exp(-t3 * 12) * 0.55
    noise3 = lfilter(*butter(2, [0.25, 0.8], btype="band"), np.random.normal(0, 1, n3)) * np.exp(-t3 * 16)
    to_mp3(spear + noise3 * 0.6, SFX_DIR / "sfx_spear_thrust.mp3")

    # 4. Bow arrow (string twang + arrow whistle)
    bow = pluck_string(210.0, 0.35, 0.7, 0.6)
    mix_at(bow, flute_note(1600, 0.22, 0.18, 0), 0.02)
    to_mp3(bow, SFX_DIR / "sfx_bow_arrow.mp3")

    # 5. Magic fire burst
    n5 = int(SR * 0.55)
    t5 = np.linspace(0, 0.55, n5, endpoint=False)
    fire_n = lfilter(*butter(2, 0.28, btype="low"), np.random.normal(0, 1, n5)) * np.sin(np.pi * t5 / 0.55)
    to_mp3(fire_n * 0.9 + war_drum(0.55, 85, 0.45), SFX_DIR / "sfx_magic_fire.mp3")

    # 6. Magic thunder
    n6 = int(SR * 0.75)
    t6 = np.linspace(0, 0.75, n6, endpoint=False)
    crack = lfilter(*butter(2, [0.1, 0.7], btype="band"), np.random.normal(0, 1, n6)) * np.exp(-t6 * 12)
    rumble = lfilter(*butter(2, 0.08, btype="low"), np.random.normal(0, 1, n6)) * np.exp(-t6 * 3.5)
    to_mp3(crack * 0.8 + rumble * 1.1, SFX_DIR / "sfx_magic_thunder.mp3")

    # 7. Shield block (bronze clash)
    shield = bronze_bell(620, 0.42, 0.5) + war_drum(0.42, 110, 0.4)
    to_mp3(shield, SFX_DIR / "sfx_shield_block.mp3")

    # 8. Heal chime (warm pentatonic shimmer)
    heal = np.zeros(int(SR * 0.8))
    for i, hz in enumerate([523.25, 659.25, 783.99, 1046.5]):
        mix_at(heal, bronze_bell(hz, 0.6, 0.28), i * 0.08)
    to_mp3(add_reverb(heal, 0.35), SFX_DIR / "sfx_heal_chime.mp3")

    # 9. Card flip / slip draw
    n9 = int(SR * 0.14)
    t9 = np.linspace(0, 0.14, n9, endpoint=False)
    slip = lfilter(*butter(2, [0.22, 0.68], btype="band"), np.random.normal(0, 1, n9)) * np.exp(-t9 * 22)
    to_mp3(slip, SFX_DIR / "sfx_card_flip.mp3")

    # 10. Gold coins clink
    coins = np.zeros(int(SR * 0.55))
    for i, hz in enumerate([2150, 2680, 2410]):
        mix_at(coins, bronze_bell(hz, 0.35, 0.28), i * 0.065)
    to_mp3(coins, SFX_DIR / "sfx_gold_coins.mp3")

    # 11. Battle horn march
    horn = flute_note(146.83, 0.85, 0.45, 3.0) + flute_note(220.0, 0.85, 0.35, 3.0)
    to_mp3(add_reverb(horn, 0.4), SFX_DIR / "sfx_horn_march.mp3")

    # 12. Ancient bronze gong
    gong = bronze_bell(196.0, 1.35, 0.65) + war_drum(1.35, 68.0, 0.5)
    to_mp3(add_reverb(gong, 0.45), SFX_DIR / "sfx_gong_endturn.mp3")
    print("Generated 12 SFX clips in public/assets/audio/sfx/")


def main():
    # D Pentatonic / A Minor / C Major / E Phrygian-oriental scales
    D_PENTA = [293.66, 329.63, 392.00, 440.00, 523.25]   # D4 E4 G4 A4 C5
    A_MIN_PENTA = [220.00, 261.63, 293.66, 329.63, 392.00]
    G_PENTA = [196.00, 220.00, 261.63, 293.66, 329.63]
    E_WAR = [164.81, 196.00, 220.00, 246.94, 293.66]

    compose_track("bgm_cover.mp3", 72, 8, D_PENTA, [0, 2, 3, 4, 3, 2, 1, 0, 2, 3, 5, 4, 3, 2, 1, 0], [0, 2, 3, 0], "cover", "flute")
    compose_track("bgm_map.mp3", 92, 8, G_PENTA, [0, 1, 2, 4, 3, 2, 1, 2, 0, 2, 3, 4, 5, 4, 3, 2], [0, 3, 2, 0], "march", "flute")
    compose_track("bgm_camp.mp3", 64, 8, D_PENTA, [4, 3, 2, 0, 1, 2, 3, 2, 4, 5, 4, 3, 2, 1, 0, -1], [0, 1, 2, 0], "none", "flute")
    compose_track("bgm_act1.mp3", 104, 8, A_MIN_PENTA, [0, 2, 3, 2, 4, 3, 2, 1, 0, 3, 4, 5, 4, 3, 2, 0], [0, 3, 2, 4], "war", "flute")
    compose_track("bgm_act2.mp3", 116, 8, E_WAR, [0, 1, 3, 4, 3, 1, 2, 0, 0, 3, 4, 5, 4, 3, 1, 0], [0, 2, 3, 0], "intense", "intense")
    compose_track("bgm_act3.mp3", 108, 8, D_PENTA, [0, 2, 4, 5, 4, 2, 3, 1, 0, 3, 4, 6, 5, 4, 2, 0], [0, 2, 4, 3], "war", "bell")
    compose_track("bgm_act4.mp3", 98, 8, A_MIN_PENTA, [4, 3, 2, 0, 2, 3, 4, 5, 4, 2, 1, 0, 1, 2, 3, 0], [0, 4, 3, 2], "war", "flute")
    compose_track("bgm_boss.mp3", 128, 8, E_WAR, [0, 3, 4, 5, 4, 3, 2, 0, 4, 5, 6, 5, 4, 3, 1, 0], [0, 3, 4, 2], "intense", "intense")
    generate_sfx()


if __name__ == "__main__":
    main()
