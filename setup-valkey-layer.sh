#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LAYER_DIR="$ROOT_DIR/layers/valkey/nodejs"

mkdir -p "$LAYER_DIR"

cat > "$LAYER_DIR/package.json" <<'JSON'
{
  "type": "module",
  "dependencies": {
    "@valkey/valkey-glide": "2.3.1",
    "@valkey/valkey-glide-linux-x64-gnu": "2.3.1"
  }
}
JSON

(
  cd "$LAYER_DIR"
  npm install --omit=dev --force
)

echo "Valkey layer ready at layers/valkey"
