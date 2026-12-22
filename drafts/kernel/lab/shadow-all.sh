#!/bin/bash
# Runs the shadow test for many matches, three at a time.
cd /home/user/Australia-Game-
K=/tmp/claude-0/s/489084604948/scratchpad/kernel; mkdir -p $K/out; rm -f $K/out/*
JOBS=${JOBS:-3}
{ for w in 0 1 2 3; do for d in easy medium hard; do echo "$w $d $((100+w*10)),$((200+w*7)),$((300+w*3))"; done; done; } | xargs -P $JOBS -L 1 bash -c 'timeout -s KILL 280 node '$K'/shadow.mjs $0 $1 $2 > '$K'/out/$0-$1.txt 2>&1'
cat $K/out/*.txt | cut -c1-900
