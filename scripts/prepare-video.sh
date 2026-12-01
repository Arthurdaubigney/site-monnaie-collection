#!/usr/bin/env bash
# Prépare la vidéo du hero : WebM (VP9) + MP4 (H.264) < 3 Mo chacun, sans son, 1280 px de large, + image poster.
# Usage : npm run video -- chemin/video-source.mp4 [durée_max_secondes]
set -euo pipefail
SRC="${1:?Usage: npm run video -- video-source.mp4 [durée_max]}"
DUR="${2:-8}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public"
mkdir -p "$OUT/video" "$OUT/hero"
VF="scale='min(1280,iw)':-2,fps=24"

# MP4 H.264 : débit ajusté pour rester sous 3 Mo
encode_mp4() { ffmpeg -y -v error -i "$SRC" -t "$DUR" -an -vf "$VF" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf "$1" -preset slow -movflags +faststart "$OUT/video/hero.mp4"; }
encode_webm() { ffmpeg -y -v error -i "$SRC" -t "$DUR" -an -vf "$VF" -c:v libvpx-vp9 -b:v 0 -crf "$1" -row-mt 1 "$OUT/video/hero.webm"; }
size() { stat -c %s "$1"; }
LIMIT=3000000
crf=26; encode_mp4 $crf; while [ "$(size "$OUT/video/hero.mp4")" -gt $LIMIT ] && [ $crf -lt 38 ]; do crf=$((crf+2)); encode_mp4 $crf; done
crf=34; encode_webm $crf; while [ "$(size "$OUT/video/hero.webm")" -gt $LIMIT ] && [ $crf -lt 46 ]; do crf=$((crf+2)); encode_webm $crf; done

# Poster : première image nette, WebP
ffmpeg -y -v error -ss 0.5 -i "$SRC" -frames:v 1 -vf "scale='min(1920,iw)':-2" "$OUT/hero/poster-src.png"
node -e "require('sharp')(process.argv[1]).webp({quality:72}).toFile(process.argv[2]).then(i=>console.log('poster.webp',i.size,'octets'))" "$OUT/hero/poster-src.png" "$OUT/hero/poster.webp"
rm -f "$OUT/hero/poster-src.png"
echo "mp4: $(size "$OUT/video/hero.mp4") octets — webm: $(size "$OUT/video/hero.webm") octets"
