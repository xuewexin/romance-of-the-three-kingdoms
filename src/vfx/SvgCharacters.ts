// Character visual rendering with real multi-action pose sprite packs and SVG vector fallbacks
// Styled as authentic 2D living Three Kingdoms animated warriors (待机、攻击、防御、暴击、大招、战胜、失败)
import { resolveArtDef, stateImage } from '../data/characterArt.ts';

export interface ActionPack {
  idle: string;
  attack: string;
  defend: string;
  crit: string;
  ultimate: string;
  defeat: string;
  victory: string;
}

const FALLBACK_PACK: ActionPack = {
  idle: '/assets/characters/guanyu/idle.png',
  attack: '/assets/characters/guanyu/attack.png',
  defend: '/assets/characters/guanyu/defend.png',
  crit: '/assets/characters/guanyu/crit.png',
  ultimate: '/assets/characters/guanyu/ultimate.png',
  defeat: '/assets/characters/guanyu/defeat.png',
  victory: '/assets/characters/guanyu/victory.png'
};

function packFor(id: string): ActionPack {
  const def = resolveArtDef(id);
  if (!def) return { ...FALLBACK_PACK };
  return {
    idle: stateImage(def, 'idle'),
    attack: stateImage(def, 'attack'),
    defend: stateImage(def, 'defend'),
    crit: stateImage(def, 'crit'),
    ultimate: stateImage(def, 'ultimate'),
    defeat: stateImage(def, 'defeat'),
    victory: stateImage(def, 'victory')
  };
}

export class SvgCharacters {
  public static getUnitActionPack(id: string): ActionPack {
    return packFor(id);
  }

  public static getUnitImageUrl(id: string): string {
    return this.getUnitActionPack(id).idle;
  }

  public static getUnitCardImageUrl(id: string): string {
    const def = resolveArtDef(id);
    if (!def) return '/assets/characters/guanyu/idle.png';
    return stateImage(def, 'idle');
  }

  public static renderGeneralCardVisual(id: string, name: string): string {
    const cardImg = this.getUnitCardImageUrl(id);
    const spriteImg = this.getUnitImageUrl(id);
    return `
      <div class="general-card-portrait-wrap" data-char-id="${id}">
        <img src="${cardImg}" alt="${name}" class="general-card-portrait-img" onerror="this.onerror=null;this.src='${spriteImg}';" />
        <div class="general-card-portrait-vignette"></div>
      </div>
    `;
  }

  public static renderUnitVisual(id: string, name: string, isPlayerUnit?: boolean): string {
    const isPlayer = isPlayerUnit !== undefined ? isPlayerUnit : (id === 'player');
    const pack = this.getUnitActionPack(id);
    const def = resolveArtDef(id);
    const faction = def ? def.faction : (isPlayer ? 'SHU' : 'QUN');

    return `
      <div class="character-warrior-figure ${isPlayer ? 'hero-warrior' : 'enemy-warrior'} faction-${faction.toLowerCase()}" data-char-id="${id}">
        <!-- Seer Spirit Battle Array Pedestal (赛尔号风格对战光环法阵地台) -->
        <div class="seer-spirit-pedestal">
          <div class="pedestal-outer-ring"></div>
          <div class="pedestal-rune-glyphs"></div>
          <div class="pedestal-inner-glow"></div>
          <div class="ground-contact-shadow"></div>
        </div>

        <!-- Dragon Qi / Martial Flames Aura -->
        <div class="warrior-dragon-aura">
          <div class="aura-flame flame-1"></div>
          <div class="aura-flame flame-2"></div>
        </div>

        <!-- Living warrior silhouette body with full multi-action pose layers -->
        <div class="warrior-silhouette-body">
          <div class="action-pose-layers">
            <img src="${pack.idle}" alt="${name} 待机" class="action-pose-frame pose-idle active-pose" data-pose="idle" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/idle');}this.onerror=null;this.src='${pack.idle}';" />
            <img src="${pack.attack}" alt="${name} 攻击" class="action-pose-frame pose-attack" data-pose="attack" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/attack');}this.onerror=null;this.src='${pack.idle}';" />
            <img src="${pack.defend}" alt="${name} 防御" class="action-pose-frame pose-defend" data-pose="defend" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/defend');}this.onerror=null;this.src='${pack.idle}';" />
            <img src="${pack.crit}" alt="${name} 暴击" class="action-pose-frame pose-crit" data-pose="crit" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/crit');}this.onerror=null;this.src='${pack.idle}';" />
            <img src="${pack.ultimate}" alt="${name} 大招" class="action-pose-frame pose-ultimate" data-pose="ultimate" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/ultimate');}this.onerror=null;this.src='${pack.idle}';" />
            <img src="${pack.defeat}" alt="${name} 战败" class="action-pose-frame pose-defeat" data-pose="defeat" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/defeat');}this.onerror=null;this.src='${pack.idle}';" />
            <img src="${pack.victory}" alt="${name} 战胜" class="action-pose-frame pose-victory" data-pose="victory" onerror="if(${import.meta.env.DEV}){console.warn('[Missing Sprite] ${id}/victory');}this.onerror=null;this.src='${pack.idle}';" />
          </div>
          
          <!-- Dynamic Blade Glimmer Streak -->
          <div class="blade-gleam-streak"></div>

          <!-- Defensive Xuanwu Bagua Shield Barrier -->
          <div class="warrior-shield-barrier">
            <div class="barrier-trigram-ring"></div>
          </div>

          <!-- Fallback vector SVG if images fail -->
          <div class="character-fallback-svg" style="display:none; width:100%; height:100%;">
            ${this.getCharacterSvg(id)}
          </div>
        </div>
      </div>
    `;
  }

  public static getCharacterSvg(id: string): string {
    switch (id) {
      case 'LU_BU':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <defs>
              <linearGradient id="lb_armor" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#b45309"/>
                <stop offset="50%" stop-color="#78350f"/>
                <stop offset="100%" stop-color="#1c1917"/>
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="160" height="220" fill="#180b0e" />
            <!-- 雉尾翎紫金冠 -->
            <path d="M72 40 Q40 5 15 15 M88 40 Q120 5 145 15" stroke="#ef4444" stroke-width="3" fill="none"/>
            <path d="M50 48 L110 48 L100 68 L60 68 Z" fill="#ffd700" stroke="#b45309" stroke-width="2"/>
            <ellipse cx="80" cy="80" rx="26" ry="32" fill="#ffedd5" stroke="#78350f" stroke-width="1.5"/>
            <!-- 兽面吞头连环铠 -->
            <path d="M30 220 L30 120 Q80 100 130 120 L130 220 Z" fill="url(#lb_armor)" stroke="#ffd700" stroke-width="2"/>
            <circle cx="80" cy="155" r="14" fill="#b91c1c" stroke="#ffd700" stroke-width="2"/>
            <!-- 方天画戟月牙刃 -->
            <line x1="140" y1="20" x2="140" y2="210" stroke="#94a3b8" stroke-width="4"/>
            <path d="M140 30 Q120 45 140 60 Q160 45 140 30 Z" fill="#e2e8f0" stroke="#dc2626" stroke-width="1.5"/>
          </svg>
        `;

      case 'GUAN_YU':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <defs>
              <linearGradient id="gy_face" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#b83b38"/>
                <stop offset="100%" stop-color="#801815"/>
              </linearGradient>
              <linearGradient id="gy_robe" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#2d6a4f"/>
                <stop offset="100%" stop-color="#1b4332"/>
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="160" height="220" fill="#0d1b14" />
            <path d="M20 220 L20 130 Q80 90 140 130 L140 220 Z" fill="url(#gy_robe)" stroke="#d4af37" stroke-width="2"/>
            <ellipse cx="80" cy="75" rx="30" ry="38" fill="url(#gy_face)" stroke="#5c100e" stroke-width="2"/>
            <path d="M48 60 Q80 20 112 60 Q80 45 48 60 Z" fill="#1b4332" stroke="#d4af37" stroke-width="2"/>
            <path d="M64 88 Q80 180 74 195 Q82 170 85 110 Q90 180 98 88 Z" fill="#151515" stroke="#000" stroke-width="2"/>
            <!-- 青龙偃月刀 -->
            <line x1="25" y1="20" x2="25" y2="210" stroke="#475569" stroke-width="4"/>
            <path d="M25 25 Q5 50 25 75 Z" fill="#10b981" stroke="#34d399" stroke-width="1.5"/>
          </svg>
        `;

      case 'ZHAO_YUN':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <defs>
              <linearGradient id="zy_silver" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="60%" stop-color="#cbd5e1"/>
                <stop offset="100%" stop-color="#64748b"/>
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="160" height="220" fill="#0f172a" />
            <!-- 白袍与亮银鱼鳞铠 -->
            <path d="M25 220 L25 125 Q80 95 135 125 L135 220 Z" fill="url(#zy_silver)" stroke="#38bdf8" stroke-width="2"/>
            <ellipse cx="80" cy="74" rx="26" ry="32" fill="#ffedd5" stroke="#94a3b8" stroke-width="1.5"/>
            <!-- 银盔白羽 -->
            <path d="M54 52 Q80 25 106 52 Q80 40 54 52 Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="2"/>
            <path d="M80 30 Q105 10 90 2" stroke="#ffffff" stroke-width="3" fill="none"/>
            <!-- 亮银龙胆枪 -->
            <line x1="138" y1="15" x2="138" y2="210" stroke="#e2e8f0" stroke-width="3.5"/>
            <polygon points="138,5 132,25 144,25" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
          </svg>
        `;

      case 'CAO_CAO':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <defs>
              <linearGradient id="cc_purple" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#581c87"/>
                <stop offset="60%" stop-color="#3b0764"/>
                <stop offset="100%" stop-color="#1e1b4b"/>
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="160" height="220" fill="#140b1c" />
            <!-- 魏王紫金龙衮 -->
            <path d="M22 220 L22 120 Q80 85 138 120 L138 220 Z" fill="url(#cc_purple)" stroke="#ffd700" stroke-width="2"/>
            <ellipse cx="80" cy="75" rx="28" ry="34" fill="#ffedd5" stroke="#7e22ce" stroke-width="1.5"/>
            <!-- 帝冕平天冠 -->
            <rect x="45" y="40" width="70" height="12" fill="#1e1b4b" stroke="#ffd700" stroke-width="1.5"/>
            <line x1="50" y1="52" x2="50" y2="64" stroke="#ffd700" stroke-width="1.2"/>
            <line x1="110" y1="52" x2="110" y2="64" stroke="#ffd700" stroke-width="1.2"/>
            <!-- 倚天长剑 -->
            <line x1="135" y1="50" x2="115" y2="210" stroke="#c084fc" stroke-width="3.5"/>
            <circle cx="135" cy="50" r="5" fill="#ffd700"/>
          </svg>
        `;

      case 'ZHOU_YU':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <defs>
              <linearGradient id="zy_red" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#b91c1c"/>
                <stop offset="60%" stop-color="#991b1b"/>
                <stop offset="100%" stop-color="#450a0a"/>
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="160" height="220" fill="#1c0f0f" />
            <path d="M24 220 L24 125 Q80 90 136 125 L136 220 Z" fill="url(#zy_red)" stroke="#fbbf24" stroke-width="2"/>
            <ellipse cx="80" cy="74" rx="26" ry="32" fill="#ffedd5" stroke="#b91c1c" stroke-width="1.5"/>
            <!-- 都督锦袍与赤壁烽火扇 -->
            <path d="M60 145 Q80 120 100 145 Z" fill="#f59e0b" stroke="#ef4444" stroke-width="1.5"/>
          </svg>
        `;

      case 'ZHANG_FEI':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <rect x="0" y="0" width="160" height="220" fill="#18181b" />
            <path d="M20 220 L20 120 Q80 85 140 120 L140 220 Z" fill="#27272a" stroke="#d4af37" stroke-width="2"/>
            <ellipse cx="80" cy="75" rx="32" ry="38" fill="#a16207" stroke="#451a03" stroke-width="2"/>
            <!-- 豹头环眼，燕颔虎须 -->
            <circle cx="70" cy="70" r="4" fill="#fff"/>
            <circle cx="70" cy="70" r="2" fill="#000"/>
            <circle cx="90" cy="70" r="4" fill="#fff"/>
            <circle cx="90" cy="70" r="2" fill="#000"/>
            <path d="M55 90 Q80 160 105 90" stroke="#09090b" stroke-width="6" fill="none"/>
            <!-- 丈八蛇矛 -->
            <path d="M140 20 Q145 40 135 60 Q145 80 140 210" stroke="#94a3b8" stroke-width="4" fill="none"/>
          </svg>
        `;

      case 'ZHUGE_LIANG':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <defs>
              <linearGradient id="zgl_robe" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f8f9fa"/>
                <stop offset="100%" stop-color="#ced4da"/>
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="160" height="220" fill="#0c1824" />
            <path d="M20 220 L20 130 Q80 85 140 130 L140 220 Z" fill="url(#zgl_robe)" stroke="#495057" stroke-width="2"/>
            <ellipse cx="80" cy="72" rx="26" ry="32" fill="#ffdfba" stroke="#cc9566" stroke-width="2"/>
            <path d="M52 56 Q80 15 108 56 Q80 42 52 56 Z" fill="#212529" stroke="#38bdf8" stroke-width="2"/>
            <path d="M60 140 Q80 110 100 140 L80 160 Z" fill="#38bdf8" opacity="0.6"/>
          </svg>
        `;

      case 'GAN_NING':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <rect x="0" y="0" width="160" height="220" fill="#1c0f08" />
            <path d="M20 220 L20 130 Q80 90 140 130 L140 220 Z" fill="#e8590c" stroke="#d9480f" stroke-width="2"/>
            <ellipse cx="80" cy="76" rx="28" ry="34" fill="#fcc419" stroke="#d9480f" stroke-width="2"/>
            <circle cx="50" cy="180" r="10" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/>
            <circle cx="110" cy="180" r="10" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/>
          </svg>
        `;

      case 'DIAO_CHAN':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <rect x="0" y="0" width="160" height="220" fill="#260f1c" />
            <path d="M30 220 L30 130 Q80 100 130 130 L130 220 Z" fill="#f472b6" stroke="#fb7185" stroke-width="1.8"/>
            <ellipse cx="80" cy="75" rx="24" ry="30" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.2"/>
            <!-- 闭月流云水袖 -->
            <path d="M40 140 Q70 170 100 135" stroke="#fbcfe8" stroke-width="3" fill="none"/>
          </svg>
        `;

      case 'ZHANG_JIAO':
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <rect x="0" y="0" width="160" height="220" fill="#1c1808" />
            <path d="M25 220 L25 125 Q80 95 135 125 L135 220 Z" fill="#ca8a04" stroke="#eab308" stroke-width="2"/>
            <ellipse cx="80" cy="74" rx="27" ry="33" fill="#fef08a" stroke="#854d0e" stroke-width="1.5"/>
            <!-- 黄巾道冠与九节杖雷法 -->
            <rect x="52" y="45" width="56" height="14" fill="#eab308" stroke="#713f12" stroke-width="1.5"/>
            <line x1="135" y1="20" x2="135" y2="210" stroke="#fde047" stroke-width="3"/>
          </svg>
        `;

      default: {
        const isWei = id.includes('CAO') || id.includes('XIAHOU') || id.includes('ZHANG_L') || id.includes('SIMA') || id.includes('DIAN') || id.includes('GUO') || id.includes('XU') || id.includes('ZHEN');
        const isWu = id.includes('SUN') || id.includes('ZHOU') || id.includes('LU') || id.includes('GAN') || id.includes('TAISHI') || id.includes('HUANG_G');
        const isShu = id.includes('GUAN') || id.includes('ZHANG') || id.includes('ZHAO') || id.includes('ZHUGE') || id.includes('MA') || id.includes('HUANG_Z') || id.includes('PANG') || id.includes('JIANG');
        const robeColor = isShu ? '#15803d' : isWei ? '#1d4ed8' : isWu ? '#c2410c' : '#713f12';
        return `
          <svg viewBox="0 0 160 220" width="100%" height="100%" class="character-svg">
            <rect x="0" y="0" width="160" height="220" fill="#18181b" />
            <path d="M22 220 L22 125 Q80 90 138 125 L138 220 Z" fill="${robeColor}" stroke="#d4af37" stroke-width="2"/>
            <ellipse cx="80" cy="74" rx="27" ry="33" fill="#ffedd5" stroke="#78350f" stroke-width="1.5"/>
            <circle cx="80" cy="150" r="12" fill="#ffd700" stroke="#78350f" stroke-width="1.5"/>
          </svg>
        `;
      }
    }
  }
}
