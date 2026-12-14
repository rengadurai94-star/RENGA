#!/usr/bin/env bash
# Re-render every placeholder image into public/images.
#
#   python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.1 pillow
#   ./render-all.sh            # full quality (CPU: roughly 4–5 min per image)
#   SPP=12 ./render-all.sh     # quick drafts
#
# Each line: scene:camera:output-name:exposure:orientation (l = 1920x1080, p = 1080x1920)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
py="${PYTHON:-$here/.venv/bin/python}"
dest="$here/../../public/images"
tmp="$(mktemp -d)"
while IFS=: read -r scene cam out expo ori; do
  [ -z "$scene" ] && continue
  if [ "$ori" = p ]; then w=1080; h=1920; spp=${SPP:-44}; else w=1920; h=1080; spp=${SPP:-56}; fi
  echo "rendering $out ($scene/$cam, ${w}x${h}, $spp spp)"
  "$py" "$here/scenes.py" "$scene" "$w" "$h" "$spp" "$tmp/$out.png" "$cam" "$expo" > "$tmp/$out.log" 2>&1
  "$py" - "$tmp/$out.png" "$dest/$out.jpg" <<'PY'
import sys
from PIL import Image
Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=84, optimize=True, progressive=True)
PY
done <<'LIST'
exterior:main:hero:0.2:l
living:main:living:0:l
dining:main:dining:0:l
kitchen:main:kitchen:0:l
suite:main:suite:0:l
garden:main:garden:-0.2:l
bath:main:bath:0:l
grandview:main:grand-view:0:l
garden:detail:about-detail:-0.35:l
grandview:dusk:contact:0:l
living:alt:project-01:0:l
dining:alt:project-02:0:l
kitchen:alt:project-03:0:l
suite:alt:project-04:0:l
exterior:alt:project-05:0.2:l
bath:alt:project-06:0.15:l
exterior:main:hero-mobile:0.2:p
living:main:living-mobile:0:p
dining:main:dining-mobile:0:p
kitchen:main:kitchen-mobile:0:p
suite:main:suite-mobile:0:p
garden:main:garden-mobile:-0.2:p
bath:main:bath-mobile:0:p
grandview:main:grand-view-mobile:0:p
LIST
rm -rf "$tmp"
