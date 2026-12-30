#!/usr/bin/env python3
"""Genera ilustraciones SVG de los productos del catálogo."""

from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

PRODUCTS = [
    ("granizado-bon-bon-bum", "Granizado Bon Bon Bum", "#5B2C6F", "#F4D03F", "#F5B7B1", "vaso"),
    ("granizado-mango-biche", "Granizado Mango Biche", "#1E8449", "#F4D03F", "#F9E79F", "vaso"),
    ("granizado-maracumango", "Granizado Maracumango", "#D68910", "#F5B041", "#FAD7A0", "vaso"),
    ("granizado-chicle-vodka", "Granizado Chicle Vodka", "#6C3483", "#D7BDE2", "#F5EEF8", "copa"),
    ("granizado-magic-garden", "Granizado Magic Garden", "#117A65", "#F4D03F", "#A3E4D7", "copa"),
    ("granizado-mojito", "Granizado Mojito", "#196F3D", "#82E0AA", "#D5F5E3", "copa"),
    ("granizado-baileys", "Granizado Cremoso Baileys", "#6E2C00", "#D5A36A", "#F5CBA7", "copa"),
    ("granizado-pina-colada", "Granizado Piña Colada", "#B7950B", "#F9E79F", "#FCF3CF", "copa"),
    ("malteada-fresa", "Malteada de Fresa", "#C0392B", "#F5B7B1", "#FADBD8", "malteada"),
    ("malteada-chocolate", "Malteada de Chocolate", "#6E2C00", "#A04000", "#EDBB99", "malteada"),
    ("malteada-cafe", "Malteada de Café", "#4A235A", "#A5694F", "#E6B0AA", "malteada"),
    ("malteada-oreo", "Malteada Oreo", "#1C2833", "#85929E", "#D5D8DC", "malteada"),
    ("coctel-mojito", "Cóctel Mojito", "#145A32", "#58D68D", "#D5F5E3", "copa"),
    ("coctel-pina-colada", "Cóctel Piña Colada", "#9A7D0A", "#F7DC6F", "#FCF3CF", "copa"),
    ("coctel-margarita", "Cóctel Margarita", "#1A5276", "#F4D03F", "#D4EFDF", "copa"),
    ("coctel-daiquiri-fresa", "Daiquiri de Fresa", "#922B21", "#F1948A", "#FADBD8", "copa"),
    ("soda-maracuya", "Soda Italiana Maracuyá", "#B9770E", "#F8C471", "#FDEBD0", "soda"),
    ("soda-frutos-rojos", "Soda Frutos Rojos", "#7B241C", "#E74C3C", "#FADBD8", "soda"),
    ("michelada-clasica", "Michelada Clásica", "#7D6608", "#F4D03F", "#FCF3CF", "michelada"),
    ("michelada-chamoy", "Michelada Chamoy", "#922B21", "#E74C3C", "#FADBD8", "michelada"),
]


def glass_path(kind: str) -> str:
    if kind == "malteada":
        return "M210 150 L230 430 Q250 470 300 470 Q350 470 370 430 L390 150 Z"
    if kind == "soda":
        return "M230 140 L245 440 Q250 470 300 470 Q350 470 355 440 L370 140 Z"
    if kind == "michelada":
        return "M220 160 L235 445 Q245 475 300 475 Q355 475 365 445 L380 160 Z"
    if kind == "copa":
        return "M215 145 L250 300 Q255 330 300 330 Q345 330 350 300 L385 145 Z"
    return "M220 155 L240 430 Q250 468 300 468 Q350 468 360 430 L380 155 Z"


def stem(kind: str) -> str:
    if kind != "copa":
        return ""
    return """
      <rect x="292" y="328" width="16" height="95" rx="6" fill="#d5d8dc"/>
      <ellipse cx="300" cy="430" rx="58" ry="12" fill="#bfc9ca"/>
    """


def svg(name: str, title: str, dark: str, mid: str, light: str, kind: str, variant: int) -> str:
    ice = ""
    if variant == 1:
        ice = f"""
        <circle cx="270" cy="230" r="16" fill="{light}" opacity="0.55"/>
        <circle cx="325" cy="255" r="12" fill="#ffffff" opacity="0.35"/>
        <circle cx="295" cy="280" r="10" fill="{light}" opacity="0.45"/>
        """
        garnish = f'<circle cx="355" cy="150" r="18" fill="{mid}"/><circle cx="355" cy="150" r="8" fill="{dark}"/>'
        straw = f'<rect x="318" y="70" width="10" height="160" rx="5" transform="rotate(18 323 150)" fill="{dark}"/>'
    else:
        ice = f"""
        <rect x="255" y="215" width="28" height="28" rx="6" fill="#ffffff" opacity="0.28" transform="rotate(18 269 229)"/>
        <rect x="310" y="250" width="22" height="22" rx="5" fill="{light}" opacity="0.5" transform="rotate(-12 321 261)"/>
        """
        garnish = f'<ellipse cx="250" cy="148" rx="22" ry="10" fill="{mid}"/>'
        straw = f'<rect x="268" y="62" width="10" height="170" rx="5" transform="rotate(-14 273 147)" fill="{mid}"/>'

    foam = ""
    if kind == "malteada":
        foam = f'<ellipse cx="300" cy="168" rx="78" ry="22" fill="#fffaf3"/><circle cx="268" cy="150" r="16" fill="#fffaf3"/><circle cx="330" cy="148" r="18" fill="#fffaf3"/>'
    elif kind == "michelada":
        foam = f'<ellipse cx="300" cy="175" rx="78" ry="16" fill="#f8f9f9" opacity="0.9"/>'

    liquid_top = 175 if kind != "copa" else 165
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="{title}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{light}"/>
      <stop offset="100%" stop-color="{mid}"/>
    </linearGradient>
    <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{mid}"/>
      <stop offset="100%" stop-color="{dark}"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#1b1b1b" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <circle cx="90" cy="80" r="70" fill="#ffffff" opacity="0.18"/>
  <circle cx="530" cy="520" r="90" fill="#ffffff" opacity="0.12"/>
  <g filter="url(#shadow)">
    {stem(kind)}
    <path d="{glass_path(kind)}" fill="url(#liq)" stroke="#ffffff" stroke-width="8" opacity="0.95"/>
    <path d="{glass_path(kind)}" fill="none" stroke="{dark}" stroke-width="2" opacity="0.25"/>
    <clipPath id="clip-{variant}">
      <path d="{glass_path(kind)}"/>
    </clipPath>
    <g clip-path="url(#clip-{variant})">
      <rect x="200" y="{liquid_top}" width="200" height="320" fill="url(#liq)"/>
      {ice}
    </g>
    {foam}
    {straw}
    {garnish}
  </g>
</svg>
"""


def main() -> None:
    for slug, title, dark, mid, light, kind in PRODUCTS:
        (OUT / f"{slug}-1.svg").write_text(svg(slug, title, dark, mid, light, kind, 1), encoding="utf-8")
        (OUT / f"{slug}-2.svg").write_text(svg(slug, title, dark, mid, light, kind, 2), encoding="utf-8")
    print(f"Generadas {len(PRODUCTS) * 2} imágenes en {OUT}")


if __name__ == "__main__":
    main()
