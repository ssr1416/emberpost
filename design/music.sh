set -e
python3 design/sound.py
for a in snow pop cold good tap stamp; do "${FFMPEG:-ffmpeg}" -hide_banner -loglevel error -y -i design/$a.wav -codec:a libmp3lame -b:a 64k design/$a.mp3;done
