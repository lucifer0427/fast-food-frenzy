from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "public" / "assets"
ICONS = ROOT / "public" / "icons"

for sub in ["bg", "equipment", "food", "characters"]:
    (ASSETS / sub).mkdir(parents=True, exist_ok=True)
ICONS.mkdir(parents=True, exist_ok=True)

CLAY_DEFS = """
<defs>
  <!-- 3D Claymorphism surface lighting + soft drop shadow -->
  <filter id="clay3d" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur"/>
    <feSpecularLighting in="blur" surfaceScale="7" specularConstant="0.55" specularExponent="18" lighting-color="#fffbeb" result="spec">
      <fePointLight x="-120" y="-180" z="260"/>
    </feSpecularLighting>
    <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip"/>
    <feComposite in="SourceGraphic" in2="specClip" operator="arithmetic" k1="0" k2="1" k3="0.65" k4="0" result="lit"/>
    <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#7c2d12" flood-opacity="0.22"/>
  </filter>
  <filter id="claySoft" x="-15%" y="-15%" width="130%" height="130%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur"/>
    <feSpecularLighting in="blur" surfaceScale="5" specularConstant="0.45" specularExponent="14" lighting-color="#ffffff" result="spec">
      <fePointLight x="-80" y="-120" z="200"/>
    </feSpecularLighting>
    <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip"/>
    <feComposite in="SourceGraphic" in2="specClip" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0"/>
  </filter>
</defs>
"""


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
{CLAY_DEFS}
{body}
</svg>
</body>
</html>"""


def diner_floor_svg() -> str:
    tiles = []
    # Kitchen pastel sky-mint clay tiles (cols 0..9, rows 0..24)
    for r in range(25):
        for c in range(10):
            x, y = c * 96, r * 96
            shade = "#e0f2fe" if (r + c) % 2 == 0 else "#bae6fd"
            tiles.append(
                f'<rect x="{x}" y="{y}" width="96" height="96" fill="#93c5fd"/>'
                f'<rect x="{x+3}" y="{y+3}" width="90" height="90" rx="14" fill="{shade}"/>'
                f'<rect x="{x+7}" y="{y+6}" width="82" height="16" rx="8" fill="#ffffff" fill-opacity="0.45"/>'
            )
    # Dining warm cream & butter-yellow clay tiles (cols 10..29, rows 0..24)
    for r in range(25):
        for c in range(10, 30):
            x, y = c * 96, r * 96
            if r == 0:
                shade = "#fed7aa"
                border = "#fdba74"
            elif (r + c) % 2 == 0:
                shade = "#fffbeb"
                border = "#fde68a"
            else:
                shade = "#fef3c7"
                border = "#fde68a"
            tiles.append(
                f'<rect x="{x}" y="{y}" width="96" height="96" fill="{border}"/>'
                f'<rect x="{x+3}" y="{y+3}" width="90" height="90" rx="14" fill="{shade}"/>'
                f'<rect x="{x+7}" y="{y+6}" width="82" height="14" rx="7" fill="#ffffff" fill-opacity="0.5"/>'
            )

    tiles_str = "\n".join(tiles)
    return f"""
    <defs>
      <linearGradient id="clayWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fb923c"/>
        <stop offset="100%" stop-color="#ea580c"/>
      </linearGradient>
      <linearGradient id="woodClay" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="50%" stop-color="#fde047"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
      <linearGradient id="clayMat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f43f5e"/>
        <stop offset="100%" stop-color="#e11d48"/>
      </linearGradient>
    </defs>
    {tiles_str}

    <!-- Top rounded clay wall -->
    <rect x="0" y="0" width="2880" height="78" fill="url(#clayWall)"/>
    <rect x="0" y="70" width="2880" height="14" rx="7" fill="url(#woodClay)"/>

    <!-- Kitchen / Dining rounded clay divider (col 10 = 960px) -->
    <rect x="950" y="0" width="20" height="2400" rx="10" fill="url(#woodClay)"/>
    <rect x="955" y="0" width="6" height="2400" fill="#ffffff" fill-opacity="0.45"/>

    <!-- Cute 3D Clay Menu Boards on Dining Wall -->
    <g transform="translate(1150, 12)" filter="url(#claySoft)">
      <rect width="190" height="52" rx="18" fill="#fff7ed"/>
      <circle cx="32" cy="26" r="15" fill="#f97316"/>
      <text x="58" y="24" fill="#9a3412" font-family="sans-serif" font-weight="900" font-size="13">香噴噴漢堡</text>
      <text x="58" y="40" fill="#f97316" font-family="sans-serif" font-weight="800" font-size="10">HOT &amp; YUMMY</text>
    </g>
    <g transform="translate(1430, 12)" filter="url(#claySoft)">
      <rect width="190" height="52" rx="18" fill="#fff7ed"/>
      <rect x="20" y="14" width="20" height="24" rx="7" fill="#ef4444"/>
      <text x="54" y="24" fill="#9a3412" font-family="sans-serif" font-weight="900" font-size="13">金黃脆薯條</text>
      <text x="54" y="40" fill="#16a34a" font-family="sans-serif" font-weight="800" font-size="10">CRISPY FRIES</text>
    </g>
    <g transform="translate(1710, 12)" filter="url(#claySoft)">
      <rect width="190" height="52" rx="18" fill="#fff7ed"/>
      <circle cx="32" cy="26" r="15" fill="#ec4899"/>
      <text x="56" y="24" fill="#9a3412" font-family="sans-serif" font-weight="900" font-size="13">冰涼甜奶昔</text>
      <text x="56" y="40" fill="#0284c7" font-family="sans-serif" font-weight="800" font-size="10">SWEET SHAKES</text>
    </g>
    <g transform="translate(1990, 12)" filter="url(#claySoft)">
      <rect width="190" height="52" rx="18" fill="#fff7ed"/>
      <circle cx="32" cy="26" r="15" fill="#eab308"/>
      <text x="56" y="24" fill="#9a3412" font-family="sans-serif" font-weight="900" font-size="13">小老闆套餐</text>
      <text x="56" y="40" fill="#db2777" font-family="sans-serif" font-weight="800" font-size="10">SPECIAL BOX</text>
    </g>
    <g transform="translate(2270, 12)" filter="url(#claySoft)">
      <rect width="190" height="52" rx="18" fill="#fff7ed"/>
      <circle cx="32" cy="26" r="15" fill="#22c55e"/>
      <text x="56" y="24" fill="#9a3412" font-family="sans-serif" font-weight="900" font-size="13">快樂兒童餐</text>
      <text x="56" y="40" fill="#2563eb" font-family="sans-serif" font-weight="800" font-size="10">HAPPY MEAL</text>
    </g>

    <!-- Bottom sunny storefront & welcome clay mat (cols 19..20, row 24) -->
    <rect x="0" y="2374" width="1820" height="26" rx="10" fill="#fb923c"/>
    <rect x="2020" y="2374" width="860" height="26" rx="10" fill="#fb923c"/>
    <rect x="1822" y="2308" width="198" height="92" rx="26" fill="#fde047"/>
    <rect x="1836" y="2320" width="170" height="68" rx="20" fill="url(#clayMat)"/>
    <text x="1921" y="2363" text-anchor="middle" fill="#fff7ed" font-family="sans-serif" font-weight="900" font-size="22" letter-spacing="2">歡迎光臨</text>
    """


def hero_cover_svg() -> str:
    return """
    <defs>
      <linearGradient id="sunnySky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="60%" stop-color="#bae6fd"/>
        <stop offset="100%" stop-color="#fef9c3"/>
      </linearGradient>
      <linearGradient id="grassHill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#86efac"/>
        <stop offset="100%" stop-color="#22c55e"/>
      </linearGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#sunnySky)"/>
    <!-- Fluffy 3D Clay Clouds -->
    <g filter="url(#clay3d)" fill="#ffffff">
      <ellipse cx="300" cy="210" rx="130" ry="62"/>
      <circle cx="240" cy="185" r="68"/>
      <circle cx="340" cy="180" r="76"/>
      <ellipse cx="1580" cy="190" rx="140" ry="66"/>
      <circle cx="1510" cy="165" r="72"/>
      <circle cx="1630" cy="170" r="68"/>
    </g>
    <!-- Sunny Hills -->
    <ellipse cx="960" cy="1080" rx="1400" ry="420" fill="url(#grassHill)"/>
    <!-- 3D Clay Diner Cottage -->
    <g filter="url(#clay3d)">
      <rect x="340" y="340" width="1240" height="470" rx="54" fill="#fff7ed"/>
      <path d="M290 360 C290 250 1630 250 1630 360 Z" fill="#f97316"/>
      <rect x="440" y="420" width="320" height="240" rx="34" fill="#bae6fd"/>
      <rect x="1160" y="420" width="320" height="240" rx="34" fill="#bae6fd"/>
    </g>
    <!-- Foreground 3D Clay Table & Giant Toy Burger -->
    <rect x="0" y="790" width="1920" height="290" fill="#fed7aa"/>
    <g transform="translate(960, 690) scale(1.6)" filter="url(#clay3d)">
      <rect x="-150" y="48" width="300" height="58" rx="29" fill="#fbbf24"/>
      <rect x="-162" y="10" width="324" height="46" rx="23" fill="#9a3412"/>
      <path d="M-160 12 Q-80 46 0 14 T160 12 L160 0 L-160 0 Z" fill="#fde047"/>
      <path d="M-164 -2 Q-115 -22 -65 -2 T35 -2 T164 -2" fill="none" stroke="#4ade80" stroke-width="22" stroke-linecap="round"/>
      <rect x="-138" y="-28" width="276" height="24" rx="12" fill="#fb7185"/>
      <path d="M-156 -22 C-156 -130 156 -130 156 -22 Z" fill="#f59e0b"/>
    </g>
    """


def equipment_svgs() -> dict[str, str]:
    return {
        "counter": """
          <g filter="url(#clay3d)">
            <rect x="46" y="182" width="420" height="246" rx="44" fill="#fb7185"/>
            <rect x="64" y="256" width="384" height="28" rx="14" fill="#fde047"/>
            <rect x="34" y="130" width="444" height="82" rx="36" fill="#fff7ed"/>
            <rect x="186" y="54" width="140" height="96" rx="26" fill="#60a5fa"/>
            <rect x="206" y="72" width="100" height="56" rx="14" fill="#e0f2fe"/>
            <rect x="340" y="148" width="104" height="46" rx="16" fill="#f97316"/>
          </g>
        """,
        "grill": """
          <g filter="url(#clay3d)">
            <rect x="52" y="142" width="408" height="286" rx="44" fill="#cbd5e1"/>
            <rect x="70" y="108" width="372" height="176" rx="34" fill="#64748b"/>
            <rect x="92" y="128" width="328" height="136" rx="24" fill="#334155"/>
            <ellipse cx="176" cy="196" rx="56" ry="38" fill="#9a3412"/>
            <ellipse cx="176" cy="184" rx="38" ry="20" fill="#fde047"/>
            <ellipse cx="336" cy="196" rx="56" ry="38" fill="#9a3412"/>
            <ellipse cx="336" cy="184" rx="38" ry="20" fill="#fde047"/>
            <circle cx="136" cy="346" r="24" fill="#fb7185"/>
            <circle cx="216" cy="346" r="24" fill="#fde047"/>
            <circle cx="296" cy="346" r="24" fill="#fde047"/>
            <circle cx="376" cy="346" r="24" fill="#fb7185"/>
          </g>
        """,
        "fryer": """
          <g filter="url(#clay3d)">
            <rect x="62" y="132" width="388" height="298" rx="44" fill="#e2e8f0"/>
            <rect x="92" y="150" width="148" height="126" rx="26" fill="#fb923c"/>
            <rect x="272" y="150" width="148" height="126" rx="26" fill="#fb923c"/>
            <rect x="114" y="114" width="24" height="84" rx="12" fill="#fde047"/>
            <rect x="146" y="104" width="24" height="94" rx="12" fill="#facc15"/>
            <rect x="178" y="116" width="24" height="82" rx="12" fill="#fde047"/>
            <rect x="296" y="114" width="24" height="84" rx="12" fill="#fde047"/>
            <rect x="328" y="106" width="24" height="92" rx="12" fill="#facc15"/>
            <rect x="360" y="116" width="24" height="82" rx="12" fill="#fde047"/>
            <rect x="150" y="332" width="212" height="48" rx="22" fill="#60a5fa"/>
            <circle cx="196" cy="356" r="12" fill="#4ade80"/>
            <circle cx="316" cy="356" r="12" fill="#fde047"/>
          </g>
        """,
        "drink_machine": """
          <g filter="url(#clay3d)">
            <rect x="88" y="92" width="336" height="338" rx="46" fill="#f1f5f9"/>
            <rect x="112" y="114" width="288" height="108" rx="30" fill="#fb7185"/>
            <rect x="144" y="236" width="44" height="48" rx="16" fill="#64748b"/>
            <rect x="234" y="236" width="44" height="48" rx="16" fill="#64748b"/>
            <rect x="324" y="236" width="44" height="48" rx="16" fill="#64748b"/>
            <rect x="138" y="302" width="56" height="76" rx="18" fill="#f43f5e"/>
            <rect x="228" y="302" width="56" height="76" rx="18" fill="#38bdf8"/>
            <rect x="318" y="302" width="56" height="76" rx="18" fill="#fde047"/>
          </g>
        """,
        "kiosk": """
          <g filter="url(#clay3d)">
            <rect x="142" y="338" width="228" height="94" rx="32" fill="#94a3b8"/>
            <rect x="122" y="64" width="268" height="296" rx="44" fill="#60a5fa"/>
            <rect x="146" y="88" width="220" height="222" rx="28" fill="#fff7ed"/>
            <circle cx="256" cy="176" r="56" fill="#fef3c7"/>
            <path d="M216 174 C216 138 296 138 296 174 Z" fill="#f59e0b"/>
            <rect x="216" y="176" width="80" height="16" rx="8" fill="#9a3412"/>
            <rect x="176" y="256" width="160" height="40" rx="20" fill="#f97316"/>
          </g>
        """,
        "booth": """
          <g filter="url(#clay3d)">
            <rect x="44" y="138" width="114" height="278" rx="40" fill="#fb7185"/>
            <rect x="354" y="138" width="114" height="278" rx="40" fill="#fb7185"/>
            <rect x="134" y="166" width="244" height="232" rx="36" fill="#fbbf24"/>
            <rect x="210" y="220" width="34" height="62" rx="16" fill="#ef4444"/>
            <rect x="268" y="220" width="34" height="62" rx="16" fill="#fde047"/>
          </g>
        """,
        "decor_plant": """
          <g filter="url(#clay3d)">
            <rect x="164" y="280" width="184" height="148" rx="34" fill="#fb923c"/>
            <rect x="148" y="264" width="216" height="40" rx="20" fill="#f97316"/>
            <ellipse cx="198" cy="184" rx="74" ry="52" fill="#4ade80" transform="rotate(-24 198 184)"/>
            <ellipse cx="314" cy="190" rx="74" ry="52" fill="#22c55e" transform="rotate(24 314 190)"/>
            <ellipse cx="256" cy="132" rx="68" ry="82" fill="#16a34a"/>
          </g>
        """,
        "decor_neon": """
          <g filter="url(#clay3d)">
            <rect x="232" y="268" width="48" height="160" rx="20" fill="#94a3b8"/>
            <rect x="164" y="398" width="184" height="34" rx="17" fill="#64748b"/>
            <rect x="76" y="72" width="360" height="218" rx="52" fill="#818cf8"/>
            <rect x="102" y="98" width="308" height="166" rx="36" fill="#fff7ed"/>
            <path d="M188 176 C188 128 324 128 324 176 Z" fill="#f59e0b"/>
            <rect x="182" y="180" width="148" height="22" rx="11" fill="#9a3412"/>
            <rect x="188" y="206" width="136" height="20" rx="10" fill="#fbbf24"/>
          </g>
        """,
    }


def food_svgs() -> dict[str, str]:
    return {
        "classic_burger": """
          <g filter="url(#clay3d)">
            <rect x="52" y="158" width="152" height="38" rx="19" fill="#fbbf24"/>
            <rect x="44" y="128" width="168" height="34" rx="17" fill="#9a3412"/>
            <path d="M48 130 Q88 156 128 130 T208 130 L208 120 L48 120 Z" fill="#fde047"/>
            <path d="M44 114 Q76 98 108 114 T172 114 T212 114" fill="none" stroke="#4ade80" stroke-width="18" stroke-linecap="round"/>
            <rect x="54" y="92" width="148" height="18" rx="9" fill="#fb7185"/>
            <path d="M48 96 C48 30 208 30 208 96 Z" fill="#f59e0b"/>
          </g>
        """,
        "bacon_burger": """
          <g filter="url(#clay3d)">
            <rect x="52" y="168" width="152" height="34" rx="17" fill="#fbbf24"/>
            <rect x="44" y="138" width="168" height="30" rx="15" fill="#7c2d12"/>
            <rect x="44" y="110" width="168" height="30" rx="15" fill="#9a3412"/>
            <path d="M46 114 Q90 144 132 114 T210 114 L210 104 L46 104 Z" fill="#fde047"/>
            <path d="M44 92 L214 102" stroke="#f43f5e" stroke-width="18" stroke-linecap="round"/>
            <path d="M48 90 C48 24 208 24 208 90 Z" fill="#fb923c"/>
          </g>
        """,
        "crispy_chicken": """
          <g filter="url(#clay3d)">
            <rect x="54" y="160" width="148" height="36" rx="18" fill="#fbbf24"/>
            <rect x="40" y="120" width="176" height="44" rx="22" fill="#f59e0b"/>
            <path d="M48 112 Q86 96 128 112 T208 112" fill="none" stroke="#4ade80" stroke-width="18" stroke-linecap="round"/>
            <path d="M50 98 C50 32 206 32 206 98 Z" fill="#fde047"/>
          </g>
        """,
        "truffle_fries": """
          <g filter="url(#clay3d)">
            <rect x="74" y="48" width="22" height="98" rx="11" fill="#fef08a" transform="rotate(-10 85 97)"/>
            <rect x="102" y="34" width="22" height="112" rx="11" fill="#fde047"/>
            <rect x="130" y="32" width="22" height="114" rx="11" fill="#fef08a"/>
            <rect x="158" y="48" width="22" height="98" rx="11" fill="#fde047" transform="rotate(10 169 97)"/>
            <rect x="66" y="114" width="124" height="94" rx="26" fill="#fb7185"/>
            <circle cx="128" cy="162" r="22" fill="#fde047"/>
          </g>
        """,
        "cola": """
          <g filter="url(#clay3d)">
            <rect x="138" y="32" width="16" height="58" rx="8" fill="#f43f5e" transform="rotate(15 146 61)"/>
            <rect x="78" y="80" width="100" height="134" rx="28" fill="#fb7185"/>
            <ellipse cx="128" cy="82" rx="54" ry="16" fill="#fff7ed"/>
            <circle cx="128" cy="148" r="24" fill="#fff7ed"/>
          </g>
        """,
        "milkshake": """
          <g filter="url(#clay3d)">
            <rect x="82" y="96" width="92" height="118" rx="30" fill="#f9a8d4"/>
            <path d="M74 96 C74 44 182 44 182 96 Z" fill="#fff7ed"/>
            <circle cx="128" cy="44" r="16" fill="#f43f5e"/>
            <rect x="148" y="28" width="14" height="66" rx="7" fill="#fde047" transform="rotate(14 155 61)"/>
          </g>
        """,
    }


def character_svgs() -> dict[str, str]:
    def person(skin: str, shirt: str, pants: str, hat: str | None, accent: str, hair: str, accessory: str = "") -> str:
        hat_svg = ""
        if hat == "chef":
            hat_svg = '<path d="M168 130 C152 52 360 52 344 130 Z" fill="#ffffff"/><rect x="184" y="116" width="144" height="36" rx="18" fill="#f8fafc"/>'
        elif hat == "visor":
            hat_svg = f'<path d="M184 136 C184 84 328 84 328 136 Z" fill="{accent}"/><rect x="176" y="128" width="160" height="24" rx="12" fill="#fff7ed"/>'
        elif hat == "beret":
            hat_svg = '<ellipse cx="256" cy="108" rx="84" ry="34" fill="#a855f7"/>'

        return f"""
          <g filter="url(#clay3d)">
            <rect x="200" y="346" width="46" height="100" rx="23" fill="{pants}"/>
            <rect x="266" y="346" width="46" height="100" rx="23" fill="{pants}"/>
            <rect x="166" y="216" width="180" height="152" rx="64" fill="{shirt}"/>
            <rect x="204" y="242" width="104" height="114" rx="30" fill="{accent}"/>
            <circle cx="256" cy="166" r="74" fill="{skin}"/>
            <path d="M184 158 C188 94 324 94 328 158 C306 132 206 132 184 158 Z" fill="{hair}"/>
            <ellipse cx="214" cy="184" rx="14" ry="8" fill="#fb7185" fill-opacity="0.55"/>
            <ellipse cx="298" cy="184" rx="14" ry="8" fill="#fb7185" fill-opacity="0.55"/>
            <circle cx="232" cy="166" r="9" fill="#1e293b"/>
            <circle cx="280" cy="166" r="9" fill="#1e293b"/>
            <circle cx="235" cy="162" r="3.5" fill="#ffffff"/>
            <circle cx="283" cy="162" r="3.5" fill="#ffffff"/>
            <path d="M236 192 Q256 210 276 192" fill="none" stroke="#9a3412" stroke-width="7" stroke-linecap="round"/>
            {hat_svg}
            {accessory}
          </g>
        """

    return {
        "staff_chef": person("#fed7aa", "#ffffff", "#60a5fa", "chef", "#fb7185", "#78350f"),
        "staff_cashier": person("#fde68a", "#fb7185", "#60a5fa", "visor", "#fde047", "#92400e"),
        "staff_server": person("#fed7aa", "#38bdf8", "#3b82f6", None, "#fde047", "#b45309", '<ellipse cx="372" cy="276" rx="50" ry="16" fill="#e2e8f0"/>'),
        "cust_office": person("#fde68a", "#60a5fa", "#475569", None, "#2563eb", "#451a03", '<rect x="336" y="300" width="54" height="44" rx="14" fill="#d97706"/>'),
        "cust_student": person("#fed7aa", "#4ade80", "#38bdf8", None, "#fde047", "#78350f"),
        "cust_vip": person("#fde68a", "#c084fc", "#475569", "beret", "#fde047", "#e2e8f0"),
    }


def pwa_icon_svg() -> str:
    return """
    <defs>
      <radialGradient id="bg" cx="50%" cy="35%" r="70%">
        <stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#ea580c"/>
      </radialGradient>
    </defs>
    <rect width="512" height="512" rx="124" fill="url(#bg)"/>
    <g transform="translate(128, 128) scale(1.0)" filter="url(#clay3d)">
      <rect x="44" y="164" width="168" height="40" rx="20" fill="#fbbf24"/>
      <rect x="36" y="128" width="184" height="38" rx="19" fill="#9a3412"/>
      <path d="M42 132 Q88 160 128 132 T212 132 L212 120 L42 120 Z" fill="#fde047"/>
      <path d="M38 112 Q76 94 112 112 T182 112 T218 112" fill="none" stroke="#4ade80" stroke-width="20" stroke-linecap="round"/>
      <path d="M40 96 C40 22 216 22 216 96 Z" fill="#f59e0b"/>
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
    print(f"Generated {len(jobs)} 3D Clay assets successfully.")


if __name__ == "__main__":
    main()
