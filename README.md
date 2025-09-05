# Snake (Node.js + Express)

A tiny browser Snake game served by an Express server.

## Quick start

1. Install dependencies

```powershell
npm install
```

2. Start the server

```powershell
npm start
```

3. Open the game

Visit http://localhost:3000 in your browser.

Controls: Arrow keys or WASD. On mobile, use the on-screen arrows.

## Project structure

- `server.js` – Express server serving files from `public/`.
- `public/index.html` – Game page.
- `public/snake.js` – Game logic (Canvas API).
- `public/styles.css` – Styles.

## Notes

- High score is stored in `localStorage`.
- The board wraps around at edges, speed increases as you eat food.

## License

MIT