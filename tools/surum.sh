#!/bin/sh
# Yeni sürüm etiketi: tarayıcıların eski dosyaları önbellekten kullanmasını önler.
# Kullanım: sh tools/surum.sh   (yayınlamadan önce)
set -e
cd "$(dirname "$0")/.."
V=$(date +%Y%m%d%H%M)
sed -i.bak -E "s/(\?v=)[0-9A-Za-z_]+/\1$V/g; s/(window\.KBB_VER=')[^']*'/\1$V'/" index.html && rm -f index.html.bak
printf '{"v":"%s"}\n' "$V" > version.json
echo "Sürüm: $V"
