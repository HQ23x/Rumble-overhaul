#!/bin/sh
# builds assets/levels/lv_<key>.glb for every manifest in tools/blender/data/lv_*.json (full quality)
cd "$(dirname "$0")/../.."
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
for j in tools/blender/data/lv_*.json; do k=$(basename "$j" .json); k=${k#lv_}
  [ -n "$1" ] && ! echo " $* " | grep -q " $k " && continue
  echo "== $k"; "$BL" -b --factory-startup -P tools/blender/level_art.py -- "$k" 2>&1 | grep -E "Traceback|Error|EXPORTED" ; done
echo ALL DONE
