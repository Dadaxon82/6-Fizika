#!/bin/bash
# Bir mavzuning hamma ovozi: tools/ovoz.sh <bob-mavzu>. Uch til, tekshiruv, yomon chiqqanini qayta o‘qish va mp3 yig‘ish.
cd "$(dirname "$0")/.." || exit 1; k=$1; W=${WAV:-/opt/tts/wav}; P=${TTS:-/opt/tts}/v/bin/python
yur() { n=2; [ "$1" = uz ] && n=1 # o‘zbekcha gaplar bitta jarayonda 16 talab o‘qiladi
  for b in $(seq $n); do N=$((4 / n)) $P tools/ovoz_sintez.py "$k" "$1" "$W" $b/$n > "$W/log-$k-$1-$b.txt" 2>&1 & done; wait; }
yur ru; yur en; yur uz
$P tools/ovoz_qayta.py "$k" "$W" && URINISH=7 OSTONA=.95 yur uz && URINISH=6 OSTONA=.95 yur ru && URINISH=6 OSTONA=.95 yur en
$P tools/ovoz.py "$k" "$W" && $P tools/ovoz_qayta.py "$k" "$W" --hisob
