export type VoiceState = 'select' | 'attack' | 'crit' | 'victory' | 'defeat';

const LEGACY_WAV_SLUGS = new Set(['guanyu', 'zhugeliang', 'ganning', 'caocao', 'lvbu']);

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  public masterVolume: number = 0.8;

  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmGain: GainNode | null = null;
  private currentBgmUrl: string | null = null;
  private bgmRequestToken: number = 0;
  private bgmVolume: number = 0.65;
  private sfxVolume: number = 0.85;
  private voiceVolume: number = 0.92;

  private bufferCache: Map<string, AudioBuffer> = new Map();
  private loadingPromises: Map<string, Promise<AudioBuffer | null>> = new Map();
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private lastVoiceTime: number = 0;

  private readonly voiceSlug: Record<string, string> = {
    // 蜀汉
    LIU_BEI: 'liu_bei',
    GUAN_YU: 'guanyu',
    ZHAO_YUN: 'zhao_yun',
    ZHUGE_LIANG: 'zhugeliang',
    ZHANG_FEI: 'zhang_fei',
    MA_CHAO: 'ma_chao',
    HUANG_ZHONG: 'huang_zhong',
    PANG_TONG: 'pang_tong',
    JIANG_WEI: 'jiang_wei',
    WEI_YAN: 'wei_yan',
    // 曹魏
    CAO_CAO: 'caocao',
    XIAHOU_DUN: 'xiahou_dun',
    XIAHOU_YUAN: 'xiahou_yuan',
    ZHANG_LIAO: 'zhang_liao',
    SIMA_YI: 'sima_yi',
    DIAN_WEI: 'dian_wei',
    XU_CHU: 'xu_chu',
    GUO_JIA: 'guo_jia',
    XU_HUANG: 'xu_huang',
    ZHEN_JI: 'zhen_ji',
    // 东吴
    SUN_QUAN: 'sun_quan',
    ZHOU_YU: 'zhou_yu',
    GAN_NING: 'ganning',
    SUN_CE: 'sun_ce',
    LU_XUN: 'lu_xun',
    TAISHI_CI: 'taishi_ci',
    LU_MENG: 'lu_meng',
    HUANG_GAI: 'huang_gai',
    SUN_SHANGXIANG: 'sun_shangxiang',
    // 群雄
    LU_BU: 'lvbu',
    DIAO_CHAN: 'diao_chan',
    ZHANG_JIAO: 'zhang_jiao',
    YUAN_SHAO: 'yuan_shao',
    YUAN_SHU: 'yuan_shu',
    GONGSUN_ZAN: 'gongsun_zan',
    // 敌方首领与精英映射
    boss_lv_bu: 'lvbu',
    boss_cao_cao: 'caocao',
    boss_zhang_jiao: 'zhang_jiao',
    elite_dian_wei: 'dian_wei',
    boss_destiny_spirit: 'sima_yi',
    elite_guan_hai: 'hua_xiong',
    elite_gao_shun: 'soldier_dongzhuo_guard',
    // 敌军兵卒
    enemy_yellow_chanter: 'soldier_yellow_priest',
    enemy_talisman_warrior: 'soldier_yellow_turban',
    yellow_warrior: 'soldier_yellow_turban',
    enemy_xiliang_cavalry: 'soldier_xiliang',
    enemy_water_soldier: 'soldier_wu_water'
  };

  constructor() {
    this.initAudioUnlock();
  }

  public setVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterVolume === 0) {
      this.setMuted(true);
    } else if (this.isMuted) {
      this.setMuted(false);
    } else if (this.bgmGain) {
      this.bgmGain.gain.value = this.bgmVolume * this.masterVolume;
    }
  }

  public isMutedState(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): boolean {
    this.isMuted = muted;
    if (this.bgmGain) {
      this.bgmGain.gain.value = this.isMuted ? 0 : this.bgmVolume * this.masterVolume;
    }
    if (this.isMuted) {
      this.stopActiveVoice();
    }
    return this.isMuted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.isMuted);
  }

  private initAudioUnlock(): void {
    const unlock = () => {
      const ctx = this.getContext();
      if (ctx) {
        // Pre-warm frequent combat/UI SFX in background
        const warmList = [
          '/assets/audio/sfx/sfx_sword_slash.mp3',
          '/assets/audio/sfx/sfx_shield_block.mp3',
          '/assets/audio/sfx/sfx_card_flip.mp3',
          '/assets/audio/sfx/sfx_gong_endturn.mp3',
          '/assets/audio/sfx/sfx_heal_chime.mp3',
          '/assets/audio/sfx/sfx_gold_coins.mp3'
        ];
        warmList.forEach((u) => {
          void this.loadAudioBuffer(u);
        });
      }
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
  }

  private getContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private async loadAudioBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const inflight = this.loadingPromises.get(url);
    if (inflight) return inflight;

    const ctx = this.getContext();
    if (!ctx) return null;

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => ctx.decodeAudioData(buf))
      .then((audio) => {
        this.bufferCache.set(url, audio);
        this.loadingPromises.delete(url);
        return audio;
      })
      .catch(() => {
        this.loadingPromises.delete(url);
        return null;
      });

    this.loadingPromises.set(url, promise);
    return promise;
  }

  private playBufferedSfx(url: string, volScale: number = 1.0, fallback?: () => void): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const cached = this.bufferCache.get(url);
    if (cached) {
      const src = ctx.createBufferSource();
      src.buffer = cached;
      const gain = ctx.createGain();
      gain.gain.value = Math.min(1, this.sfxVolume * this.masterVolume * volScale);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      return;
    }

    if (fallback) fallback();
    void this.loadAudioBuffer(url);
  }

  // 1. 沉雄战鼓与号角 (进军 / 战役开启 / 踏破关隘)
  public playWarDrum(intensity: number = 1.0): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_horn_march.mp3', Math.min(1.1, intensity * 0.7), () => {
      this.playSynthWarDrum(intensity);
    });
  }

  private playSynthWarDrum(intensity: number = 1.0): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const strikes = [0, 0.16];
    strikes.forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 110 : 75, ctx.currentTime + offset);
      osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + offset + 0.35);
      gain.gain.setValueAtTime(0.45 * intensity * this.masterVolume, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + offset + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.36);
    });
  }

  // 2. 鸣金铜锣 (鸣金收兵 / 结束回合)
  public playGong(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_gong_endturn.mp3', 0.9, () => {
      const ctx = this.getContext();
      if (!ctx) return;
      [380, 570, 720].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(f * 0.94, ctx.currentTime + 0.6);
        gain.gain.setValueAtTime((0.25 / (idx + 1)) * this.masterVolume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.68);
      });
    });
  }

  // 3. 金戈交击 / 刀剑斩击
  public playSwordClash(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_sword_slash.mp3', 0.9, () => {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.32 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.008, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    });
  }

  public playSpearThrust(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_spear_thrust.mp3', 0.9, () => this.playSwordClash());
  }

  public playBowArrow(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_bow_arrow.mp3', 0.95, () => this.playSwordClash());
  }

  // 4. 铁壁格挡
  public playBlock(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_shield_block.mp3', 0.85, () => {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.3 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.008, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    });
  }

  public playMarch(): void {
    this.playWarDrum(0.75);
  }

  public playSlash(): void {
    this.playSwordClash();
  }

  public playHeavyHit(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_heavy_cleave.mp3', 0.95, () => this.playSynthWarDrum(1.1));
  }

  public playThunder(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_magic_thunder.mp3', 0.95, () => this.playHeavyHit());
  }

  public playFire(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_magic_fire.mp3', 0.9, () => this.playHeavyHit());
  }

  public playHeal(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_heal_chime.mp3', 0.9);
  }

  public playGoldCoins(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_gold_coins.mp3', 0.85);
  }

  public playCardDraw(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_card_flip.mp3', 0.75, () => {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    });
  }

  public playCardPlay(): void {
    this.playBufferedSfx('/assets/audio/sfx/sfx_card_flip.mp3', 0.95);
  }

  public playVictory(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [261.6, 293.7, 329.6, 392.0, 523.3];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.11);
      gain.gain.setValueAtTime(0.18 * this.masterVolume, ctx.currentTime + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.11);
      osc.stop(ctx.currentTime + idx * 0.11 + 0.36);
    });
  }

  public playDefeat(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.8);
    gain.gain.setValueAtTime(0.28 * this.masterVolume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  }

  // ===== 多场景古风背景音乐 =====
  public setBgmVolume(v: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, v));
    if (this.bgmGain) {
      this.bgmGain.gain.value = this.isMuted ? 0 : this.bgmVolume * this.masterVolume;
    }
  }

  public async playBGM(act: number): Promise<void> {
    const idx = Math.min(Math.max(1, Math.round(act)), 4);
    await this.playBgmUrl(`/assets/audio/bgm_act${idx}.mp3`, `/assets/audio/bgm_act${idx}.wav`);
  }

  public async playSceneBGM(screen: string, act: number, isBoss: boolean = false): Promise<void> {
    let url = '/assets/audio/bgm_cover.mp3';
    let fallbackUrl: string | undefined;

    if (screen === 'START_COVER' || screen === 'FACTION_SELECT') {
      url = '/assets/audio/bgm_cover.mp3';
    } else if (screen === 'MAP' || screen === 'PROLOGUE') {
      url = '/assets/audio/bgm_map.mp3';
    } else if (screen === 'REST' || screen === 'SHOP' || screen === 'EVENT') {
      url = '/assets/audio/bgm_camp.mp3';
    } else if (screen === 'BATTLE') {
      if (isBoss) {
        url = '/assets/audio/bgm_boss.mp3';
      } else {
        const idx = Math.min(Math.max(1, Math.round(act)), 4);
        url = `/assets/audio/bgm_act${idx}.mp3`;
        fallbackUrl = `/assets/audio/bgm_act${idx}.wav`;
      }
    } else if (screen === 'VICTORY') {
      url = '/assets/audio/bgm_cover.mp3';
    } else {
      const idx = Math.min(Math.max(1, Math.round(act)), 4);
      url = `/assets/audio/bgm_act${idx}.mp3`;
    }

    await this.playBgmUrl(url, fallbackUrl);
  }

  private async playBgmUrl(url: string, fallbackUrl?: string): Promise<void> {
    const ctx = this.getContext();
    if (!ctx) return;
    if (this.currentBgmUrl === url && this.bgmSource) return;

    const reqToken = ++this.bgmRequestToken;
    this.stopBGM();
    this.currentBgmUrl = url;

    let audio = await this.loadAudioBuffer(url);
    if (!audio && fallbackUrl) {
      audio = await this.loadAudioBuffer(fallbackUrl);
    }
    if (!audio || reqToken !== this.bgmRequestToken || this.isMuted) {
      if (reqToken === this.bgmRequestToken && !audio) {
        this.currentBgmUrl = null;
      }
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = audio;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = this.isMuted ? 0 : this.bgmVolume * this.masterVolume;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    this.bgmSource = src;
    this.bgmGain = gain;
  }

  private stopBGM(): void {
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
      } catch {
        /* 已停止 */
      }
    }
    this.bgmSource = null;
    this.bgmGain = null;
  }

  private stopActiveVoice(): void {
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {
        /* 已停止 */
      }
      this.activeVoiceSource = null;
    }
  }

  // ===== 全武将及敌将中文战斗配音 =====
  public playCharacterVoice(id: string, state: VoiceState): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const slug = this.voiceSlug[id];
    if (!slug) return;

    const now = performance.now();
    // Avoid micro-stutter on rapid multi-hit cards within 350ms unless victory/defeat/select
    if ((state === 'attack' || state === 'crit') && now - this.lastVoiceTime < 350) {
      return;
    }
    this.lastVoiceTime = now;

    const preferWav = LEGACY_WAV_SLUGS.has(slug) && state !== 'select';
    const primaryUrl = `/assets/audio/voices/${slug}_${state}.${preferWav ? 'wav' : 'mp3'}`;
    const altUrl = `/assets/audio/voices/${slug}_${state}.${preferWav ? 'mp3' : 'wav'}`;

    void (async () => {
      let audio = await this.loadAudioBuffer(primaryUrl);
      if (!audio) audio = await this.loadAudioBuffer(altUrl);
      if (!audio || this.isMuted) return;

      this.stopActiveVoice();
      const src = ctx.createBufferSource();
      src.buffer = audio;
      const g = ctx.createGain();
      g.gain.value = Math.min(1, this.voiceVolume * this.masterVolume);
      src.connect(g);
      g.connect(ctx.destination);
      src.onended = () => {
        if (this.activeVoiceSource === src) this.activeVoiceSource = null;
      };
      this.activeVoiceSource = src;
      src.start();
    })();
  }
}
