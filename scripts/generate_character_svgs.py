import os

svg_defs = {
    'ma_chao': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_mc" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="60%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <linearGradient id="silver_armor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="lion_gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_mc)"/>
  <polygon points="0,520 180,340 320,460 480,280 600,420 600,800 0,800" fill="#090d16" opacity="0.8"/>
  <path d="M-20,380 Q200,320 420,400 T650,360" stroke="#e2e8f0" stroke-width="1.5" fill="none" opacity="0.2"/>
  <path d="M0,500 Q300,440 600,480" stroke="#94a3b8" stroke-width="2" fill="none" opacity="0.25"/>

  <!-- Cape -->
  <path d="M170,300 C100,420 120,680 140,780 L460,780 C480,680 500,420 430,300 Z" fill="#f1f5f9" opacity="0.9" stroke="#cbd5e1" stroke-width="2"/>

  <!-- Ma Chao Body & Armor -->
  <ellipse cx="300" cy="260" rx="55" ry="70" fill="#fde68a" stroke="#78350f" stroke-width="2"/>
  <!-- Lion Helmet -->
  <path d="M220,230 Q300,120 380,230 Q300,190 220,230 Z" fill="url(#lion_gold)" stroke="#451a03" stroke-width="3"/>
  <ellipse cx="300" cy="170" rx="25" ry="22" fill="#b45309" stroke="#fef08a" stroke-width="2"/>
  <circle cx="290" cy="168" r="4" fill="#fef08a"/>
  <circle cx="310" cy="168" r="4" fill="#fef08a"/>
  <!-- White horsehair crest -->
  <path d="M300,150 Q310,60 350,40 Q330,90 320,150 Z" fill="#ffffff" opacity="0.95"/>

  <!-- Face details -->
  <ellipse cx="300" cy="270" rx="40" ry="48" fill="#ffedd5"/>
  <path d="M275,260 L295,263 M325,260 L305,263" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="285" cy="268" r="4" fill="#0f172a"/>
  <circle cx="315" cy="268" r="4" fill="#0f172a"/>
  <path d="M300,270 L300,285 L306,288" stroke="#b45309" stroke-width="2.5" fill="none"/>
  <path d="M288,300 Q300,308 312,300" stroke="#991b1b" stroke-width="3" fill="none"/>

  <!-- Silver Lamellar Torso -->
  <path d="M210,330 L390,330 L420,540 L180,540 Z" fill="url(#silver_armor)" stroke="#334155" stroke-width="3"/>
  <circle cx="300" cy="420" r="32" fill="url(#lion_gold)" stroke="#451a03" stroke-width="2"/>

  <!-- Western Gold Spear -->
  <line x1="480" y1="60" x2="160" y2="760" stroke="#d4af37" stroke-width="7"/>
  <polygon points="480,60 520,30 500,80" fill="#f8fafc" stroke="#0284c7" stroke-width="2"/>
  <path d="M470,70 Q490,90 460,110" stroke="#dc2626" stroke-width="5" fill="none"/>

  <!-- Calligraphy Badge -->
  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(15,23,42,0.85)" stroke="#d4af37" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#fde047" text-anchor="middle" font-weight="bold">马</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#fde047" text-anchor="middle" font-weight="bold">超</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#38bdf8" text-anchor="middle">神威天将</text>
</svg>''',

    'huang_zhong': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_hz" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#2e1065"/>
      <stop offset="60%" stop-color="#17082e"/>
      <stop offset="100%" stop-color="#080214"/>
    </radialGradient>
    <linearGradient id="bronze_armor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="50%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_hz)"/>
  <polygon points="0,480 200,380 380,480 600,340 600,800 0,800" fill="#0f051d" opacity="0.9"/>
  
  <path d="M200,320 L400,320 L430,560 L170,560 Z" fill="url(#bronze_armor)" stroke="#78350f" stroke-width="3"/>
  
  <ellipse cx="300" cy="250" rx="48" ry="56" fill="#fed7aa" stroke="#78350f" stroke-width="2"/>
  <path d="M260,280 C270,410 330,410 340,280 Q300,320 260,280 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
  <path d="M275,240 L295,243 M325,240 L305,243" stroke="#451a03" stroke-width="3.5"/>
  <circle cx="285" cy="248" r="3.5" fill="#000"/>
  <circle cx="315" cy="248" r="3.5" fill="#000"/>
  <path d="M240,220 Q300,140 360,220 Z" fill="#b45309" stroke="#fde047" stroke-width="2"/>

  <!-- Massive Bow -->
  <path d="M120,120 Q240,400 120,680" stroke="#78350f" stroke-width="12" fill="none"/>
  <path d="M120,120 Q240,400 120,680" stroke="#fbbf24" stroke-width="4" fill="none"/>
  <line x1="120" y1="120" x2="120" y2="680" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="6,2"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(15,23,42,0.85)" stroke="#fbbf24" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#fbbf24" text-anchor="middle" font-weight="bold">黄</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#fbbf24" text-anchor="middle" font-weight="bold">忠</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#fed7aa" text-anchor="middle">老当益壮</text>
</svg>''',

    'pang_tong': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_pt" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="60%" stop-color="#270f03"/>
      <stop offset="100%" stop-color="#0c0401"/>
    </radialGradient>
    <linearGradient id="phoenix_robe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b45309"/>
      <stop offset="50%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_pt)"/>
  <path d="M-20,480 Q150,420 300,480 T620,440" stroke="#94a3b8" stroke-width="6" stroke-dasharray="14,8" fill="none" opacity="0.4"/>
  <path d="M-20,540 Q180,480 320,540 T620,500" stroke="#64748b" stroke-width="6" stroke-dasharray="14,8" fill="none" opacity="0.4"/>

  <path d="M160,340 L440,340 L480,780 L120,780 Z" fill="url(#phoenix_robe)" stroke="#f59e0b" stroke-width="2"/>
  
  <ellipse cx="300" cy="250" rx="45" ry="52" fill="#fed7aa" stroke="#78350f" stroke-width="2"/>
  <path d="M270,245 Q285,240 295,248 M330,245 Q315,240 305,248" stroke="#1c1917" stroke-width="3" fill="none"/>
  <circle cx="282" cy="250" r="3.5" fill="#000"/>
  <circle cx="318" cy="250" r="3.5" fill="#000"/>
  <polygon points="250,210 300,120 350,210" fill="#78350f" stroke="#d97706" stroke-width="2"/>
  <circle cx="300" cy="120" r="8" fill="#f59e0b"/>

  <rect x="330" y="380" width="120" height="40" rx="6" transform="rotate(-20 330 380)" fill="#d97706" stroke="#78350f" stroke-width="2"/>
  <line x1="340" y1="385" x2="440" y2="385" stroke="#451a03" stroke-width="2" stroke-dasharray="4,3" transform="rotate(-20 330 380)"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(15,23,42,0.85)" stroke="#d97706" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#f59e0b" text-anchor="middle" font-weight="bold">庞</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#f59e0b" text-anchor="middle" font-weight="bold">统</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#fed7aa" text-anchor="middle">凤雏先生</text>
</svg>''',

    'jiang_wei': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_jw" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="60%" stop-color="#022c22"/>
      <stop offset="100%" stop-color="#011510"/>
    </radialGradient>
    <linearGradient id="kirin_armor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="50%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_jw)"/>
  <polygon points="420,80 560,110 520,380 430,340" fill="#047857" opacity="0.5" stroke="#34d399" stroke-width="2"/>

  <path d="M200,320 L400,320 L430,560 L170,560 Z" fill="url(#kirin_armor)" stroke="#34d399" stroke-width="2.5"/>
  <ellipse cx="300" cy="250" rx="45" ry="54" fill="#ffedd5" stroke="#064e3b" stroke-width="2"/>
  <path d="M275,242 L295,245 M325,242 L305,245" stroke="#022c22" stroke-width="3.5"/>
  <circle cx="285" cy="250" r="3.5" fill="#022c22"/>
  <circle cx="315" cy="250" r="3.5" fill="#022c22"/>
  <path d="M240,210 Q300,140 360,210 Z" fill="#047857" stroke="#6ee7b7" stroke-width="2"/>

  <line x1="160" y1="80" x2="440" y2="760" stroke="#94a3b8" stroke-width="6"/>
  <polygon points="160,80 140,50 180,60" fill="#f8fafc" stroke="#34d399" stroke-width="2"/>
  <circle cx="160" cy="90" r="8" fill="#10b981"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(6,78,59,0.85)" stroke="#34d399" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#6ee7b7" text-anchor="middle" font-weight="bold">姜</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#6ee7b7" text-anchor="middle" font-weight="bold">维</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#d1fae5" text-anchor="middle">天水麒麟</text>
</svg>''',

    'guo_jia': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_gj" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="60%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <linearGradient id="wei_azure" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3b82f6"/>
      <stop offset="50%" stop-color="#1d4ed8"/>
      <stop offset="100%" stop-color="#172554"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_gj)"/>
  <path d="M0,320 Q300,280 600,320" stroke="#93c5fd" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M-20,440 Q250,400 620,440" stroke="#60a5fa" stroke-width="2" fill="none" opacity="0.2"/>

  <path d="M160,340 L440,340 L480,780 L120,780 Z" fill="url(#wei_azure)" stroke="#93c5fd" stroke-width="2"/>
  <ellipse cx="300" cy="340" rx="90" ry="35" fill="#f8fafc" opacity="0.95" stroke="#cbd5e1" stroke-width="1.5"/>

  <ellipse cx="300" cy="250" rx="44" ry="52" fill="#fef2f2" stroke="#1e3a8a" stroke-width="1.5"/>
  <path d="M275,242 L295,244 M325,242 L305,244" stroke="#1e293b" stroke-width="3"/>
  <circle cx="285" cy="248" r="3" fill="#1e40af"/>
  <circle cx="315" cy="248" r="3" fill="#1e40af"/>
  <polygon points="260,210 300,130 340,210" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/>

  <rect x="360" y="420" width="35" height="90" rx="4" fill="#ca8a04" stroke="#78350f" stroke-width="2"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(30,58,138,0.85)" stroke="#60a5fa" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#93c5fd" text-anchor="middle" font-weight="bold">郭</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#93c5fd" text-anchor="middle" font-weight="bold">嘉</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#dbeafe" text-anchor="middle">鬼谋奇佐</text>
</svg>''',

    'xu_huang': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_xh" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#374151"/>
      <stop offset="60%" stop-color="#1f2937"/>
      <stop offset="100%" stop-color="#111827"/>
    </radialGradient>
    <linearGradient id="axe_metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="50%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_xh)"/>
  <path d="M180,310 L420,310 L450,580 L150,580 Z" fill="#1f2937" stroke="#fbbf24" stroke-width="3"/>
  <ellipse cx="300" cy="240" rx="48" ry="55" fill="#fed7aa" stroke="#374151" stroke-width="2"/>
  <path d="M270,265 Q300,285 330,265" stroke="#111827" stroke-width="4" fill="none"/>
  <path d="M240,210 Q300,130 360,210 Z" fill="#4b5563" stroke="#fbbf24" stroke-width="3"/>
  <path d="M230,190 Q210,130 240,110 M370,190 Q390,130 360,110" stroke="#fbbf24" stroke-width="4" fill="none"/>

  <line x1="160" y1="100" x2="160" y2="750" stroke="#78350f" stroke-width="10"/>
  <path d="M160,140 Q60,180 160,260 Z" fill="url(#axe_metal)" stroke="#f59e0b" stroke-width="3"/>
  <path d="M160,160 Q220,180 160,240 Z" fill="url(#axe_metal)" stroke="#f59e0b" stroke-width="2"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(31,41,55,0.85)" stroke="#fbbf24" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#fbbf24" text-anchor="middle" font-weight="bold">徐</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#fbbf24" text-anchor="middle" font-weight="bold">晃</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#fef08a" text-anchor="middle">亚夫之风</text>
</svg>''',

    'taishi_ci': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_tc" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#7c2d12"/>
      <stop offset="60%" stop-color="#431407"/>
      <stop offset="100%" stop-color="#1a0602"/>
    </radialGradient>
    <linearGradient id="wu_copper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ea580c"/>
      <stop offset="50%" stop-color="#9a3412"/>
      <stop offset="100%" stop-color="#431407"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_tc)"/>
  <line x1="200" y1="100" x2="440" y2="500" stroke="#94a3b8" stroke-width="6"/>
  <line x1="400" y1="100" x2="160" y2="500" stroke="#94a3b8" stroke-width="6"/>
  <polygon points="200,100 170,70 210,80" fill="#e2e8f0" stroke="#ea580c" stroke-width="2"/>
  <polygon points="400,100 430,70 390,80" fill="#e2e8f0" stroke="#ea580c" stroke-width="2"/>

  <path d="M190,320 L410,320 L440,560 L160,560 Z" fill="url(#wu_copper)" stroke="#fbbf24" stroke-width="3"/>
  <ellipse cx="300" cy="250" rx="46" ry="54" fill="#fed7aa" stroke="#7c2d12" stroke-width="2"/>
  <path d="M275,245 L295,248 M325,245 L305,248" stroke="#1a0602" stroke-width="3.5"/>
  <circle cx="285" cy="252" r="3.5" fill="#000"/>
  <circle cx="315" cy="252" r="3.5" fill="#000"/>
  <path d="M240,210 Q300,130 360,210 Z" fill="#9a3412" stroke="#fbbf24" stroke-width="2.5"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(67,20,7,0.85)" stroke="#ea580c" stroke-width="2"/>
  <text x="65" y="85" font-family="Kaiti, serif" font-size="26" fill="#fdba74" text-anchor="middle" font-weight="bold">太史</text>
  <text x="65" y="135" font-family="Kaiti, serif" font-size="32" fill="#fdba74" text-anchor="middle" font-weight="bold">慈</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#fed7aa" text-anchor="middle">弦无虚发</text>
</svg>''',

    'lu_meng': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_lm" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="60%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_lm)"/>
  <path d="M0,450 Q300,400 600,450" stroke="#38bdf8" stroke-width="2" fill="none" opacity="0.2"/>
  <path d="M160,320 L440,320 L480,780 L120,780 Z" fill="#f8fafc" opacity="0.9" stroke="#94a3b8" stroke-width="2"/>
  <ellipse cx="300" cy="240" rx="45" ry="52" fill="#ffedd5" stroke="#1e293b" stroke-width="2"/>
  <path d="M275,238 L295,241 M325,238 L305,241" stroke="#0f172a" stroke-width="3"/>
  <circle cx="285" cy="244" r="3.5" fill="#000"/>
  <circle cx="315" cy="244" r="3.5" fill="#000"/>
  <polygon points="280,480 320,480 300,560" fill="#e2e8f0" stroke="#38bdf8" stroke-width="2"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(15,23,42,0.85)" stroke="#94a3b8" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#f8fafc" text-anchor="middle" font-weight="bold">吕</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#f8fafc" text-anchor="middle" font-weight="bold">蒙</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#93c5fd" text-anchor="middle">白衣渡江</text>
</svg>''',

    'huang_gai': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <radialGradient id="bg_hg" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#7c2d12"/>
      <stop offset="60%" stop-color="#451a03"/>
      <stop offset="100%" stop-color="#180802"/>
    </radialGradient>
    <radialGradient id="fire_flame" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="60%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg_hg)"/>
  <circle cx="480" cy="260" r="80" fill="url(#fire_flame)" opacity="0.8"/>

  <path d="M180,310 L420,310 L450,560 L150,560 Z" fill="#9a3412" stroke="#ea580c" stroke-width="3"/>
  <polygon points="140,280 240,280 220,540 160,540" fill="#334155" stroke="#f97316" stroke-width="3"/>
  <ellipse cx="300" cy="240" rx="48" ry="55" fill="#fed7aa" stroke="#451a03" stroke-width="2"/>
  <line x1="270" y1="220" x2="290" y2="270" stroke="#991b1b" stroke-width="2.5"/>
  <path d="M275,238 L295,240 M325,238 L305,240" stroke="#1f2937" stroke-width="3.5"/>
  <circle cx="285" cy="245" r="3.5" fill="#000"/>
  <circle cx="315" cy="245" r="3.5" fill="#000"/>
  <line x1="420" y1="180" x2="440" y2="360" stroke="#78350f" stroke-width="8"/>
  <polygon points="420,180 400,120 440,120" fill="#ea580c"/>
  <circle cx="420" cy="130" r="28" fill="url(#fire_flame)"/>

  <rect x="40" y="40" width="50" height="180" rx="6" fill="rgba(67,20,7,0.85)" stroke="#ea580c" stroke-width="2"/>
  <text x="65" y="90" font-family="Kaiti, serif" font-size="32" fill="#fdba74" text-anchor="middle" font-weight="bold">黄</text>
  <text x="65" y="140" font-family="Kaiti, serif" font-size="32" fill="#fdba74" text-anchor="middle" font-weight="bold">盖</text>
  <text x="65" y="185" font-family="Noto Serif SC, serif" font-size="14" fill="#fed7aa" text-anchor="middle">苦肉忠烈</text>
</svg>'''
}

out_dir = 'public/assets/characters'
os.makedirs(out_dir, exist_ok=True)
for name, content in svg_defs.items():
    path = os.path.join(out_dir, f'{name}.svg')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content.strip())
    print(f'Wrote {path}')
