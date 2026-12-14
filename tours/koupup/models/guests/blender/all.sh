#!/bin/bash
# Builds each named character (doctorA doctorB architect) and renders its design sheet's views: README.md.
cd "${GUESTS_WORK:-$HOME/guests-work}"
B="$(dirname "$(readlink -f "$0")")"
for c in "$@"; do
  python3 -I "$B/specs.py" $c && blender -b -P "$B/mhbuild.py" -- chars/$c.json 2>&1 | grep -E "BUILT|Error|Traceback"
  blender -b chars/$c.blend -P "$B/render.py" -- chars/s_$c 2>&1 | grep -c Saved
done
