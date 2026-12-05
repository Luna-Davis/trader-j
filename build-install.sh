#!/usr/bin/env bash
set -euo pipefail

step() { echo -e "\n==> $1"; }

step "Linux"
bun tauri build

step "Windows"
rustup target add x86_64-pc-windows-msvc
command -v cargo-xwin >/dev/null || cargo install --locked cargo-xwin
bun tauri build --runner cargo-xwin --target x86_64-pc-windows-msvc

step "All builds done"
