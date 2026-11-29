#!/bin/sh
# Prepare photos for the "Our work" gallery (macOS): makes 1600px and 800px web copies in public/work/,
# turns sideways phone photos upright, and strips EXIF/GPS (phone photos carry the client's location).
#   scripts/work-photos.sh <theatre-number> photo1.jpg photo2.jpg ...
#   -> public/work/p<theatre>-1-1600.jpg, p<theatre>-1-800.jpg, p<theatre>-2-... (the first photo is the cover)
# Then add the theatre to PROJECTS in site/main.js.
set -e
cd "$(dirname "$0")/.."
p=$1; shift
n=1
for f in "$@"; do
  case $(python3 -I scripts/strip_jpeg.py orientation "$f") in
    3) turn=180 ;; 6) turn=90 ;; 8) turn=270 ;; *) turn=0 ;;
  esac
  for w in 1600 800; do
    out="public/work/p$p-$n-$w.jpg"
    sips -s format jpeg -s formatOptions 72 -Z $w "$f" --out "$out" >/dev/null
    [ "$turn" = 0 ] || sips -r $turn "$out" >/dev/null
    python3 -I scripts/strip_jpeg.py strip "$out"
  done
  echo "p$p-$n  <-  $f$( [ "$turn" = 0 ] || echo "  (turned ${turn} degrees)")"
  n=$((n + 1))
done
