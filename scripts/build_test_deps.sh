#!/usr/bin/env bash
# Build the external crates used by the examples, and collect the libraries
# into one directory for `mdbook test -L test-deps/target/mdbook-deps`.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

cargo build --locked --manifest-path test-deps/Cargo.toml
# Cargo 1.100 keeps each library under target/debug/build/<pkg>/<hash>/out/
# rather than target/debug/deps/.
rm -rf test-deps/target/mdbook-deps
mkdir -p test-deps/target/mdbook-deps
find test-deps/target/debug/build -type f \
  \( -name '*.rlib' -o -name '*.rmeta' -o -name '*.so' \) \
  -exec cp -t test-deps/target/mdbook-deps {} +
ls test-deps/target/mdbook-deps/*.rlib > /dev/null
