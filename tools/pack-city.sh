#!/bin/sh
# Package the baked city for a release or for copying to a server:  tools/pack-city.sh
set -e
cd "$(dirname "$0")/.."; . tools/city.sh
V=$(sed -n 's/.*"v":"\([0-9a-f]*\)".*/\1/p' "$TILES/meta.json"); [ -n "$V" ] || { echo "no baked city; run npm run bake"; exit 1; }
[ "$(tiles_city)" = "$CITY" ] || { echo "the tiles in $TILES are for $(tiles_city), not $CITY"; exit 1; }
mkdir -p release; F=living-$CITY-city-$V.tar.gz
# The tiles are compressed already, but there are thousands of them, and a tar pads each to a whole number of blocks: for Kelowna
# that was 14 of 94 MB. GitHub takes no file over 100 MB. tar -xf finds out by itself that this one is compressed.
T=release/${F%.gz}; tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf "$T" -C "$(dirname "$TILES")" city; gzip -n -9 -f "$T"
S=$(sha256sum "release/$F" | cut -d' ' -f1)
# keep the address the tiles are published at; a new city fills it in once it has a release
U=$(sed -n 's/^CITY_URL=//p' "$CITY_DIR/tiles.env" 2>/dev/null || true)
printf 'CITY_FILE=%s\nCITY_SHA256=%s\nCITY_URL=%s\n' "$F" "$S" "$U" > "$CITY_DIR/tiles.env"
ls -lh "release/$F"; echo "pinned in $CITY_DIR/tiles.env"; [ -n "$U" ] || echo "set CITY_URL in $CITY_DIR/tiles.env to where you publish the file, so others can run tools/get-city.sh"
