#!/usr/bin/env bash
# Пуш в remote origin разовым токеном из gh (аккаунт vadimmorion-commits).
# Токен нигде не сохраняется, активный аккаунт gh не меняется.
# Использование: bash scripts/push_morion.sh [ветка|тег]   (по умолчанию main)
set -euo pipefail
REF="${1:-main}"
T=$(gh auth token --user vadimmorion-commits)
B=$(printf 'x-access-token:%s' "$T" | base64 -w0)
git -c http.sslBackend=openssl -c credential.helper= -c "http.extraheader=Authorization: Basic $B" push origin "$REF"
