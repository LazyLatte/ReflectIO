# ReflectRGB

A puzzle game about light. Place mirrors on the grid to bend red, green and blue beams, mix them into new colors, and
give every target the color it asks for.

**[Play it here](https://www.reflect-rgb.xyz)**

![A level in light mode and in dark mode](docs/screenshot.png)

## How to play

- Drag a mirror from the tray to the grid. Drag it back to the tray to take it off.
- Click a mirror to turn it clockwise, or right-click to turn it the other way. On a touch screen, tap to turn it.
- Point at a target to see which lights make its color.
- Stuck? Click a plus sign to add an assisted mirror, a reflector or a lens of your choice. A clear is worth 3 stars, and
  each assisted mirror you add costs one. Resetting the level takes them back.
- A **reflector** bounces light off its flat side. A **lens** bounces light and also lets it through.

There are 30 levels in three difficulties, and a short tutorial.

## Development

```sh
npm install
npm run dev      # start the game locally
npm test         # check the light rules, and that every level can be cleared
npm run lint
npm run build
```

| Folder            | What is in it                                                       |
| ----------------- | ------------------------------------------------------------------- |
| `src/game`        | The rules: how light travels, and which mirrors are where. No UI.   |
| `src/board`       | Draws the board on a canvas and handles dragging and clicking.      |
| `src/levels`      | Loads the level files and saves the stars for cleared levels.       |
| `src/data/levels` | The levels, one JSON file each.                                     |
| `src/pages`       | One file for each page.                                             |
| `src/components`  | Parts that pages share, such as the top bar, dialogs and the theme. |

### Adding a level

Add the next number to a difficulty folder, such as `src/data/levels/hard/6.json`. The game finds it by itself. Then
add a way to clear it to `src/levels/solutions.ts`, so that the tests can check it.

Colors are sums of red (4), green (2) and blue (1), so 7 is white. A level can have up to 8 mirrors. Assisted mirrors are the same in every level, so they
are not in the file.
