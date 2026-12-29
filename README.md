# Periodig

A mining game for phones and computers that teaches chemistry. Drive a drill pod underground, dig up all 118 elements, sell them, upgrade the pod and mix samples into 82 products in the lab.

Play: https://mjjaber.github.io/periodig/

## Controls

- Phone: drag anywhere to drive. Drag down to dig, up to fly.
- Buildings open when you reach the door.
- Your progress stays on your own device. Settings has a save code to move it to another one.

## Run it

It is a static site with no build step. Serve the folder over HTTP:

```bash
npx http-server -p 8123
```

## Files

- `index.html`, `css/`, `js/`, `img/`: the game
- `art/`: the Blender and Python scripts that made the pictures, and `cover.html` for the cover
- `tools/`: `node tools/check.js` runs the checks
