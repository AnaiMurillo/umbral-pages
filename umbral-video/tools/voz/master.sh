#!/bin/bash
# master.sh IN OUT  → voz a ~-16,8 LUFS, pico -1,5 dB, EQ suave, sin compresión fuerte
IN=$1; OUT=$2
CH="highpass=f=75,equalizer=f=300:t=q:w=1.2:g=-2,deesser=i=0.35,acompressor=threshold=-22dB:ratio=2:attack=15:release=200:makeup=1"
I=$(ffmpeg -hide_banner -nostats -i "$IN" -af "$CH,ebur128" -f null - 2>&1 | grep -E "^\s+I:" | awk '{print $2}')
G=$(python3 -c "print(round(-16.3-($I),2))")
ffmpeg -hide_banner -loglevel error -y -i "$IN" -af "$CH,volume=${G}dB,alimiter=limit=0.83:attack=3:release=60:level=disabled" -ar 48000 -c:a pcm_s16le "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tr -s ' ' | tr '\n' ' '; echo
