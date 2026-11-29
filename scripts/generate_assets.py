import os
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "public" / "assets"
ICONS = ROOT / "public" / "icons"

for sub in ["bg", "equipment", "food", "characters"]:
    (ASSETS / sub).mkdir(parents=True, exist_ok=True)
ICONS.mkdir(parents=True, exist_ok=True)


def wrap_svg(width: int, height: int, body: str) -> str:
    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * {{ margin: 0; padding: 0; }}
  html, body {{ width: {width}px; height: {height}px; background: transparent; overflow: hidden; }}
  svg {{ display: block; width: {width}px; height: {height}px; }}
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
{body}
</svg>
</body>
</html>"""


def diner_floor_svg() -> str:
    # 1536 x 864 (16 cols x 9 rows, 96px per tile; kitchen cols 0..5 = 576px, dining cols 6..15 = 960px)
    tiles = []
    # Kitchen slate tiles (cols 0..5)
    for r in range(9):
        for c in range(6):
            x, y = c * 96, r * 96
            shade = "#2b303a" if (r + c) % 2 == 0 else "#252a33"
            tiles.append(f'<rect x="{x}" y="{y}" width="96" height="96" fill="{shade}" stroke="#1c2028" stroke-width="2"/>')
    # Dining checkerboard tiles (cols 6..15)
    for r in range(9):
        for c in range(6, 16):
            x, y = c * 96, r * 96
            if r == 0:
                shade = "#5c2b1c"
            elif (r + c) % 2 == 0:
                shade = "#f7ebd9"
            else:
                shade = "#e6cbb0"
            tiles.append(f'<rect x="{x}" y="{y}" width="96" height="96" fill="{shade}" stroke="#d6b697" stroke-width="1.5"/>')

    tiles_str = "\n".join(tiles)
    return f"""
    <defs>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3a1912"/>
        <stop offset="100%" stop-color="#6b2b1d"/>
      </linearGradient>
      <linearGradient id="brassDivider" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#8a5a19"/>
        <stop offset="50%" stop-color="#f5c76b"/>
        <stop offset="100%" stop-color="#7a4c12"/>
      </linearGradient>
      <radialGradient id="warmPool" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#ffb86c" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#ffb86c" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="sidewalk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7c6e63"/>
        <stop offset="100%" stop-color="#5a4f46"/>
      </linearGradient>
    </defs>
    {tiles_str}
    <!-- Top wood & brick wainscot wall -->
    <rect x="0" y="0" width="1536" height="76" fill="url(#wallGrad)"/>
    <rect x="0" y="72" width="1536" height="10" fill="url(#brassDivider)"/>
    <!-- Kitchen / Dining brass floor divider -->
    <rect x="570" y="0" width="12" height="864" fill="url(#brassDivider)"/>
    <!-- Warm ambient dining glow -->
    <ellipse cx="1060" cy="360" rx="460" ry="300" fill="url(#warmPool)"/>
    <!-- Bottom glass storefront & entrance mat (cols 11..12, row 8) -->
    <rect x="0" y="838" width="1048" height="26" fill="#2d1710"/>
    <rect x="1256" y="838" width="280" height="26" fill="#2d1710"/>
    <rect x="1050" y="772" width="198" height="92" rx="10" fill="url(#sidewalk)" stroke="#f5c76b" stroke-width="3"/>
    <rect x="1068" y="786" width="162" height="62" rx="8" fill="#991b1b" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="1149" y="824" text-anchor="middle" fill="#fef3c7" font-family="sans-serif" font-weight="800" font-size="22" letter-spacing="3">WELCOME</text>
    <!-- Subtle wall menu frames -->
    <rect x="740" y="14" width="150" height="48" rx="6" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
    <rect x="920" y="14" width="150" height="48" rx="6" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
    <rect x="1100" y="14" width="150" height="48" rx="6" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
    """


def hero_cover_svg() -> str:
    return """
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1e0b16"/>
        <stop offset="45%" stop-color="#7c2d12"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
      <radialGradient id="neonGlow" cx="50%" cy="32%" r="45%">
        <stop offset="0%" stop-color="#fb7185" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bunTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fcd34d"/>
        <stop offset="55%" stop-color="#d97706"/>
        <stop offset="100%" stop-color="#92400e"/>
      </linearGradient>
      <linearGradient id="patty" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7c2d12"/>
        <stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
      <radialGradient id="tableGlow" cx="50%" cy="75%" r="50%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#1c100b" stop-opacity="0.95"/>
      </radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#sky)"/>
    <rect width="1920" height="1080" fill="url(#neonGlow)"/>
    <!-- Distant retro diner building silhouette -->
    <rect x="180" y="280" width="1560" height="540" rx="28" fill="#2c140e" stroke="#f59e0b" stroke-width="5"/>
    <rect x="240" y="340" width="440" height="320" rx="16" fill="#fef3c7" fill-opacity="0.88"/>
    <rect x="740" y="340" width="440" height="320" rx="16" fill="#fde68a" fill-opacity="0.88"/>
    <rect x="1240" y="340" width="440" height="320" rx="16" fill="#fef3c7" fill-opacity="0.88"/>
    <!-- Awning stripes -->
    <path d="M160 280 L1760 280 L1790 350 L130 350 Z" fill="#dc2626"/>
    <rect x="300" y="280" width="120" height="70" fill="#fff8f0"/>
    <rect x="540" y="280" width="120" height="70" fill="#fff8f0"/>
    <rect x="780" y="280" width="120" height="70" fill="#fff8f0"/>
    <rect x="1020" y="280" width="120" height="70" fill="#fff8f0"/>
    <rect x="1260" y="280" width="120" height="70" fill="#fff8f0"/>
    <rect x="1500" y="280" width="120" height="70" fill="#fff8f0"/>
    <!-- Foreground glossy table -->
    <rect x="0" y="760" width="1920" height="320" fill="#1c100b"/>
    <rect x="0" y="760" width="1920" height="320" fill="url(#tableGlow)"/>
    <!-- Foreground Hero Burger -->
    <g transform="translate(960, 680) scale(1.65)">
      <ellipse cx="0" cy="120" rx="210" ry="42" fill="#000" fill-opacity="0.45"/>
      <rect x="-155" y="48" width="310" height="54" rx="26" fill="url(#bunTop)"/>
      <rect x="-168" y="12" width="336" height="44" rx="20" fill="url(#patty)"/>
      <path d="M-165 14 L-90 42 L-30 14 L35 45 L105 14 L165 36 L165 8 L-165 8 Z" fill="#facc15"/>
      <path d="M-170 4 Q-120 -18 -70 4 T30 4 T130 4 T170 4" fill="none" stroke="#4ade80" stroke-width="18" stroke-linecap="round"/>
      <rect x="-145" y="-22" width="290" height="22" rx="10" fill="#ef4444"/>
      <path d="M-160 -20 C-160 -125 160 -125 160 -20 Z" fill="url(#bunTop)"/>
      <ellipse cx="-65" cy="-76" rx="34" ry="12" fill="#fef3c7" fill-opacity="0.45" transform="rotate(-18 -65 -76)"/>
      <ellipse cx="-45" cy="-65" rx="7" ry="4" fill="#fef3c7"/>
      <ellipse cx="20" cy="-82" rx="7" ry="4" fill="#fef3c7"/>
      <ellipse cx="75" cy="-58" rx="7" ry="4" fill="#fef3c7"/>
    </g>
    """


def equipment_svgs() -> dict[str, str]:
    return {
        "counter": """
          <defs>
            <linearGradient id="cBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ef4444"/><stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
            <linearGradient id="cTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff8f0"/><stop offset="100%" stop-color="#e7d3be"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="438" rx="200" ry="42" fill="#000" fill-opacity="0.32"/>
          <rect x="52" y="190" width="408" height="236" rx="24" fill="url(#cBody)" stroke="#450a0a" stroke-width="8"/>
          <rect x="68" y="255" width="376" height="22" rx="8" fill="#fbbf24"/>
          <rect x="40" y="138" width="432" height="78" rx="20" fill="url(#cTop)" stroke="#78350f" stroke-width="7"/>
          <!-- POS Register -->
          <rect x="196" y="64" width="120" height="92" rx="14" fill="#334155" stroke="#0f172a" stroke-width="6"/>
          <rect x="210" y="78" width="92" height="52" rx="8" fill="#38bdf8"/>
          <rect x="220" y="160" width="72" height="22" rx="6" fill="#94a3b8"/>
          <!-- Tray mat -->
          <rect x="336" y="152" width="102" height="48" rx="8" fill="#dc2626" stroke="#fbbf24" stroke-width="3"/>
        """,
        "grill": """
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#64748b"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="442" rx="196" ry="38" fill="#000" fill-opacity="0.34"/>
          <rect x="56" y="150" width="400" height="275" rx="22" fill="url(#steel)" stroke="#1e293b" stroke-width="8"/>
          <rect x="74" y="114" width="364" height="170" rx="16" fill="#334155" stroke="#0f172a" stroke-width="7"/>
          <rect x="92" y="132" width="328" height="134" rx="10" fill="#1e293b"/>
          <!-- Sizzling patties + melted cheese -->
          <ellipse cx="176" cy="196" rx="54" ry="36" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M138 182 L178 202 L212 180 L198 164 L152 164 Z" fill="#facc15"/>
          <ellipse cx="332" cy="196" rx="54" ry="36" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M294 182 L334 202 L368 180 L354 164 L308 164 Z" fill="#facc15"/>
          <!-- Knobs -->
          <circle cx="136" cy="340" r="20" fill="#dc2626" stroke="#0f172a" stroke-width="5"/>
          <circle cx="216" cy="340" r="20" fill="#f59e0b" stroke="#0f172a" stroke-width="5"/>
          <circle cx="296" cy="340" r="20" fill="#f59e0b" stroke="#0f172a" stroke-width="5"/>
          <circle cx="376" cy="340" r="20" fill="#dc2626" stroke="#0f172a" stroke-width="5"/>
        """,
        "fryer": """
          <defs>
            <linearGradient id="fSteel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#64748b"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="442" rx="190" ry="38" fill="#000" fill-opacity="0.34"/>
          <rect x="68" y="136" width="376" height="292" rx="22" fill="url(#fSteel)" stroke="#1e293b" stroke-width="8"/>
          <rect x="96" y="152" width="144" height="122" rx="12" fill="#f59e0b" stroke="#78350f" stroke-width="6"/>
          <rect x="272" y="152" width="144" height="122" rx="12" fill="#f59e0b" stroke="#78350f" stroke-width="6"/>
          <!-- Golden fries in baskets -->
          <rect x="116" y="130" width="20" height="72" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>
          <rect x="142" y="120" width="20" height="82" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="168" y="128" width="20" height="74" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>
          <rect x="194" y="135" width="20" height="67" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="292" y="130" width="20" height="72" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>
          <rect x="318" y="122" width="20" height="80" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="344" y="128" width="20" height="74" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>
          <rect x="370" y="134" width="20" height="68" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="150" y="328" width="212" height="44" rx="10" fill="#1e293b"/>
          <circle cx="195" cy="350" r="10" fill="#22c55e"/>
          <circle cx="315" cy="350" r="10" fill="#ef4444"/>
        """,
        "drink_machine": """
          <ellipse cx="256" cy="442" rx="176" ry="36" fill="#000" fill-opacity="0.32"/>
          <rect x="92" y="96" width="328" height="334" rx="26" fill="#e2e8f0" stroke="#1e293b" stroke-width="8"/>
          <rect x="114" y="116" width="284" height="106" rx="16" fill="#dc2626" stroke="#7f1d1d" stroke-width="6"/>
          <!-- Glowing dispenser nozzles -->
          <rect x="148" y="236" width="38" height="46" rx="8" fill="#334155"/>
          <rect x="237" y="236" width="38" height="46" rx="8" fill="#334155"/>
          <rect x="326" y="236" width="38" height="46" rx="8" fill="#334155"/>
          <!-- Cups -->
          <path d="M142 308 L192 308 L184 378 L150 378 Z" fill="#f43f5e" stroke="#881337" stroke-width="4"/>
          <path d="M231 308 L281 308 L273 378 L239 378 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="4"/>
          <path d="M320 308 L370 308 L362 378 L328 378 Z" fill="#fbbf24" stroke="#78350f" stroke-width="4"/>
          <rect x="114" y="382" width="284" height="24" rx="6" fill="#475569"/>
        """,
        "kiosk": """
          <ellipse cx="256" cy="444" rx="150" ry="32" fill="#000" fill-opacity="0.32"/>
          <rect x="144" y="340" width="224" height="92" rx="18" fill="#475569" stroke="#0f172a" stroke-width="7"/>
          <rect x="128" y="68" width="256" height="292" rx="26" fill="#1e293b" stroke="#0f172a" stroke-width="8"/>
          <rect x="150" y="92" width="212" height="218" rx="14" fill="#fff8f0"/>
          <!-- Mini burger UI on screen -->
          <circle cx="256" cy="178" r="54" fill="#fef3c7" stroke="#f59e0b" stroke-width="5"/>
          <path d="M220 176 C220 144 292 144 292 176 Z" fill="#d97706"/>
          <rect x="218" y="178" width="76" height="14" rx="6" fill="#7c2d12"/>
          <rect x="222" y="192" width="68" height="14" rx="6" fill="#f59e0b"/>
          <rect x="180" y="256" width="152" height="36" rx="18" fill="#dc2626"/>
        """,
        "booth": """
          <ellipse cx="256" cy="438" rx="205" ry="42" fill="#000" fill-opacity="0.32"/>
          <!-- Left & Right plush red leather seats -->
          <rect x="50" y="142" width="108" height="270" rx="26" fill="#dc2626" stroke="#7f1d1d" stroke-width="7"/>
          <rect x="354" y="142" width="108" height="270" rx="26" fill="#dc2626" stroke="#7f1d1d" stroke-width="7"/>
          <rect x="64" y="160" width="80" height="44" rx="14" fill="#ef4444"/>
          <rect x="368" y="160" width="80" height="44" rx="14" fill="#ef4444"/>
          <!-- Oak table -->
          <rect x="136" y="168" width="240" height="226" rx="20" fill="#d97706" stroke="#78350f" stroke-width="7"/>
          <rect x="154" y="186" width="204" height="190" rx="12" fill="#f59e0b" fill-opacity="0.55"/>
          <!-- Ketchup & Mustard -->
          <rect x="214" y="220" width="28" height="58" rx="8" fill="#ef4444" stroke="#7f1d1d" stroke-width="4"/>
          <rect x="268" y="220" width="28" height="58" rx="8" fill="#facc15" stroke="#854d0e" stroke-width="4"/>
        """,
        "decor_plant": """
          <ellipse cx="256" cy="442" rx="140" ry="30" fill="#000" fill-opacity="0.28"/>
          <path d="M168 290 L344 290 L316 426 L196 426 Z" fill="#c2410c" stroke="#7c2d12" stroke-width="7"/>
          <rect x="154" y="272" width="204" height="32" rx="12" fill="#ea580c" stroke="#7c2d12" stroke-width="6"/>
          <ellipse cx="204" cy="186" rx="74" ry="52" fill="#16a34a" stroke="#14532d" stroke-width="6" transform="rotate(-28 204 186)"/>
          <ellipse cx="312" cy="192" rx="74" ry="52" fill="#22c55e" stroke="#14532d" stroke-width="6" transform="rotate(26 312 192)"/>
          <ellipse cx="256" cy="134" rx="68" ry="82" fill="#15803d" stroke="#14532d" stroke-width="6"/>
        """,
        "decor_neon": """
          <ellipse cx="256" cy="442" rx="166" ry="34" fill="#000" fill-opacity="0.34"/>
          <rect x="234" y="270" width="44" height="156" rx="10" fill="#334155" stroke="#0f172a" stroke-width="6"/>
          <rect x="166" y="402" width="180" height="30" rx="12" fill="#475569" stroke="#0f172a" stroke-width="6"/>
          <rect x="80" y="76" width="352" height="214" rx="34" fill="#1e1b4b" stroke="#f43f5e" stroke-width="10"/>
          <rect x="102" y="98" width="308" height="170" rx="22" fill="none" stroke="#fbbf24" stroke-width="6"/>
          <!-- Neon burger emblem -->
          <path d="M190 176 C190 130 322 130 322 176 Z" fill="none" stroke="#fbbf24" stroke-width="10" stroke-linecap="round"/>
          <line x1="180" y1="196" x2="332" y2="196" stroke="#fb7185" stroke-width="12" stroke-linecap="round"/>
          <path d="M192 216 L320 216" stroke="#38bdf8" stroke-width="10" stroke-linecap="round"/>
        """,
    }


def food_svgs() -> dict[str, str]:
    return {
        "classic_burger": """
          <ellipse cx="128" cy="212" rx="88" ry="20" fill="#000" fill-opacity="0.28"/>
          <rect x="52" y="160" width="152" height="36" rx="16" fill="#d97706" stroke="#78350f" stroke-width="5"/>
          <rect x="44" y="130" width="168" height="32" rx="14" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M48 132 L88 152 L128 132 L168 154 L208 132 L208 124 L48 124 Z" fill="#facc15"/>
          <path d="M44 118 Q76 102 108 118 T172 118 T212 118" fill="none" stroke="#4ade80" stroke-width="14" stroke-linecap="round"/>
          <rect x="54" y="96" width="148" height="16" rx="8" fill="#ef4444"/>
          <path d="M48 98 C48 34 208 34 208 98 Z" fill="#f59e0b" stroke="#78350f" stroke-width="5"/>
          <ellipse cx="96" cy="64" rx="22" ry="8" fill="#fef3c7" fill-opacity="0.55" transform="rotate(-18 96 64)"/>
        """,
        "bacon_burger": """
          <ellipse cx="128" cy="216" rx="90" ry="20" fill="#000" fill-opacity="0.3"/>
          <rect x="52" y="170" width="152" height="32" rx="14" fill="#d97706" stroke="#78350f" stroke-width="5"/>
          <rect x="44" y="142" width="168" height="28" rx="12" fill="#451a03" stroke="#2d1004" stroke-width="5"/>
          <rect x="44" y="114" width="168" height="28" rx="12" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M46 116 L90 144 L132 116 L176 146 L210 116 L210 108 L46 108 Z" fill="#fbbf24"/>
          <path d="M44 96 L214 106" stroke="#dc2626" stroke-width="14" stroke-linecap="round"/>
          <path d="M48 94 C48 28 208 28 208 94 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="5"/>
          <ellipse cx="98" cy="58" rx="22" ry="8" fill="#fef3c7" fill-opacity="0.5" transform="rotate(-18 98 58)"/>
        """,
        "crispy_chicken": """
          <ellipse cx="128" cy="212" rx="88" ry="20" fill="#000" fill-opacity="0.28"/>
          <rect x="54" y="162" width="148" height="34" rx="15" fill="#d97706" stroke="#78350f" stroke-width="5"/>
          <rect x="40" y="122" width="176" height="42" rx="20" fill="#f59e0b" stroke="#92400e" stroke-width="5"/>
          <path d="M48 114 Q86 98 128 114 T208 114" fill="none" stroke="#22c55e" stroke-width="14" stroke-linecap="round"/>
          <path d="M50 100 C50 36 206 36 206 100 Z" fill="#fbbf24" stroke="#78350f" stroke-width="5"/>
        """,
        "truffle_fries": """
          <ellipse cx="128" cy="218" rx="76" ry="18" fill="#000" fill-opacity="0.28"/>
          <rect x="74" y="48" width="18" height="98" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="4" transform="rotate(-10 83 97)"/>
          <rect x="102" y="36" width="18" height="110" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="4"/>
          <rect x="130" y="34" width="18" height="112" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="4"/>
          <rect x="158" y="48" width="18" height="98" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="4" transform="rotate(10 167 97)"/>
          <path d="M62 114 L194 114 L176 208 L80 208 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="6"/>
          <circle cx="128" cy="162" r="20" fill="#fbbf24"/>
        """,
        "cola": """
          <ellipse cx="128" cy="222" rx="64" ry="16" fill="#000" fill-opacity="0.28"/>
          <path d="M148 34 L170 34 L152 86 L134 86 Z" fill="#f43f5e" stroke="#881337" stroke-width="4"/>
          <path d="M74 80 L182 80 L166 214 L90 214 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="6"/>
          <ellipse cx="128" cy="80" rx="58" ry="14" fill="#f8fafc" stroke="#475569" stroke-width="5"/>
          <circle cx="128" cy="148" r="26" fill="#fff8f0" fill-opacity="0.9"/>
        """,
        "milkshake": """
          <ellipse cx="128" cy="224" rx="64" ry="16" fill="#000" fill-opacity="0.28"/>
          <path d="M84 98 L172 98 L156 214 L100 214 Z" fill="#fbcfe8" stroke="#be185d" stroke-width="6"/>
          <path d="M76 96 C76 48 180 48 180 96 Z" fill="#fff8f0" stroke="#e2e8f0" stroke-width="5"/>
          <circle cx="128" cy="46" r="14" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/>
          <rect x="148" y="30" width="12" height="66" rx="5" fill="#fbbf24" transform="rotate(14 154 63)"/>
        """,
    }


def character_svgs() -> dict[str, str]:
    def person(skin: str, shirt: str, pants: str, hat: str | None, accent: str, accessory: str = "") -> str:
        hat_svg = ""
        if hat == "chef":
            hat_svg = '<path d="M180 124 C166 64 346 64 332 124 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="7"/><rect x="192" y="114" width="128" height="32" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>'
        elif hat == "visor":
            hat_svg = f'<path d="M190 132 C190 88 322 88 322 132 Z" fill="{accent}" stroke="#0f172a" stroke-width="6"/><rect x="184" y="128" width="144" height="20" rx="10" fill="#fff8f0" stroke="#0f172a" stroke-width="5"/>'
        elif hat == "beret":
            hat_svg = '<ellipse cx="256" cy="108" rx="76" ry="30" fill="#7c2d12" stroke="#451a03" stroke-width="6"/>'

        return f"""
          <ellipse cx="256" cy="458" rx="96" ry="24" fill="#000" fill-opacity="0.3"/>
          <!-- Legs -->
          <rect x="206" y="348" width="38" height="96" rx="16" fill="{pants}" stroke="#0f172a" stroke-width="6"/>
          <rect x="268" y="348" width="38" height="96" rx="16" fill="{pants}" stroke="#0f172a" stroke-width="6"/>
          <!-- Torso -->
          <rect x="176" y="218" width="160" height="148" rx="44" fill="{shirt}" stroke="#0f172a" stroke-width="7"/>
          <!-- Apron / Tie -->
          <rect x="206" y="242" width="100" height="114" rx="18" fill="{accent}" fill-opacity="0.92"/>
          <!-- Head -->
          <circle cx="256" cy="166" r="64" fill="{skin}" stroke="#0f172a" stroke-width="7"/>
          <circle cx="234" cy="164" r="7" fill="#0f172a"/>
          <circle cx="278" cy="164" r="7" fill="#0f172a"/>
          <path d="M236 188 Q256 204 276 188" fill="none" stroke="#7c2d12" stroke-width="6" stroke-linecap="round"/>
          {hat_svg}
          {accessory}
        """

    return {
        "staff_chef": person("#fed7aa", "#ffffff", "#1e293b", "chef", "#dc2626"),
        "staff_cashier": person("#fde68a", "#dc2626", "#1e293b", "visor", "#fbbf24"),
        "staff_server": person("#fed7aa", "#1e293b", "#0f172a", None, "#f59e0b", '<ellipse cx="366" cy="276" rx="46" ry="12" fill="#cbd5e1" stroke="#334155" stroke-width="5"/>'),
        "cust_office": person("#fde68a", "#2563eb", "#1e293b", None, "#1e40af", '<rect x="336" y="302" width="52" height="42" rx="8" fill="#78350f" stroke="#451a03" stroke-width="5"/>'),
        "cust_student": person("#fed7aa", "#16a34a", "#334155", None, "#fde047"),
        "cust_vip": person("#fde68a", "#7e22ce", "#1e293b", "beret", "#fbbf24"),
    }


def pwa_icon_svg() -> str:
    return """
    <defs>
      <radialGradient id="bg" cx="50%" cy="35%" r="70%">
        <stop offset="0%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/>
      </radialGradient>
    </defs>
    <rect width="512" height="512" rx="112" fill="url(#bg)"/>
    <circle cx="256" cy="256" r="196" fill="none" stroke="#fbbf24" stroke-width="14"/>
    <g transform="translate(128, 128) scale(1.0)">
      <rect x="44" y="164" width="168" height="38" rx="17" fill="#d97706" stroke="#451a03" stroke-width="7"/>
      <rect x="36" y="130" width="184" height="36" rx="15" fill="#5c240c" stroke="#2d1004" stroke-width="7"/>
      <path d="M42 134 L88 156 L128 134 L172 156 L212 134 L212 122 L42 122 Z" fill="#facc15"/>
      <path d="M38 114 Q76 96 112 114 T182 114 T218 114" fill="none" stroke="#4ade80" stroke-width="16" stroke-linecap="round"/>
      <path d="M40 96 C40 24 216 24 216 96 Z" fill="#f59e0b" stroke="#451a03" stroke-width="7"/>
    </g>
    """


def main() -> None:
    jobs: list[tuple[str, int, int, Path, bool]] = []
    jobs.append((diner_floor_svg(), 1536, 864, ASSETS / "bg" / "diner_floor.webp", False))
    jobs.append((hero_cover_svg(), 1920, 1080, ASSETS / "bg" / "hero_cover.webp", False))

    for name, svg in equipment_svgs().items():
        jobs.append((svg, 512, 512, ASSETS / "equipment" / f"{name}.webp", True))

    for name, svg in food_svgs().items():
        jobs.append((svg, 256, 256, ASSETS / "food" / f"{name}.webp", True))

    for name, svg in character_svgs().items():
        jobs.append((svg, 512, 512, ASSETS / "characters" / f"{name}.webp", True))

    icon_tmp = ICONS / "icon-512.png"
    jobs.append((pwa_icon_svg(), 512, 512, icon_tmp, True))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for body, w, h, out_path, transparent in jobs:
            page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
            page.set_content(wrap_svg(w, h, body))
            tmp_png = out_path.with_suffix(".tmp.png")
            page.screenshot(path=str(tmp_png), omit_background=transparent)
            page.close()

            img = Image.open(tmp_png)
            if out_path.suffix == ".webp":
                img.save(out_path, format="WEBP", quality=92, method=6)
                tmp_png.unlink(missing_ok=True)
            else:
                img.save(out_path, format="PNG", optimize=True)
                tmp_png.unlink(missing_ok=True)
        browser.close()

    # Generate 192x192 PWA icon
    img512 = Image.open(ICONS / "icon-512.png")
    img512.resize((192, 192), Image.Resampling.LANCZOS).save(ICONS / "icon-192.png", format="PNG", optimize=True)
    print(f"Generated {len(jobs)} high-DPI assets successfully.")


if __name__ == "__main__":
    main()
