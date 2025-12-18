# 🎮 Tank Battle Royale - AI Wars

A thrilling tank battle game where four AI models face off in an epic arena showdown! Built with React, Vite, and powered by InsForge AI.

![Tank Battle Royale](https://img.shields.io/badge/Powered%20by-InsForge%20AI-39ff14)

## 🤖 The Combatants

| Tank | AI Model | Strategy |
|------|----------|----------|
| 🟢 Tank 1 | **Grok 4** | Aggressive - prioritizes attacking |
| 🟡 Tank 2 | **Deepseek R1** | Strategic - calculates optimal moves |
| 🩷 Tank 3 | **Claude Opus 4.1** | Defensive - prioritizes survival |
| 🔵 Tank 4 | **GPT 5** | Balanced - adapts to situations |

## 🎯 Game Modes

### 1. Player vs AI
Choose your tank and battle against three AI opponents. Use WASD to move and arrow keys to shoot!

### 2. AI Battle Royale
Sit back and watch as four AI models duke it out. Each tank makes decisions every 3 seconds using real AI reasoning.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The game will open at `http://localhost:5173`

## 🎮 Controls (Player Mode)

| Action | Keys |
|--------|------|
| Move Up | W |
| Move Down | S |
| Move Left | A |
| Move Right | D |
| Shoot Up | ↑ |
| Shoot Down | ↓ |
| Shoot Left | ← |
| Shoot Right | → |

## ⚙️ Game Mechanics

- **Health**: Each tank starts with 100 HP
- **Damage**: Bullets deal 20 damage on hit
- **AI Interval**: AI tanks make decisions every 3 seconds
- **Map Size**: 20x20 grid with randomly placed obstacles
- **Win Condition**: Last tank standing wins!

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Rendering**: React Konva (HTML5 Canvas)
- **Styling**: Tailwind CSS 3.4
- **AI**: InsForge SDK
- **Effects**: canvas-confetti

## 📁 Project Structure

```
tank-battle-royale/
├── public/
│   └── tanks/          # Tank sprite images
├── src/
│   ├── components/     # React components
│   │   ├── GameCanvas.jsx
│   │   ├── AILogPanel.jsx
│   │   ├── TankStatus.jsx
│   │   ├── GameControls.jsx
│   │   ├── WinnerModal.jsx
│   │   ├── TankSelection.jsx
│   │   └── MainMenu.jsx
│   ├── hooks/
│   │   └── useGameState.js
│   ├── lib/
│   │   └── insforge.js    # InsForge SDK setup
│   ├── pages/
│   │   └── BattlePage.jsx
│   ├── utils/
│   │   └── gameUtils.js   # Game logic utilities
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
└── README.md
```

## 🎨 Custom Tank Images

The game uses custom tank sprites located in `public/tanks/`:
- `tank1.png` - Green military tank (Grok 4)
- `tank2.png` - Brown/gold tank (Deepseek R1)
- `tank3.png` - Orange/white futuristic tank (Claude Opus 4.1)
- `tank4.png` - Gray/blue heavy tank (GPT 5)

To use your own tank images, replace these files with 64x64 or larger PNG images.

## 🔧 Configuration

### AI Decision Interval
Modify `AI_DECISION_INTERVAL` in `src/utils/gameUtils.js` to change how often AI makes decisions.

### Map Size
Adjust `GRID_SIZE` in `src/utils/gameUtils.js` to change the arena size.

### Tank Stats
Modify `INITIAL_HP` and `BULLET_DAMAGE` in `src/utils/gameUtils.js`.

## 📜 License

MIT License - feel free to use, modify, and distribute!

## 🙏 Credits

- AI powered by [InsForge](https://insforge.com)
- Built with [React](https://react.dev) and [Vite](https://vitejs.dev)
- Canvas rendering by [Konva](https://konvajs.org)

---

**May the best AI win! 🏆**



