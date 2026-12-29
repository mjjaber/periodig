# Periodig

A mining game for phones and computers that teaches chemistry. Drive a drill pod underground, dig up all 118 elements, sell them, upgrade the pod and mix samples into 82 products in the lab.

The mission: build a ten-part rocket from what you find and bring a stranded space crew home. There are daily goals, ten hidden treasures, a drone that digs while you are away, and three places for saved games.

Lab products also work in the mine: salt melts ice walls, bases cancel acid pools, carbon dioxide makes methane safe, water cools lava, and dense products shield radiation.

From the magma basalt down, demons chase the pod through open tunnels. The workshop sells a ray gun with five levels. Now and then there is a meteor shower, an earthquake that opens a cave, or a visit from the trader.

Play: https://mjjaber.github.io/periodig/

## Controls

- Phone: drag anywhere to drive. Drag down to dig, up to fly.
- Buildings open when you reach the door.
- Your progress stays on your own device. The game saves by itself. Settings has a save code and a backup file to move it to another one.

## Run it

It is a static site with no build step. Serve the folder over HTTP:

```bash
npx http-server -p 8123
```

## Files

- `index.html`, `css/`, `js/`, `img/`: the game
- `art/`: the Blender and Python scripts that made the pictures, and `cover.html` for the cover
- `tools/`: `node tools/check.js` runs the checks
