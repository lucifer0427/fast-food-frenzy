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
    tiles = []
    # Kitchen slate tiles (cols 0..9, rows 0..24)
    for r in range(25):
        for c in range(10):
            x, y = c * 96, r * 96
            shade = "#2f3642" if (r + c) % 2 == 0 else "#282e38"
            tiles.append(
                f'<rect x="{x}" y="{y}" width="96" height="96" fill="{shade}" stroke="#1b2028" stroke-width="2"/>'
                f'<rect x="{x+3}" y="{y+3}" width="90" height="90" fill="none" stroke="#ffffff" stroke-opacity="0.04" stroke-width="1"/>'
            )
    # Dining warm checkerboard tiles (cols 10..29, rows 0..24)
    for r in range(25):
        for c in range(10, 30):
            x, y = c * 96, r * 96
            if r == 0:
                shade = "#5c2b1c"
            elif (r + c) % 2 == 0:
                shade = "#fbf1e3"
            else:
                shade = "#ecd4ba"
            tiles.append(
                f'<rect x="{x}" y="{y}" width="96" height="96" fill="{shade}" stroke="#d8b998" stroke-width="1.5"/>'
                f'<rect x="{x+2}" y="{y+2}" width="92" height="92" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>'
            )

    tiles_str = "\n".join(tiles)
    return f"""
    <defs>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2c120d"/>
        <stop offset="65%" stop-color="#5a2318"/>
        <stop offset="100%" stop-color="#7c2d12"/>
      </linearGradient>
      <linearGradient id="brassDivider" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#784b12"/>
        <stop offset="50%" stop-color="#fde047"/>
        <stop offset="100%" stop-color="#854d0e"/>
      </linearGradient>
      <linearGradient id="wallAO" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="sidewalk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8b7b6e"/>
        <stop offset="100%" stop-color="#5d5147"/>
      </linearGradient>
      <linearGradient id="glassReflect" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.22"/>
        <stop offset="50%" stop-color="#ffffff" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.2"/>
      </linearGradient>
    </defs>
    {tiles_str}
    <!-- Kitchen floor drain & stainless trim -->
    <rect x="448" y="1168" width="64" height="64" rx="8" fill="#1e242d" stroke="#475569" stroke-width="2"/>
    <line x1="460" y1="1182" x2="500" y2="1182" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
    <line x1="460" y1="1200" x2="500" y2="1200" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
    <line x1="460" y1="1218" x2="500" y2="1218" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>

    <!-- Top wood & brick wainscot wall + ambient occlusion shadow -->
    <rect x="0" y="80" width="2880" height="28" fill="url(#wallAO)"/>
    <rect x="0" y="0" width="2880" height="76" fill="url(#wallGrad)"/>
    <rect x="0" y="72" width="2880" height="10" fill="url(#brassDivider)"/>

    <!-- Kitchen / Dining brass & dark oak floor divider (at col 10 = 960px) -->
    <rect x="948" y="0" width="24" height="2400" fill="#000" fill-opacity="0.14"/>
    <rect x="954" y="0" width="12" height="2400" fill="url(#brassDivider)"/>

    <!-- Illustrated Menu Boards on Dining Wall -->
    <g transform="translate(1150, 12)">
      <rect width="190" height="52" rx="8" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
      <circle cx="30" cy="26" r="14" fill="#d97706"/>
      <rect x="18" y="24" width="24" height="6" rx="3" fill="#5c240c"/>
      <text x="58" y="23" fill="#fde68a" font-family="sans-serif" font-weight="800" font-size="11">BURGERS</text>
      <text x="58" y="39" fill="#fca5a5" font-family="sans-serif" font-weight="700" font-size="10">HOT &amp; JUICY</text>
    </g>
    <g transform="translate(1430, 12)">
      <rect width="190" height="52" rx="8" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
      <rect x="20" y="14" width="18" height="24" rx="3" fill="#dc2626"/>
      <rect x="22" y="10" width="14" height="8" rx="2" fill="#facc15"/>
      <text x="54" y="23" fill="#fde68a" font-family="sans-serif" font-weight="800" font-size="11">CRISPY FRIES</text>
      <text x="54" y="39" fill="#86efac" font-family="sans-serif" font-weight="700" font-size="10">TRUFFLE SALT</text>
    </g>
    <g transform="translate(1710, 12)">
      <rect width="190" height="52" rx="8" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
      <path d="M22 18 L36 18 L34 40 L24 40 Z" fill="#f472b6"/>
      <text x="52" y="23" fill="#fde68a" font-family="sans-serif" font-weight="800" font-size="11">SHAKES &amp; SODA</text>
      <text x="52" y="39" fill="#7dd3fc" font-family="sans-serif" font-weight="700" font-size="10">ICE COLD</text>
    </g>
    <g transform="translate(1990, 12)">
      <rect width="190" height="52" rx="8" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
      <circle cx="30" cy="26" r="14" fill="#fbbf24"/>
      <text x="54" y="23" fill="#fde68a" font-family="sans-serif" font-weight="800" font-size="11">VIP COMBOS</text>
      <text x="54" y="39" fill="#f9a8d4" font-family="sans-serif" font-weight="700" font-size="10">CHEF SPECIAL</text>
    </g>
    <g transform="translate(2270, 12)">
      <rect width="190" height="52" rx="8" fill="#1e130e" stroke="#f59e0b" stroke-width="2.5"/>
      <circle cx="30" cy="26" r="14" fill="#ef4444"/>
      <text x="54" y="23" fill="#fde68a" font-family="sans-serif" font-weight="800" font-size="11">FAMILY BOX</text>
      <text x="54" y="39" fill="#a7f3d0" font-family="sans-serif" font-weight="700" font-size="10">BEST VALUE</text>
    </g>

    <!-- Bottom glass storefront & entrance mat (cols 19..20, row 24 -> x=1824..2016, y=2304..2400) -->
    <rect x="0" y="2374" width="1820" height="26" fill="#2d1710"/>
    <rect x="40" y="2378" width="1740" height="10" rx="4" fill="url(#glassReflect)"/>
    <rect x="2020" y="2374" width="860" height="26" fill="#2d1710"/>
    <rect x="2044" y="2378" width="800" height="10" rx="4" fill="url(#glassReflect)"/>
    <rect x="1822" y="2308" width="198" height="92" rx="12" fill="url(#sidewalk)" stroke="#f5c76b" stroke-width="3"/>
    <rect x="1840" y="2322" width="162" height="62" rx="8" fill="#991b1b" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="1921" y="2360" text-anchor="middle" fill="#fef3c7" font-family="sans-serif" font-weight="800" font-size="22" letter-spacing="3">WELCOME</text>
    """


def hero_cover_svg() -> str:
    return """
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#170914"/>
        <stop offset="48%" stop-color="#7c2d12"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
      <radialGradient id="neonGlow" cx="50%" cy="30%" r="48%">
        <stop offset="0%" stop-color="#fb7185" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bunTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fde047"/>
        <stop offset="50%" stop-color="#d97706"/>
        <stop offset="100%" stop-color="#92400e"/>
      </linearGradient>
      <linearGradient id="patty" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7c2d12"/>
        <stop offset="100%" stop-color="#3b1202"/>
      </linearGradient>
      <radialGradient id="tableGlow" cx="50%" cy="75%" r="55%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#140a06" stop-opacity="0.96"/>
      </radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#sky)"/>
    <rect width="1920" height="1080" fill="url(#neonGlow)"/>
    <!-- Bokeh lights -->
    <circle cx="240" cy="180" r="38" fill="#fbbf24" fill-opacity="0.18"/>
    <circle cx="1640" cy="210" r="52" fill="#fb7185" fill-opacity="0.16"/>
    <circle cx="1450" cy="140" r="24" fill="#fde047" fill-opacity="0.22"/>
    <circle cx="420" cy="130" r="28" fill="#fde047" fill-opacity="0.15"/>
    <!-- Diner building -->
    <rect x="180" y="280" width="1560" height="540" rx="28" fill="#2c140e" stroke="#f59e0b" stroke-width="5"/>
    <rect x="240" y="340" width="440" height="320" rx="16" fill="#fef3c7" fill-opacity="0.88"/>
    <rect x="740" y="340" width="440" height="320" rx="16" fill="#fde68a" fill-opacity="0.92"/>
    <rect x="1240" y="340" width="440" height="320" rx="16" fill="#fef3c7" fill-opacity="0.88"/>
    <!-- Warm interior silhouettes -->
    <ellipse cx="460" cy="600" rx="90" ry="70" fill="#d97706" fill-opacity="0.3"/>
    <ellipse cx="1460" cy="600" rx="90" ry="70" fill="#d97706" fill-opacity="0.3"/>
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
    <!-- Side Fries -->
    <g transform="translate(460, 700) scale(1.25)">
      <ellipse cx="0" cy="95" rx="95" ry="22" fill="#000" fill-opacity="0.4"/>
      <rect x="-56" y="-82" width="20" height="105" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="4" transform="rotate(-10 -46 -30)"/>
      <rect x="-26" y="-96" width="20" height="118" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="4"/>
      <rect x="4" y="-98" width="20" height="120" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="4"/>
      <rect x="34" y="-82" width="20" height="104" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="4" transform="rotate(10 44 -30)"/>
      <path d="M-68 -16 L68 -16 L50 86 L-50 86 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="6"/>
    </g>
    <!-- Side Milkshake -->
    <g transform="translate(1460, 690) scale(1.25)">
      <ellipse cx="0" cy="105" rx="76" ry="20" fill="#000" fill-opacity="0.4"/>
      <path d="M-46 -28 L46 -28 L30 94 L-30 94 Z" fill="#fbcfe8" stroke="#be185d" stroke-width="6"/>
      <path d="M-52 -30 C-52 -82 52 -82 52 -30 Z" fill="#fff8f0" stroke="#e2e8f0" stroke-width="5"/>
      <circle cx="0" cy="-84" r="14" fill="#dc2626"/>
    </g>
    <!-- Center Hero Burger -->
    <g transform="translate(960, 680) scale(1.68)">
      <ellipse cx="0" cy="120" rx="210" ry="42" fill="#000" fill-opacity="0.48"/>
      <rect x="-155" y="48" width="310" height="54" rx="26" fill="url(#bunTop)"/>
      <rect x="-168" y="12" width="336" height="44" rx="20" fill="url(#patty)"/>
      <path d="M-165 14 L-90 42 L-30 14 L35 45 L105 14 L165 36 L165 8 L-165 8 Z" fill="#facc15"/>
      <path d="M-170 4 Q-120 -18 -70 4 T30 4 T130 4 T170 4" fill="none" stroke="#4ade80" stroke-width="18" stroke-linecap="round"/>
      <rect x="-145" y="-22" width="290" height="22" rx="10" fill="#ef4444"/>
      <path d="M-160 -20 C-160 -125 160 -125 160 -20 Z" fill="url(#bunTop)"/>
      <ellipse cx="-65" cy="-76" rx="34" ry="12" fill="#fef3c7" fill-opacity="0.5" transform="rotate(-18 -65 -76)"/>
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
              <stop offset="0%" stop-color="#f87171"/><stop offset="45%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
            <linearGradient id="cTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e5cfb5"/>
            </linearGradient>
            <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#b45309"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="442" rx="210" ry="42" fill="#000" fill-opacity="0.36"/>
          <rect x="44" y="182" width="424" height="248" rx="26" fill="url(#cBody)" stroke="#450a0a" stroke-width="7"/>
          <rect x="58" y="252" width="396" height="24" rx="8" fill="url(#brass)"/>
          <rect x="58" y="378" width="396" height="16" rx="6" fill="url(#brass)"/>
          <rect x="32" y="128" width="448" height="82" rx="22" fill="url(#cTop)" stroke="#78350f" stroke-width="7"/>
          <rect x="52" y="138" width="408" height="14" rx="7" fill="#ffffff" fill-opacity="0.7"/>
          <rect x="188" y="54" width="136" height="96" rx="16" fill="#334155" stroke="#0f172a" stroke-width="6"/>
          <rect x="204" y="68" width="104" height="58" rx="9" fill="#38bdf8"/>
          <path d="M214 78 L256 78 L214 114 Z" fill="#ffffff" fill-opacity="0.3"/>
          <rect x="218" y="156" width="76" height="24" rx="6" fill="#94a3b8"/>
          <rect x="338" y="146" width="108" height="50" rx="10" fill="#dc2626" stroke="#fbbf24" stroke-width="3.5"/>
          <circle cx="392" cy="171" r="14" fill="#fde047"/>
        """,
        "grill": """
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/>
            </linearGradient>
            <linearGradient id="hotplate" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="444" rx="206" ry="38" fill="#000" fill-opacity="0.38"/>
          <rect x="48" y="142" width="416" height="286" rx="24" fill="url(#steel)" stroke="#1e293b" stroke-width="7"/>
          <rect x="66" y="106" width="380" height="178" rx="18" fill="#475569" stroke="#0f172a" stroke-width="7"/>
          <rect x="86" y="124" width="340" height="142" rx="12" fill="url(#hotplate)"/>
          <!-- Sizzling patties + melted cheese + sheen -->
          <ellipse cx="174" cy="196" rx="58" ry="38" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M134 182 L176 206 L214 180 L198 162 L150 162 Z" fill="#facc15"/>
          <ellipse cx="164" cy="172" rx="18" ry="6" fill="#fef08a" fill-opacity="0.6"/>
          <ellipse cx="334" cy="196" rx="58" ry="38" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M294 182 L336 206 L374 180 L358 162 L310 162 Z" fill="#facc15"/>
          <ellipse cx="324" cy="172" rx="18" ry="6" fill="#fef08a" fill-opacity="0.6"/>
          <!-- Knobs -->
          <circle cx="132" cy="346" r="22" fill="#dc2626" stroke="#0f172a" stroke-width="5"/>
          <circle cx="214" cy="346" r="22" fill="#f59e0b" stroke="#0f172a" stroke-width="5"/>
          <circle cx="298" cy="346" r="22" fill="#f59e0b" stroke="#0f172a" stroke-width="5"/>
          <circle cx="380" cy="346" r="22" fill="#dc2626" stroke="#0f172a" stroke-width="5"/>
        """,
        "fryer": """
          <defs>
            <linearGradient id="fSteel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="444" rx="200" ry="38" fill="#000" fill-opacity="0.38"/>
          <rect x="60" y="130" width="392" height="302" rx="24" fill="url(#fSteel)" stroke="#1e293b" stroke-width="7"/>
          <rect x="88" y="148" width="152" height="128" rx="14" fill="#f59e0b" stroke="#78350f" stroke-width="6"/>
          <rect x="272" y="148" width="152" height="128" rx="14" fill="#f59e0b" stroke="#78350f" stroke-width="6"/>
          <rect x="110" y="122" width="22" height="78" rx="7" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>
          <rect x="138" y="112" width="22" height="88" rx="7" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="166" y="120" width="22" height="80" rx="7" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>
          <rect x="194" y="128" width="22" height="72" rx="7" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="294" y="122" width="22" height="78" rx="7" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>
          <rect x="322" y="114" width="22" height="86" rx="7" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="350" y="120" width="22" height="80" rx="7" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>
          <rect x="378" y="126" width="22" height="74" rx="7" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          <rect x="146" y="330" width="220" height="48" rx="12" fill="#1e293b"/>
          <circle cx="195" cy="354" r="11" fill="#4ade80"/>
          <circle cx="317" cy="354" r="11" fill="#fb7185"/>
        """,
        "drink_machine": """
          <defs>
            <linearGradient id="dmBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#94a3b8"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="444" rx="184" ry="36" fill="#000" fill-opacity="0.34"/>
          <rect x="86" y="90" width="340" height="342" rx="28" fill="url(#dmBody)" stroke="#1e293b" stroke-width="7"/>
          <rect x="108" y="110" width="296" height="110" rx="18" fill="#dc2626" stroke="#7f1d1d" stroke-width="6"/>
          <rect x="122" y="122" width="268" height="16" rx="8" fill="#fca5a5" fill-opacity="0.45"/>
          <rect x="146" y="234" width="42" height="48" rx="9" fill="#334155"/>
          <rect x="235" y="234" width="42" height="48" rx="9" fill="#334155"/>
          <rect x="324" y="234" width="42" height="48" rx="9" fill="#334155"/>
          <path d="M140 306 L194 306 L186 380 L148 380 Z" fill="#f43f5e" stroke="#881337" stroke-width="4"/>
          <path d="M229 306 L283 306 L275 380 L237 380 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="4"/>
          <path d="M318 306 L372 306 L364 380 L326 380 Z" fill="#fbbf24" stroke="#78350f" stroke-width="4"/>
          <rect x="108" y="384" width="296" height="26" rx="7" fill="#475569"/>
        """,
        "kiosk": """
          <ellipse cx="256" cy="446" rx="158" ry="32" fill="#000" fill-opacity="0.34"/>
          <rect x="138" y="338" width="236" height="96" rx="20" fill="#475569" stroke="#0f172a" stroke-width="7"/>
          <rect x="122" y="62" width="268" height="298" rx="28" fill="#1e293b" stroke="#0f172a" stroke-width="8"/>
          <rect x="144" y="86" width="224" height="226" rx="16" fill="#fff8f0"/>
          <circle cx="256" cy="176" r="58" fill="#fef3c7" stroke="#f59e0b" stroke-width="5"/>
          <path d="M218 174 C218 140 294 140 294 174 Z" fill="#d97706"/>
          <rect x="216" y="176" width="80" height="14" rx="6" fill="#7c2d12"/>
          <rect x="220" y="190" width="72" height="14" rx="6" fill="#f59e0b"/>
          <rect x="176" y="256" width="160" height="38" rx="19" fill="#dc2626"/>
        """,
        "booth": """
          <defs>
            <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f87171"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
            <linearGradient id="oak" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
          </defs>
          <ellipse cx="256" cy="442" rx="212" ry="42" fill="#000" fill-opacity="0.36"/>
          <rect x="42" y="136" width="114" height="280" rx="28" fill="url(#leather)" stroke="#7f1d1d" stroke-width="7"/>
          <rect x="356" y="136" width="114" height="280" rx="28" fill="url(#leather)" stroke="#7f1d1d" stroke-width="7"/>
          <rect x="58" y="156" width="82" height="46" rx="15" fill="#fca5a5" fill-opacity="0.35"/>
          <rect x="372" y="156" width="82" height="46" rx="15" fill="#fca5a5" fill-opacity="0.35"/>
          <rect x="132" y="164" width="248" height="234" rx="22" fill="url(#oak)" stroke="#78350f" stroke-width="7"/>
          <rect x="152" y="182" width="208" height="16" rx="8" fill="#fef3c7" fill-opacity="0.4"/>
          <rect x="212" y="220" width="30" height="60" rx="9" fill="#ef4444" stroke="#7f1d1d" stroke-width="4"/>
          <rect x="270" y="220" width="30" height="60" rx="9" fill="#facc15" stroke="#854d0e" stroke-width="4"/>
        """,
        "decor_plant": """
          <ellipse cx="256" cy="444" rx="146" ry="30" fill="#000" fill-opacity="0.3"/>
          <path d="M164 288 L348 288 L318 428 L194 428 Z" fill="#c2410c" stroke="#7c2d12" stroke-width="7"/>
          <rect x="150" y="268" width="212" height="34" rx="13" fill="#ea580c" stroke="#7c2d12" stroke-width="6"/>
          <ellipse cx="200" cy="182" rx="78" ry="54" fill="#16a34a" stroke="#14532d" stroke-width="6" transform="rotate(-28 200 182)"/>
          <ellipse cx="316" cy="188" rx="78" ry="54" fill="#22c55e" stroke="#14532d" stroke-width="6" transform="rotate(26 316 188)"/>
          <ellipse cx="256" cy="130" rx="70" ry="86" fill="#15803d" stroke="#14532d" stroke-width="6"/>
          <ellipse cx="238" cy="108" rx="22" ry="34" fill="#86efac" fill-opacity="0.35"/>
        """,
        "decor_neon": """
          <ellipse cx="256" cy="444" rx="172" ry="34" fill="#000" fill-opacity="0.36"/>
          <rect x="234" y="270" width="44" height="156" rx="10" fill="#334155" stroke="#0f172a" stroke-width="6"/>
          <rect x="166" y="402" width="180" height="30" rx="12" fill="#475569" stroke="#0f172a" stroke-width="6"/>
          <rect x="76" y="72" width="360" height="218" rx="36" fill="#1e1b4b" stroke="#f43f5e" stroke-width="10"/>
          <rect x="98" y="94" width="316" height="174" rx="24" fill="none" stroke="#fbbf24" stroke-width="6"/>
          <path d="M190 176 C190 128 322 128 322 176 Z" fill="none" stroke="#fbbf24" stroke-width="11" stroke-linecap="round"/>
          <line x1="180" y1="196" x2="332" y2="196" stroke="#fb7185" stroke-width="13" stroke-linecap="round"/>
          <path d="M192 216 L320 216" stroke="#38bdf8" stroke-width="11" stroke-linecap="round"/>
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
          <ellipse cx="96" cy="64" rx="22" ry="8" fill="#fef3c7" fill-opacity="0.6" transform="rotate(-18 96 64)"/>
        """,
        "bacon_burger": """
          <ellipse cx="128" cy="216" rx="90" ry="20" fill="#000" fill-opacity="0.3"/>
          <rect x="52" y="170" width="152" height="32" rx="14" fill="#d97706" stroke="#78350f" stroke-width="5"/>
          <rect x="44" y="142" width="168" height="28" rx="12" fill="#451a03" stroke="#2d1004" stroke-width="5"/>
          <rect x="44" y="114" width="168" height="28" rx="12" fill="#5c240c" stroke="#2d1004" stroke-width="5"/>
          <path d="M46 116 L90 144 L132 116 L176 146 L210 116 L210 108 L46 108 Z" fill="#fbbf24"/>
          <path d="M44 96 L214 106" stroke="#dc2626" stroke-width="14" stroke-linecap="round"/>
          <path d="M48 94 C48 28 208 28 208 94 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="5"/>
          <ellipse cx="98" cy="58" rx="22" ry="8" fill="#fef3c7" fill-opacity="0.55" transform="rotate(-18 98 58)"/>
        """,
        "crispy_chicken": """
          <ellipse cx="128" cy="212" rx="88" ry="20" fill="#000" fill-opacity="0.28"/>
          <rect x="54" y="162" width="148" height="34" rx="15" fill="#d97706" stroke="#78350f" stroke-width="5"/>
          <rect x="40" y="122" width="176" height="42" rx="20" fill="#f59e0b" stroke="#92400e" stroke-width="5"/>
          <path d="M48 114 Q86 98 128 114 T208 114" fill="none" stroke="#22c55e" stroke-width="14" stroke-linecap="round"/>
          <path d="M50 100 C50 36 206 36 206 100 Z" fill="#fbbf24" stroke="#78350f" stroke-width="5"/>
          <ellipse cx="98" cy="64" rx="20" ry="7" fill="#fef3c7" fill-opacity="0.55" transform="rotate(-18 98 64)"/>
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
          <circle cx="128" cy="148" r="26" fill="#fff8f0" fill-opacity="0.92"/>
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
    def person(skin: str, shirt: str, pants: str, hat: str | None, accent: str, hair: str, accessory: str = "") -> str:
        hat_svg = ""
        if hat == "chef":
            hat_svg = '<path d="M174 128 C158 56 354 56 338 128 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="7"/><rect x="188" y="116" width="136" height="34" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>'
        elif hat == "visor":
            hat_svg = f'<path d="M188 134 C188 86 324 86 324 134 Z" fill="{accent}" stroke="#0f172a" stroke-width="6"/><rect x="180" y="130" width="152" height="20" rx="10" fill="#fff8f0" stroke="#0f172a" stroke-width="5"/>'
        elif hat == "beret":
            hat_svg = '<ellipse cx="256" cy="108" rx="80" ry="32" fill="#7c2d12" stroke="#451a03" stroke-width="6"/>'

        return f"""
          <ellipse cx="256" cy="460" rx="104" ry="26" fill="#000" fill-opacity="0.32"/>
          <rect x="202" y="348" width="40" height="98" rx="18" fill="{pants}" stroke="#0f172a" stroke-width="6"/>
          <rect x="270" y="348" width="40" height="98" rx="18" fill="{pants}" stroke="#0f172a" stroke-width="6"/>
          <rect x="170" y="216" width="172" height="152" rx="46" fill="{shirt}" stroke="#0f172a" stroke-width="7"/>
          <rect x="204" y="242" width="104" height="116" rx="20" fill="{accent}" fill-opacity="0.94"/>
          <circle cx="256" cy="166" r="68" fill="{skin}" stroke="#0f172a" stroke-width="7"/>
          <!-- Hair & Rosy cheeks -->
          <path d="M190 156 C194 98 318 98 322 156 C302 130 210 130 190 156 Z" fill="{hair}"/>
          <ellipse cx="218" cy="182" rx="11" ry="6" fill="#fb7185" fill-opacity="0.4"/>
          <ellipse cx="294" cy="182" rx="11" ry="6" fill="#fb7185" fill-opacity="0.4"/>
          <circle cx="234" cy="166" r="7.5" fill="#0f172a"/>
          <circle cx="278" cy="166" r="7.5" fill="#0f172a"/>
          <circle cx="236" cy="163" r="2.5" fill="#ffffff"/>
          <circle cx="280" cy="163" r="2.5" fill="#ffffff"/>
          <path d="M236 190 Q256 206 276 190" fill="none" stroke="#7c2d12" stroke-width="6" stroke-linecap="round"/>
          {hat_svg}
          {accessory}
        """

    return {
        "staff_chef": person("#fed7aa", "#ffffff", "#1e293b", "chef", "#dc2626", "#292524"),
        "staff_cashier": person("#fde68a", "#dc2626", "#1e293b", "visor", "#fbbf24", "#451a03"),
        "staff_server": person("#fed7aa", "#1e293b", "#0f172a", None, "#f59e0b", "#7c2d12", '<ellipse cx="368" cy="276" rx="48" ry="13" fill="#cbd5e1" stroke="#334155" stroke-width="5"/>'),
        "cust_office": person("#fde68a", "#2563eb", "#1e293b", None, "#1e40af", "#1e293b", '<rect x="336" y="302" width="52" height="42" rx="8" fill="#78350f" stroke="#451a03" stroke-width="5"/>'),
        "cust_student": person("#fed7aa", "#16a34a", "#334155", None, "#fde047", "#451a03"),
        "cust_vip": person("#fde68a", "#7e22ce", "#1e293b", "beret", "#fbbf24", "#9ca3af"),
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
    jobs.append((diner_floor_svg(), 2880, 2400, ASSETS / "bg" / "diner_floor.webp", False))
    jobs.append((hero_cover_svg(), 1920, 1080, ASSETS / "bg" / "hero_cover.webp", False))

    for name, svg in equipment_svgs().items():
        jobs.append((svg, 512, 512, ASSETS / "equipment" / f"{name}.webp", True))

    for name, svg in food_svgs().items():
        jobs.append((svg, 256, 256, ASSETS / "food" / f"{name}.webp", True))

    for name, svg in character_svgs().items():
        jobs.append((svg, 512, 512, ASSETS / "characters" / f"{name}.webp", True))

    jobs.append((pwa_icon_svg(), 512, 512, ICONS / "icon-512.png", True))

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

    img512 = Image.open(ICONS / "icon-512.png")
    img512.resize((192, 192), Image.Resampling.LANCZOS).save(ICONS / "icon-192.png", format="PNG", optimize=True)
    print(f"Upgraded {len(jobs)} high-DPI assets successfully.")


if __name__ == "__main__":
    main()
