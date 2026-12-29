#!/bin/sh
# art/run.sh scene names... : renders one scene file on both GPUs at once
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; S=$1; shift
for i in $(seq 0 $((${N:-2} - 1))); do GPU=$((i % 2)) PART=$i/${N:-2} "$B" -b --factory-startup --python art/$S.py -- "$@" 2>&1 | grep -E "Error|line [0-9]|SHOT" | grep -v HIP > art/log_$S$i.txt & done; wait; grep -hvE SHOT art/log_$S?.txt | head -20; grep -h SHOT art/log_$S?.txt | wc -l
