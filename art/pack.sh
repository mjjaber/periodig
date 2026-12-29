#!/bin/sh
# art/pack.sh : turns the renders in art/out into the web images in img/
cd "$(dirname "$0")/out" || exit 1; O=../../img; Q="-define webp:method=6 -define webp:alpha-quality=90"
if [ -f ore118.png ] && [ -f ore117.png ]; then magick montage $(for i in $(seq 118); do echo ore$i.png; done) -background none -geometry 128x128+0+0 -tile 12x10 PNG32:../ores.png; magick ../ores.png -quality 84 $Q $O/ores.webp; fi
magick montage $(for t in $(seq 0 9); do for f in $(seq 0 7); do echo drill${t}_$f.png; done; done) -background none -geometry 96x115+0+0 -tile 8x10 PNG32:../drills.png; magick ../drills.png -quality 86 $Q $O/drills.webp
for f in rock?.png; do magick $f -quality 74 $Q $O/${f%.png}.webp; done
for f in pod? depot shop lab pad door_lab door_sell door_shop oak pine birch bush rocks grass fence street derrick ridge? cloud? boulder? patch cell blast warp; do for p in $f.png; do [ -f "$p" ] && magick "$p" -quality 84 $Q $O/${p%.png}.webp; done; done
# picture sheets for the menus: 10 columns. ups = one row for each part, then Dr. Quill and the collider at the end of the last row. goods = lab products in recipe order
if [ -f p81.png ]; then U=""; for k in drill:10 battery:8 cool:9 cargo:8 hull:8 engine:7 lamp:6; do for i in $(seq 0 9); do if [ $i -lt ${k#*:} ]; then U="$U u_${k%:*}$i.png"; elif [ $k = lamp:6 ] && [ $i = 8 ]; then U="$U quill.png"; elif [ $k = lamp:6 ] && [ $i = 9 ]; then U="$U collider.png"; else U="$U null:"; fi; done; done
magick montage $U -background none -geometry 176x176+0+0 -tile 10x7 PNG32:../ups.png & magick montage $(for i in $(seq 0 81); do echo p$i.png; done) -background none -geometry 160x160+0+0 -tile 10x9 PNG32:../goods.png & wait
magick ../ups.png -quality 84 $Q $O/ups.webp & magick ../goods.png -quality 84 $Q $O/goods.webp & wait; fi
du -ch $O/*.webp | tail -1; ls $O | wc -l
# mission pictures. mission.webp: row 0 treasures, row 1 crew, drone, chest, gift, station, rocket, row 2 rocket parts. decor.webp: row 0 floor, row 1 ceiling, one column for each layer
if [ -f rk10.png ]; then magick rk?.png rk10.png -background none -layers flatten -resize 176x176 -gravity center -extent 176x176 rocket.png
R() { for i in 0 1 2 3 4 5 6 7 8 9; do echo $1$i.png; done; }; magick montage $(R rl) fox.png bear.png rabbit.png cat.png drone.png chest.png gift.png station.png rocket.png null: $(R ri) -background none -geometry 176x176+0+0 -tile 10x3 PNG32:../mission.png; magick montage $(R df) $(R dc) -background none -geometry 160x160+0+0 -tile 10x2 PNG32:../decor.png
magick ../mission.png -quality 84 $Q $O/mission.webp & magick ../decor.png -quality 80 $Q $O/decor.webp & magick station.png -quality 82 $Q $O/station.webp & wait; for i in 1 2 3 4 5 6 7 8 9 10; do magick rk$i.png -quality 82 $Q $O/rk$i.webp & done; wait; fi
# mine hazards. hazard.webp: ice, acid, methane, lava, hot rock
if [ -f hz4.png ]; then magick montage hz0.png hz1.png hz2.png hz3.png hz4.png -background none -geometry 176x176+0+0 -tile 5x1 PNG32:../hazard.png; magick ../hazard.png -quality 84 $Q $O/hazard.webp; for i in ice0 ice1 ice2 hot0 hot1; do magick $i.png -quality 84 $Q $O/$i.webp; done; fi
# demons and events. demon.webp: three wing frames, bite, stunned. gun.webp: the five ray guns
if [ -f dm4.png ]; then magick dm0.png dm1.png dm2.png dm3.png dm4.png +append PNG32:../demon.png; magick montage rg0.png rg1.png rg2.png rg3.png rg4.png -background none -geometry 176x176+0+0 -tile 5x1 PNG32:../gun.png; magick ../demon.png -quality 86 $Q $O/demon.webp; magick ../gun.png -quality 84 $Q $O/gun.webp; magick trader.png -quality 84 $Q $O/trader.webp; magick balloon.png -quality 84 $Q $O/balloon.webp; magick metr.png -resize 128x128 -quality 84 $Q $O/meteor.webp; fi
