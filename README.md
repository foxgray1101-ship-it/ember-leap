# EMBER LEAP

**RUN THE ROOFTOPS, KEEP THE FLAME.**

An original 8-bit console-style browser game: one canvas, vanilla JavaScript, no build step,
no dependencies, no network calls, no tracking. Open `index.html` and play.

> This is an original homage to the 8-bit era. It contains no copyrighted code,
> art, music, level data, names, or trademarks from any commercial game.

## Controls

LEFT/RIGHT RUN · A JUMP

On touch devices, an on-screen d-pad and **A/B/START** appear automatically.

## How to play

Cross the rooftops to the beacon at the far right. Collect embers for score. Falling costs a life; you have three.

## Files

```
index.html   the cabinet, canvas and touch pad
style.css    CRT shell and responsive layout
game.js      the whole game: shared engine prelude + this game's logic
```

## Technical

- Canvas is 256×240, integer-pixel scaler, CSS pixelated rendering, CRT scanlines.
- Fixed 60 Hz simulation with an accumulator; rAF render loop.
- Chiptune blips are synthesized with WebAudio (no audio files); audio starts on the
  first key or tap, per browser policy.
- Keyboard: arrows/WASD, `Z`/`J` = A, `X`/`K` = B, `Enter` = START.
- `prefers-reduced-motion` disables decorative animation (the game itself still runs).
- Saves nothing; progress is per session.

## License

MIT — see [LICENSE](LICENSE). The engine and game are original work.
