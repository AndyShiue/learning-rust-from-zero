#!/usr/bin/env bash
# Download the pinned Traditional Chinese fonts used by both PDF editions.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

REVISION="f8d157532fbfaeda587e826d4cd5b21a49186f7c"
BASE="https://raw.githubusercontent.com/notofonts/noto-cjk/$REVISION/Sans"

mkdir -p build/fonts
while read -r checksum path; do
  file="build/fonts/${path##*/}"
  curl -L --fail --retry 3 --retry-delay 2 --output "$file" "$BASE/$path"
  echo "$checksum  $file" | sha256sum --check --strict -
done <<'FONTS'
dce08bd4fd91aa8aa76ed8fea4b694c2dfb8550f67871e326843212ddbeb88b4 OTF/TraditionalChinese/NotoSansCJKtc-Regular.otf
3ee160e5015106e3ec1a394301df54fa9bbbf8a251519984aec5c0abc50840c0 OTF/TraditionalChinese/NotoSansCJKtc-Bold.otf
82a040aed900bba51b5990bc158a86b264c8ad5071a2d8911e8696350e0794b3 Mono/NotoSansMonoCJKtc-Regular.otf
FONTS
