# Mounted-game tests

Each test starts the real game (React, all windows, all rules), presses real buttons and reads the real player state.

```bash
node --test --test-concurrency=3 tests/live/
```

`GAME_FILE="(V11.0) australia-game-with-ai.tsx"` runs the same tests against another version. The repairs of V11.1 fail there and pass on the current file.
