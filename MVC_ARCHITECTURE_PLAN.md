# MVC ARCHITECTURE PLAN
## Tic Tac Toe Game - Structured Implementation

### 🏛️ MVC ARCHITECTURE OVERVIEW

Implementing Tic Tac Toe dengan pola MVC untuk memisahkan concerns dan mempermudah maintenance:

```
📁 Project Structure (MVC Pattern)
├── 📄 index.html                    (Entry point)
├── 📁 src/
│   ├── 📁 models/                   (Data & Business Logic)
│   │   ├── 📄 GameModel.js          (Game state, rules, validation)
│   │   ├── 📄 PlayerModel.js        (Player data, statistics)
│   │   ├── 📄 TournamentModel.js    (Tournament logic, rounds)
│   │   ├── 📄 AIModel.js            (Computer opponent logic)
│   │   └── 📄 StorageModel.js       (localStorage management)
│   │
│   ├── 📁 views/                    (UI Components & Templates)
│   │   ├── 📄 BaseView.js           (Abstract view class)
│   │   ├── 📄 MainMenuView.js       (Main menu interface)
│   │   ├── 📄 PlayerSetupView.js    (Player setup form)
│   │   ├── 📄 ComputerSetupView.js  (AI setup interface)
│   │   ├── 📄 GameBoardView.js      (Game board & UI)
│   │   ├── 📄 WinPopupView.js       (Victory popup)
│   │   ├── 📄 DrawPopupView.js      (Draw popup)
│   │   └── 📄 TournamentCompleteView.js (Tournament results)
│   │
│   ├── 📁 controllers/              (Application Logic)
│   │   ├── 📄 AppController.js      (Main app controller, routing)
│   │   ├── 📄 GameController.js     (Game flow control)
│   │   ├── 📄 MenuController.js     (Menu navigation)
│   │   ├── 📄 SetupController.js    (Setup screens control)
│   │   └── 📄 PopupController.js    (Popup management)
│   │
│   ├── 📁 utils/                    (Helper Functions)
│   │   ├── 📄 EventBus.js           (Event communication)
│   │   ├── 📄 Router.js             (Screen navigation)
│   │   ├── 📄 Validator.js          (Input validation)
│   │   ├── 📄 Animator.js           (Animation helpers)
│   │   └── 📄 Constants.js          (Game constants)
│   │
│   └── 📁 styles/                   (Styling)
│       ├── 📄 theme.css             (CSS variables & base styles)
│       ├── 📄 components.css        (Reusable component styles)
│       ├── 📄 animations.css        (Animation definitions)
│       └── 📄 responsive.css        (Mobile responsiveness)
│
└── 📁 tests/                        (Testing Files)
    ├── 📄 GameModel.test.js         (Game logic tests)
    ├── 📄 AIModel.test.js           (AI behavior tests)
    └── 📄 integration.test.js       (Full app tests)
```

---

### 📊 MVC COMPONENT BREAKDOWN

#### **🎯 MODELS (Data & Business Logic)**

##### **1. GameModel.js**
```javascript
class GameModel {
    constructor() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameStatus = 'playing'; // 'playing', 'won', 'draw'
        this.winner = null;
        this.winningPattern = null;
        this.moveHistory = [];
    }

    // Core Game Logic
    makeMove(cellIndex, player) { }
    checkWinCondition() { }
    checkDrawCondition() { }
    resetGame() { }
    validateMove(cellIndex) { }
    
    // State Management
    getGameState() { }
    setGameState(state) { }
    
    // Events
    onGameStateChange(callback) { }
    onGameEnd(callback) { }
}
```

##### **2. PlayerModel.js**
```javascript
class PlayerModel {
    constructor(name, symbol = 'X') {
        this.name = name;
        this.symbol = symbol;
        this.wins = 0;
        this.losses = 0;
        this.draws = 0;
        this.gamesPlayed = 0;
        this.winStreak = 0;
        this.maxWinStreak = 0;
    }

    // Statistics Management
    updateScore(result) { } // 'win', 'loss', 'draw'
    getWinRate() { }
    resetStats() { }
    getStatistics() { }
    
    // Validation
    static validateName(name) { }
    
    // Storage
    saveToStorage() { }
    static loadFromStorage(key) { }
}
```

##### **3. TournamentModel.js**
```javascript
class TournamentModel {
    constructor(totalRounds, players) {
        this.totalRounds = totalRounds;
        this.currentRound = 1;
        this.players = players;
        this.roundResults = [];
        this.isActive = false;
    }

    // Tournament Flow
    startTournament() { }
    nextRound() { }
    endTournament() { }
    updateRoundResult(winner) { }
    
    // Tournament State
    isComplete() { }
    getChampion() { }
    getTournamentStats() { }
    getProgress() { }
    
    // Storage
    saveProgress() { }
    loadProgress() { }
}
```

##### **4. AIModel.js**
```javascript
class AIModel {
    constructor(difficulty = 'medium') {
        this.difficulty = difficulty; // 'easy', 'medium', 'hard'
        this.symbol = 'O';
        this.personality = this.getPersonality(difficulty);
    }

    // AI Logic
    makeMove(board) { }
    setDifficulty(level) { }
    
    // Difficulty Implementations
    easyMove(board) { }     // Random moves
    mediumMove(board) { }   // Block wins, random otherwise
    hardMove(board) { }     // Minimax algorithm
    
    // Algorithm Helpers
    minimax(board, depth, isMaximizing) { }
    findBestMove(board) { }
    getAvailableMoves(board) { }
    
    // Personality
    getPersonality(difficulty) { }
    getRandomTaunt() { }
}
```

##### **5. StorageModel.js**
```javascript
class StorageModel {
    static KEYS = {
        GAME_STATE: 'tictactoe_game_state',
        PLAYER_STATS: 'tictactoe_player_stats',
        TOURNAMENT: 'tictactoe_tournament',
        SETTINGS: 'tictactoe_settings'
    };

    // Game State
    static saveGameState(state) { }
    static loadGameState() { }
    
    // Player Statistics
    static savePlayerStats(players) { }
    static loadPlayerStats() { }
    
    // Tournament Data
    static saveTournament(tournament) { }
    static loadTournament() { }
    
    // Settings
    static saveSettings(settings) { }
    static loadSettings() { }
    
    // Utilities
    static clearAllData() { }
    static exportData() { }
    static importData(data) { }
}
```

---

#### **👁️ VIEWS (UI Components)**

##### **1. BaseView.js**
```javascript
class BaseView {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.isVisible = false;
        this.eventListeners = [];
    }

    // Core View Methods
    render() { throw new Error('render() must be implemented'); }
    show() { }
    hide() { }
    destroy() { }
    
    // Event Management
    bindEvents() { }
    unbindEvents() { }
    addEventListener(element, event, handler) { }
    
    // Animation Helpers
    animateIn() { }
    animateOut() { }
    animate(element, animation) { }
    
    // Template Helpers
    createElement(tag, className, content) { }
    createButton(text, className, onClick) { }
    updateElement(id, content) { }
}
```

##### **2. GameBoardView.js**
```javascript
class GameBoardView extends BaseView {
    constructor(containerId) {
        super(containerId);
        this.boardCells = [];
        this.onCellClick = null;
        this.currentGameState = null;
    }

    // Rendering
    render() { }
    renderBoard() { }
    renderScorePanel() { }
    renderTurnIndicator() { }
    renderActionButtons() { }
    
    // Game Updates
    updateCell(index, symbol) { }
    updateScores(players) { }
    updateTurnIndicator(currentPlayer) { }
    updateTournamentProgress(round, total) { }
    
    // Animations
    animateMove(cellIndex, symbol) { }
    animateWin(winningPattern) { }
    animateDraw() { }
    
    // Events
    onCellClicked(callback) { }
    onButtonClicked(button, callback) { }
}
```

---

#### **🎮 CONTROLLERS (Application Logic)**

##### **1. AppController.js**
```javascript
class AppController {
    constructor() {
        this.models = {};
        this.views = {};
        this.controllers = {};
        this.currentScreen = null;
        this.router = new Router();
        this.eventBus = new EventBus();
    }

    // App Lifecycle
    initialize() { }
    initializeModels() { }
    initializeViews() { }
    initializeControllers() { }
    
    // Navigation
    navigateTo(screen, data = {}) { }
    handleBackNavigation() { }
    
    // State Management
    getGlobalState() { }
    updateGlobalState(updates) { }
    
    // Event Coordination
    setupGlobalEvents() { }
    broadcastEvent(event, data) { }
}
```

##### **2. GameController.js**
```javascript
class GameController {
    constructor(gameModel, gameBoardView, appController) {
        this.gameModel = gameModel;
        this.gameBoardView = gameBoardView;
        this.appController = appController;
        this.setupEventListeners();
    }

    // Game Flow
    startGame(gameMode, players) { }
    handlePlayerMove(cellIndex) { }
    handleGameEnd(result, winner) { }
    resetGame() { }
    
    // AI Integration
    handleAIMove() { }
    
    // Tournament Integration
    handleTournamentRound() { }
    
    // View Updates
    updateGameDisplay() { }
    updateScoreDisplay() { }
    
    // Events
    setupEventListeners() { }
    onGameStateChange(state) { }
    onGameEnd(result) { }
}
```

---

### 🔄 MVC COMMUNICATION PATTERN

#### **Event-Driven Architecture:**
```javascript
// EventBus Pattern
class EventBus {
    constructor() {
        this.events = {};
    }
    
    on(event, callback) { }
    emit(event, data) { }
    off(event, callback) { }
}

// Usage Example:
eventBus.on('game:move', (data) => {
    gameController.handlePlayerMove(data.cellIndex);
});

eventBus.on('game:end', (data) => {
    popupController.showResult(data.winner, data.type);
});
```

#### **Model-View Communication:**
```javascript
// Models notify Controllers via events
gameModel.onGameStateChange((state) => {
    gameController.updateViews(state);
});

// Controllers update Views directly
gameController.updateGameDisplay = () => {
    const state = this.gameModel.getGameState();
    this.gameBoardView.updateBoard(state.board);
    this.gameBoardView.updateScores(state.players);
};
```

---

### 🧪 MVC TESTING STRATEGY

#### **Model Testing:**
```javascript
// GameModel.test.js
describe('GameModel', () => {
    test('should detect win condition', () => {
        const game = new GameModel();
        game.board = ['X', 'X', 'X', null, null, null, null, null, null];
        expect(game.checkWinCondition()).toBe(true);
    });
    
    test('should detect draw condition', () => {
        const game = new GameModel();
        game.board = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'X'];
        expect(game.checkDrawCondition()).toBe(true);
    });
});
```

#### **Controller Testing:**
```javascript
// GameController.test.js
describe('GameController', () => {
    test('should handle player move correctly', () => {
        const mockModel = new MockGameModel();
        const mockView = new MockGameBoardView();
        const controller = new GameController(mockModel, mockView);
        
        controller.handlePlayerMove(0);
        expect(mockModel.makeMove).toHaveBeenCalledWith(0, 'X');
    });
});
```

#### **Integration Testing:**
```javascript
// integration.test.js
describe('Game Integration', () => {
    test('should complete full game flow', () => {
        const app = new AppController();
        app.initialize();
        
        // Simulate game flow
        app.navigateTo('player-setup');
        app.navigateTo('game-board');
        // Test complete game...
    });
});
```

---

### 🎯 IMPLEMENTATION ROADMAP

#### **Week 1: MVC Foundation**
- [ ] Create base MVC classes and utilities
- [ ] Implement EventBus communication system
- [ ] Set up Router for screen navigation
- [ ] Create AppController as main coordinator

#### **Week 1-2: Models Implementation**
- [ ] GameModel - core game logic and rules
- [ ] PlayerModel - player data and statistics
- [ ] StorageModel - localStorage integration
- [ ] TournamentModel - tournament management
- [ ] AIModel - computer opponent logic

#### **Week 2: Views Implementation**
- [ ] Convert existing designs to View classes
- [ ] Implement template rendering system
- [ ] Add animation controllers
- [ ] Create reusable UI components

#### **Week 2-3: Controllers Integration**
- [ ] GameController - game flow management
- [ ] MenuController - navigation logic
- [ ] SetupController - configuration screens
- [ ] PopupController - modal management

#### **Week 3: Testing & Polish**
- [ ] Unit tests for all models
- [ ] Integration tests for controllers
- [ ] UI/UX testing and refinement
- [ ] Performance optimization
- [ ] Documentation completion

---

### 🔧 MVC IMPLEMENTATION BENEFITS

#### **Code Organization:**
✅ **Clear Separation** - Logic, data, dan UI layers terpisah jelas
✅ **Modular Structure** - Easy to locate and modify specific functionality
✅ **Reusable Components** - Views dan models dapat digunakan ulang
✅ **Scalable Architecture** - Easy to add new features and game modes

#### **Development Benefits:**
✅ **Team Collaboration** - Multiple developers can work on different layers
✅ **Easy Testing** - Each component can be tested independently
✅ **Debugging** - Clear boundaries make issues easier to isolate
✅ **Code Reviews** - Smaller, focused files are easier to review

#### **Maintenance Benefits:**
✅ **Feature Addition** - New game modes require minimal existing code changes
✅ **UI Updates** - Theme changes only affect View layer
✅ **Logic Updates** - Game rule changes only affect Model layer
✅ **Bug Fixes** - Issues can be isolated to specific layers

---

### 🚀 NEXT STEPS

#### **Immediate Actions:**
1. **Create MVC base classes** - Foundation untuk semua components
2. **Implement EventBus** - Communication system antar components
3. **Convert Main Menu** - First complete MVC implementation
4. **Test integration** - Ensure MVC pattern works correctly
5. **Replicate pattern** - Apply to remaining screens

#### **Development Priority:**
1. 🔴 **High Priority:** Core game logic (GameModel, GameController)
2. 🟡 **Medium Priority:** UI components (Views, animations)
3. 🟢 **Low Priority:** Polish features (sounds, advanced animations)

**Ready untuk implementasi MVC architecture? 🎯**

Planning MVC lengkap dengan struktur yang jelas dan maintainable!
