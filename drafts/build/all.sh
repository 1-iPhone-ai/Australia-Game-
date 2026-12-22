#!/bin/bash
# base file -> V11.2 tree in work/ (joined texts in work/.build)
set -e
cd /tmp/claude-0/s/489084604948/scratchpad/v112
cp "${1:-/home/user/Australia-Game-/(V11.1) australia-game-with-ai.tsx}" base.tsx
TARGET=$PWD/base.tsx node ../v111/edit.mjs precut.edits.mjs | tail -1
GAME_ROOT=/home/user/Australia-Game- node build/once/split.mjs base.tsx work
export GAME_ROOT=$PWD/work STYLES_ROOT=$PWD/tw
node build/join.mjs; node build/join.mjs --no-tests
