/**
 * GAMEBOARDVIEW.JS - Core Gameplay Interface
 * Displays the game board, scores, and game controls
 */

class GameBoardView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.SCREENS.GAME_BOARD);
        this.gameState = null;
        this.players = [];
        this.gameMode = null;
        this.tournament = null;
        this.isAIGame = false;
        this.onCellClick = null;
        
        console.log('🎮 GameBoardView: Created');
    }

    /**
     * Render the game board interface
     * @param {object} data - Game setup data
     */
    render(data = {}) {
        this.gameMode = data.gameMode;
        this.players = data.players || [];
        this.tournament = data.tournament || null;
        this.isAIGame = data.gameMode === GAME_CONSTANTS.GAME_MODES.COMPUTER;

        const content = `
            <div class="game-board-container">
                <!-- Game Header -->
                <div class="game-header animate-fade-in">
                    <h2>🎮 ${this.getModeTitle()}</h2>
                    ${this.tournament ? `
                        <div class="tournament-info">
                            Round ${this.tournament.currentRound} of ${this.tournament.totalRounds}
                        </div>
                    ` : ''}
                </div>

                <!-- Turn Indicator -->
                <div class="turn-indicator animate-slide-down animate-delay-200" id="turn-indicator">
                    <div class="turn-content">
                        <div class="current-player" id="current-player">
                            ${this.getCurrentPlayerDisplay()}
                        </div>
                        <div class="turn-message" id="turn-message">
                            Your turn!
                        </div>
                    </div>
                </div>

                <!-- Game Board -->
                <div class="game-board-section animate-scale-in animate-delay-400">
                    <div class="game-grid" id="game-grid">
                        ${this.generateGameCells()}
                    </div>
                </div>

                <!-- Score Panel -->
                <div class="score-panel animate-slide-up animate-delay-600">
                    <h3>📊 Score</h3>
                    <div class="scores-container">
                        ${this.generateScoreItems()}
                    </div>
                    ${this.tournament ? `
                        <div class="tournament-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${this.getTournamentProgress()}%"></div>
                            </div>
                            <div class="progress-text">
                                Progress: ${this.tournament.currentRound - 1}/${this.tournament.totalRounds} rounds
                            </div>
                        </div>
                    ` : ''}
                </div>

                <!-- Game Controls -->
                <div class="game-controls animate-fade-in animate-delay-800">
                    <button id="hint-btn" class="btn btn-secondary" ${this.isAIGame ? '' : 'style="display:none"'}>
                        <i data-lucide="lightbulb"></i>
                        Hint
                    </button>
                    
                    <button id="new-game-btn" class="btn btn-stats">
                        <i data-lucide="refresh-cw"></i>
                        New Game
                    </button>
                    
                    <button id="quit-btn" class="btn btn-danger">
                        <i data-lucide="x-circle"></i>
                        ${this.tournament ? 'Quit Tournament' : 'Quit Game'}
                    </button>
                </div>

                <!-- Move History (collapsible) -->
                <div class="move-history animate-fade-in animate-delay-1000">
                    <button class="history-toggle" id="history-toggle">
                        <i data-lucide="clock"></i>
                        Move History
                        <i data-lucide="chevron-down"></i>
                    </button>
                    <div class="history-content hidden" id="history-content">
                        <div class="history-list" id="history-list">
                            <!-- Move history will be populated here -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.addGameBoardStyles();
    }

    /**
     * Generate game board cells
     * @returns {string} HTML for game cells
     */
    generateGameCells() {
        let cells = '';
        for (let i = 0; i < GAME_CONSTANTS.BOARD_SIZE; i++) {
            cells += `
                <div class="game-cell" 
                     data-cell-index="${i}" 
                     id="cell-${i}">
                </div>
            `;
        }
        return cells;
    }

    /**
     * Generate score items
     * @returns {string} HTML for score items
     */
    generateScoreItems() {
        if (this.isAIGame) {
            const player = this.players[0];
            return `
                <div class="score-item">
                    <div class="score-label" style="color: var(--player-x-color);">
                        <span class="player-symbol">X</span>
                        ${player.name}
                    </div>
                    <div class="score-value stat-win" id="player-score">
                        ${player.wins || 0}
                    </div>
                </div>
                <div class="score-item">
                    <div class="score-label" style="color: var(--player-o-color);">
                        <span class="player-symbol">O</span>
                        Computer
                    </div>
                    <div class="score-value stat-loss" id="ai-score">
                        ${player.losses || 0}
                    </div>
                </div>
                <div class="score-item">
                    <div class="score-label">
                        <span class="emoji">🤝</span>
                        Draws
                    </div>
                    <div class="score-value stat-draw" id="draw-score">
                        ${player.draws || 0}
                    </div>
                </div>
            `;
        } else {
            const player1 = this.players[0];
            const player2 = this.players[1];
            
            return `
                <div class="score-item">
                    <div class="score-label" style="color: var(--player-x-color);">
                        <span class="player-symbol">X</span>
                        ${player1.name}
                    </div>
                    <div class="score-value stat-win" id="player1-score">
                        ${player1.wins || 0}
                    </div>
                </div>
                <div class="score-item">
                    <div class="score-label" style="color: var(--player-o-color);">
                        <span class="player-symbol">O</span>
                        ${player2.name}
                    </div>
                    <div class="score-value stat-win" id="player2-score">
                        ${player2.wins || 0}
                    </div>
                </div>
                <div class="score-item">
                    <div class="score-label">
                        <span class="emoji">🤝</span>
                        Draws
                    </div>
                    <div class="score-value stat-draw" id="draw-score">
                        ${(player1.draws || 0)}
                    </div>
                </div>
            `;
        }
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Game cell clicks
        const cells = this.findElements('.game-cell');
        cells.forEach((cell, index) => {
            this.addEventListener(cell, 'click', () => {
                this.handleCellClick(index);
            });
            
            // Hover effects
            this.addEventListener(cell, 'mouseenter', () => {
                this.handleCellHover(index, true);
            });
            
            this.addEventListener(cell, 'mouseleave', () => {
                this.handleCellHover(index, false);
            });
        });

        // Control buttons
        this.addEventListener(
            this.findElement('#new-game-btn'), 
            'click', 
            () => this.handleNewGame()
        );

        this.addEventListener(
            this.findElement('#quit-btn'), 
            'click', 
            () => this.handleQuitGame()
        );

        if (this.isAIGame) {
            this.addEventListener(
                this.findElement('#hint-btn'), 
                'click', 
                () => this.handleHintRequest()
            );
        }

        // Move history toggle
        this.addEventListener(
            this.findElement('#history-toggle'), 
            'click', 
            () => this.toggleMoveHistory()
        );

        // Subscribe to game events
        this.subscribe(GAME_CONSTANTS.EVENTS.MOVE_MADE, (data) => {
            this.updateBoard(data.gameState);
            this.updateMoveHistory(data);
        });

        this.subscribe(GAME_CONSTANTS.EVENTS.TURN_CHANGED, (data) => {
            this.updateTurnIndicator(data.currentPlayer);
        });

        this.subscribe(GAME_CONSTANTS.EVENTS.GAME_ENDED, (data) => {
            this.handleGameEnd(data);
        });
    }

    /**
     * Handle cell click
     * @param {number} cellIndex - Clicked cell index
     */
    handleCellClick(cellIndex) {
        console.log(`🎮 GameBoardView: Cell ${cellIndex} clicked`);
        
        const cell = this.findElement(`#cell-${cellIndex}`);
        
        // Add immediate visual feedback
        if (cell && this.gameState && this.gameState.board[cellIndex] === null) {
            // Add click effect
            Animator.createParticleBurst(cell, {
                count: 8,
                colors: [this.gameState.currentPlayer === 'X' ? '#EF4444' : '#3B82F6'],
                size: 3,
                velocity: 30
            });
            
            // Add button press animation
            cell.classList.add('btn-press');
            setTimeout(() => cell.classList.remove('btn-press'), 100);
        }
        
        // Emit cell click event for controller to handle
        eventBus.emit('game:cell-clicked', {
            cellIndex,
            timestamp: Date.now()
        });
    }

    /**
     * Handle cell hover
     * @param {number} cellIndex - Hovered cell index
     * @param {boolean} isEntering - Whether mouse is entering
     */
    handleCellHover(cellIndex, isEntering) {
        const cell = this.findElement(`#cell-${cellIndex}`);
        
        if (isEntering && this.gameState && this.gameState.board[cellIndex] === null) {
            cell.classList.add('cell-hover');
            // Show preview of current player's symbol
            const preview = document.createElement('div');
            preview.className = `cell-preview ${this.gameState.currentPlayer.toLowerCase()}`;
            preview.textContent = this.gameState.currentPlayer;
            cell.appendChild(preview);
        } else {
            cell.classList.remove('cell-hover');
            const preview = cell.querySelector('.cell-preview');
            if (preview) {
                preview.remove();
            }
        }
    }

    /**
     * Update board display
     * @param {object} gameState - Current game state
     */
    updateBoard(gameState) {
        this.gameState = gameState;
        
        // First, reset all cells to ensure clean state
        for (let i = 0; i < GAME_CONSTANTS.BOARD_SIZE; i++) {
            const cell = this.findElement(`#cell-${i}`);
            if (cell) {
                cell.textContent = '';
                cell.className = 'game-cell';
                cell.classList.remove('disabled', 'winning', 'x', 'o');
                cell.style.animation = '';
                delete cell.dataset.animated;
            }
        }
        
        // Then update with current game state
        gameState.board.forEach((symbol, index) => {
            const cell = this.findElement(`#cell-${index}`);
            if (cell && symbol) {
                // Check if this is a new move
                const wasEmpty = !cell.textContent;
                
                cell.textContent = symbol;
                cell.className = `game-cell ${symbol.toLowerCase()}`;
                
                // Enhanced move animation for new moves
                if (wasEmpty && !cell.dataset.animated) {
                    cell.dataset.animated = 'true';
                    this.animateNewMove(cell, symbol, index);
                }
            }
        });

        // Update turn indicator with animation
        this.updateTurnIndicator(gameState.currentPlayer);
    }

    /**
     * Animate new move with enhanced effects
     * @param {HTMLElement} cell - Cell element
     * @param {string} symbol - Player symbol
     * @param {number} index - Cell index
     */
    async animateNewMove(cell, symbol, index) {
        // Add move celebration class
        cell.classList.add('move-celebration');
        
        // Create sparkle effect around the cell
        Animator.createSparkles(cell, 6, 1000);
        
        // Add elastic bounce
        await Animator.elasticBounce(cell, 0.2, 400);
        
        // Remove celebration class
        setTimeout(() => {
            cell.classList.remove('move-celebration');
        }, 1000);
        
        // Add glow effect for player color
        const glowColor = symbol === 'X' ? '#EF4444' : '#3B82F6';
        cell.style.boxShadow = `0 0 15px ${glowColor}`;
        
        setTimeout(() => {
            cell.style.boxShadow = '';
        }, 800);
    }

    /**
     * Update turn indicator
     * @param {string} currentPlayer - Current player symbol
     */
    updateTurnIndicator(currentPlayer) {
        const indicator = this.findElement('#turn-indicator');
        const playerDisplay = this.findElement('#current-player');
        const messageDisplay = this.findElement('#turn-message');
        
        if (!indicator || !playerDisplay || !messageDisplay) return;

        // Update classes
        indicator.className = `turn-indicator player-${currentPlayer.toLowerCase()}`;
        
        // Update content
        playerDisplay.innerHTML = this.getPlayerDisplayName(currentPlayer);
        
        if (this.isAIGame && currentPlayer === 'O') {
            messageDisplay.textContent = 'AI is thinking...';
            messageDisplay.classList.add('loading-dots');
        } else {
            messageDisplay.textContent = 'Your turn!';
            messageDisplay.classList.remove('loading-dots');
        }

        // Animate turn change
        Animator.pulse(indicator);
    }

    /**
     * Get player display name
     * @param {string} symbol - Player symbol
     * @returns {string} Formatted player name
     */
    getPlayerDisplayName(symbol) {
        if (this.isAIGame) {
            return symbol === 'X' ? 
                `<span style="color: var(--player-x-color);">${this.players[0].name}</span>` :
                `<span style="color: var(--player-o-color);">Computer</span>`;
        } else {
            const player = this.players.find(p => p.symbol === symbol);
            const color = symbol === 'X' ? 'var(--player-x-color)' : 'var(--player-o-color)';
            return `<span style="color: ${color};">${player ? player.name : `Player ${symbol}`}</span>`;
        }
    }

    /**
     * Handle game end
     * @param {object} data - Game end data
     */
    async handleGameEnd(data) {
        console.log('🎮 GameBoardView: Game ended', data);

        // Disable all cells
        const cells = this.findElements('.game-cell');
        cells.forEach(cell => {
            cell.classList.add('disabled');
        });

        // Highlight winning pattern if exists
        if (data.winningPattern) {
            await this.highlightWinningPattern(data.winningPattern);
        }

        // Update turn indicator for game end
        const indicator = this.findElement('#turn-indicator');
        const messageDisplay = this.findElement('#turn-message');
        
        if (data.winner) {
            const winnerName = this.getPlayerDisplayName(data.winner);
            messageDisplay.innerHTML = `${winnerName} Wins! 🎉`;
            indicator.classList.add('winner');
        } else {
            messageDisplay.textContent = "It's a Draw! 🤝";
            indicator.classList.add('draw');
        }

        // Popup will be shown by AppController, no need to show here
    }

    /**
     * Highlight winning pattern
     * @param {Array} pattern - Winning cell indices
     */
    async highlightWinningPattern(pattern) {
        // Create dramatic winning animation sequence
        
        // Phase 1: Highlight winning cells with staggered animation
        for (let i = 0; i < pattern.length; i++) {
            const cellIndex = pattern[i];
            const cell = this.findElement(`#cell-${cellIndex}`);
            
            if (cell) {
                setTimeout(() => {
                    cell.classList.add('winning-cell');
                    
                    // Enhanced winning animation
                    cell.style.animation = 'winning-celebration 1s ease-out';
                    
                    // Create burst effect from winning cell
                    Animator.createParticleBurst(cell, {
                        count: 12,
                        colors: ['#FFE259', '#FFA751', '#F59E0B'],
                        size: 6,
                        velocity: 60
                    });
                    
                    // Create sparkles
                    Animator.createSparkles(cell, 8, 1500);
                    
                }, i * 200);
            }
        }
        
        // Phase 2: Create connecting line effect
        setTimeout(() => {
            this.createWinningLineEffect(pattern);
        }, pattern.length * 200 + 300);
        
        // Phase 3: Board-wide celebration
        setTimeout(() => {
            this.createBoardCelebration();
        }, pattern.length * 200 + 800);

        return this.delay(pattern.length * 200 + 1500);
    }

    /**
     * Create winning line effect
     * @param {Array} pattern - Winning pattern
     */
    createWinningLineEffect(pattern) {
        const line = document.createElement('div');
        line.className = 'winning-line';
        
        // Calculate line position and rotation
        const lineStyle = this.calculateWinningLineStyle(pattern);
        
        line.style.cssText = `
            position: absolute;
            background: linear-gradient(90deg, transparent, #FFE259, transparent);
            height: 4px;
            z-index: 100;
            border-radius: 2px;
            animation: winning-line-draw 0.8s ease-out;
            ${lineStyle}
        `;
        
        const gameGrid = this.findElement('.game-grid');
        if (gameGrid) {
            gameGrid.appendChild(line);
            
            // Remove line after animation
            setTimeout(() => {
                line.remove();
            }, 2000);
        }
    }

    /**
     * Calculate winning line style
     * @param {Array} pattern - Winning pattern
     * @returns {string} CSS style for line
     */
    calculateWinningLineStyle(pattern) {
        const [a, b, c] = pattern;
        
        // Horizontal lines
        if (a === 0 && b === 1 && c === 2) return 'top: 16.6%; left: 0; right: 0;'; // Top row
        if (a === 3 && b === 4 && c === 5) return 'top: 50%; left: 0; right: 0;'; // Middle row  
        if (a === 6 && b === 7 && c === 8) return 'top: 83.3%; left: 0; right: 0;'; // Bottom row
        
        // Vertical lines
        if (a === 0 && b === 3 && c === 6) return 'left: 16.6%; top: 0; bottom: 0; width: 4px; height: auto;'; // Left column
        if (a === 1 && b === 4 && c === 7) return 'left: 50%; top: 0; bottom: 0; width: 4px; height: auto;'; // Middle column
        if (a === 2 && b === 5 && c === 8) return 'left: 83.3%; top: 0; bottom: 0; width: 4px; height: auto;'; // Right column
        
        // Diagonal lines
        if (a === 0 && b === 4 && c === 8) return 'top: 0; left: 0; right: 0; bottom: 0; transform: rotate(45deg); width: 141%;'; // Main diagonal
        if (a === 2 && b === 4 && c === 6) return 'top: 0; left: 0; right: 0; bottom: 0; transform: rotate(-45deg); width: 141%;'; // Anti diagonal
        
        return 'display: none;'; // Fallback
    }

    /**
     * Create board-wide celebration
     */
    createBoardCelebration() {
        const gameGrid = this.findElement('.game-grid');
        if (!gameGrid) return;
        
        // Add celebration class to entire board
        gameGrid.classList.add('board-celebration');
        
        // Create confetti burst from center
        const centerCell = this.findElement('#cell-4');
        if (centerCell) {
            Animator.createConfetti(document.body, 40, ['#FFE259', '#FF6B6B', '#4ECDC4', '#A8EDEA'], {
                spread: 120,
                duration: 4000,
                stagger: 30
            });
        }
        
        // Create fireworks at random positions
        setTimeout(() => Animator.createFireworks(20, 25), 300);
        setTimeout(() => Animator.createFireworks(80, 30), 600);
        setTimeout(() => Animator.createFireworks(50, 20), 900);
        
        // Remove celebration class
        setTimeout(() => {
            gameGrid.classList.remove('board-celebration');
        }, 2000);
    }

    /**
     * Update move history
     * @param {object} moveData - Move data
     */
    updateMoveHistory(moveData) {
        const historyList = this.findElement('#history-list');
        if (!historyList) return;

        const moveElement = document.createElement('div');
        moveElement.className = 'history-move';
        moveElement.innerHTML = `
            <div class="move-info">
                <span class="move-number">#${moveData.gameState.moveCount}</span>
                <span class="move-player ${moveData.player.toLowerCase()}">${moveData.player}</span>
                <span class="move-position">Cell ${moveData.cellIndex + 1}</span>
            </div>
            <div class="move-time">${new Date().toLocaleTimeString()}</div>
        `;

        historyList.appendChild(moveElement);
        
        // Auto-scroll to bottom
        historyList.scrollTop = historyList.scrollHeight;
        
        // Animate new move
        Animator.slideIn(moveElement, 'left');
    }

    /**
     * Toggle move history visibility
     */
    toggleMoveHistory() {
        const content = this.findElement('#history-content');
        const toggle = this.findElement('#history-toggle');
        const chevron = toggle.querySelector('[data-lucide="chevron-down"]');
        
        if (content.classList.contains('hidden')) {
            content.classList.remove('hidden');
            chevron.style.transform = 'rotate(180deg)';
            Animator.slideIn(content, 'down');
        } else {
            content.classList.add('hidden');
            chevron.style.transform = 'rotate(0deg)';
        }
    }

    /**
     * Handle new game request
     */
    handleNewGame() {
        console.log('🎮 GameBoardView: New game requested');
        
        if (this.tournament && !this.tournament.isComplete) {
            // Show confirmation for tournament
            if (confirm('Start a new round? Current game will be counted as a draw.')) {
                eventBus.emit('game:new-game-requested', { 
                    mode: this.gameMode,
                    fromTournament: true 
                });
            }
        } else {
            eventBus.emit('game:new-game-requested', { 
                mode: this.gameMode 
            });
        }
    }

    /**
     * Handle quit game
     */
    handleQuitGame() {
        const message = this.tournament ? 
            'Quit tournament? All progress will be saved.' :
            'Quit game and return to main menu?';
            
        if (confirm(message)) {
            console.log('🎮 GameBoardView: Game quit requested');
            
            eventBus.emit('game:quit-requested', {
                mode: this.gameMode,
                tournament: this.tournament
            });
            
            router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
        }
    }

    /**
     * Handle hint request (AI games only)
     */
    async handleHintRequest() {
        if (!this.isAIGame || !this.gameState) return;

        console.log('🎮 GameBoardView: Hint requested');
        
        // Emit hint request event
        eventBus.emit('game:hint-requested', {
            board: this.gameState.board,
            currentPlayer: this.gameState.currentPlayer
        });
    }

    /**
     * Show hint on board
     * @param {object} hint - Hint data
     */
    showHint(hint) {
        const cell = this.findElement(`#cell-${hint.move}`);
        if (!cell) return;

        // Clear any existing hints
        this.clearHints();

        // Create enhanced hint indicator
        const hintIndicator = document.createElement('div');
        hintIndicator.className = 'hint-indicator';
        hintIndicator.innerHTML = `
            <div class="hint-pulse">💡</div>
            <div class="hint-tooltip">
                <div class="hint-main">${hint.reason}</div>
                <div class="hint-confidence">Confidence: ${hint.confidence}%</div>
                ${hint.analysis ? `
                    <div class="hint-analysis">
                        ${hint.analysis.isWinning ? '🏆 Winning move!' : ''}
                        ${hint.analysis.isBlocking ? '🛡️ Blocks opponent' : ''}
                        ${hint.analysis.isCenter ? '🎯 Center control' : ''}
                        ${hint.analysis.isCorner ? '📐 Corner position' : ''}
                    </div>
                ` : ''}
                ${hint.advice ? `<div class="hint-advice">${hint.advice}</div>` : ''}
            </div>
        `;

        cell.appendChild(hintIndicator);
        
        // Animate hint
        Animator.pulse(cell);
        
        // Show alternative moves if available
        if (hint.alternatives && hint.alternatives.length > 0) {
            this.showAlternativeHints(hint.alternatives);
        }
        
        // Remove hint after 5 seconds
        this.hintTimeout = setTimeout(() => {
            this.clearHints();
        }, 5000);
    }

    /**
     * Show alternative move hints
     * @param {Array} alternatives - Alternative moves
     */
    showAlternativeHints(alternatives) {
        alternatives.forEach((alt, index) => {
            const cell = this.findElement(`#cell-${alt.move}`);
            if (cell) {
                const altHint = document.createElement('div');
                altHint.className = 'alternative-hint';
                altHint.innerHTML = `
                    <div class="alt-indicator">${index + 2}</div>
                    <div class="alt-tooltip">${alt.reason}</div>
                `;
                
                cell.appendChild(altHint);
            }
        });
    }

    /**
     * Clear all hints from board
     */
    clearHints() {
        const hints = this.findElements('.hint-indicator, .alternative-hint');
        hints.forEach(hint => hint.remove());
        
        if (this.hintTimeout) {
            clearTimeout(this.hintTimeout);
            this.hintTimeout = null;
        }
    }

    /**
     * Get mode title
     * @returns {string} Mode title
     */
    getModeTitle() {
        const titles = {
            [GAME_CONSTANTS.GAME_MODES.QUICK]: 'Quick Game',
            [GAME_CONSTANTS.GAME_MODES.TOURNAMENT]: 'Tournament',
            [GAME_CONSTANTS.GAME_MODES.COMPUTER]: 'vs Computer'
        };
        return titles[this.gameMode] || 'Game';
    }

    /**
     * Get current player display
     * @returns {string} Current player display
     */
    getCurrentPlayerDisplay() {
        if (!this.gameState) {
            return '<span style="color: var(--player-x-color);">X</span>';
        }
        return this.getPlayerDisplayName(this.gameState.currentPlayer);
    }

    /**
     * Get tournament progress
     * @returns {number} Progress percentage
     */
    getTournamentProgress() {
        if (!this.tournament) return 0;
        return ((this.tournament.currentRound - 1) / this.tournament.totalRounds) * 100;
    }

    /**
     * Reset board for new game
     */
    resetBoard() {
        const cells = this.findElements('.game-cell');
        cells.forEach((cell, index) => {
            cell.textContent = '';
            cell.className = 'game-cell';
            cell.classList.remove('disabled', 'winning-cell');
            delete cell.dataset.animated;
        });

        // Clear move history
        const historyList = this.findElement('#history-list');
        if (historyList) {
            historyList.innerHTML = '';
        }

        // Reset turn indicator
        const indicator = this.findElement('#turn-indicator');
        if (indicator) {
            indicator.classList.remove('winner', 'draw');
        }

        console.log('🎮 GameBoardView: Board reset for new game');
    }

    /**
     * Update scores display
     * @param {Array} players - Updated player data
     */
    updateScores(players) {
        this.players = players;
        
        if (this.isAIGame) {
            const player = players[0];
            this.animateScoreUpdate('player-score', player.wins || 0);
            this.animateScoreUpdate('ai-score', player.losses || 0);
            this.animateScoreUpdate('draw-score', player.draws || 0);
        } else {
            const player1 = players[0];
            const player2 = players[1];
            this.animateScoreUpdate('player1-score', player1.wins || 0);
            this.animateScoreUpdate('player2-score', player2.wins || 0);
            this.animateScoreUpdate('draw-score', player1.draws || 0);
        }

        // Enhanced score panel animation
        this.animateScorePanel();
    }

    /**
     * Animate individual score update
     * @param {string} elementId - Score element ID
     * @param {number} newValue - New score value
     */
    async animateScoreUpdate(elementId, newValue) {
        const element = this.findElement(`#${elementId}`);
        if (!element) return;
        
        const currentValue = parseInt(element.textContent) || 0;
        
        if (newValue !== currentValue) {
            // Add glow effect for score increase
            if (newValue > currentValue) {
                element.style.boxShadow = '0 0 20px var(--accent-color)';
                element.style.color = 'var(--accent-color)';
                
                // Create celebration burst
                Animator.createParticleBurst(element, {
                    count: 6,
                    colors: ['#10B981', '#22C55E'],
                    size: 4,
                    velocity: 40
                });
                
                // Animate number counting
                await Animator.animateNumber(element, currentValue, newValue, 500);
                
                // Remove effects
                setTimeout(() => {
                    element.style.boxShadow = '';
                    element.style.color = '';
                }, 1000);
            } else {
                // Simple update for no change
                element.textContent = newValue;
            }
            
            // Add elastic bounce
            await Animator.elasticBounce(element, 0.15, 300);
        }
    }

    /**
     * Animate entire score panel
     */
    animateScorePanel() {
        const scorePanel = this.findElement('.score-panel');
        if (!scorePanel) return;
        
        // Add subtle glow to entire panel
        scorePanel.style.boxShadow = '0 0 30px rgba(16, 185, 129, 0.3)';
        scorePanel.style.transform = 'scale(1.02)';
        
        // Create wave animation across score items
        const scoreItems = this.findElements('.score-item');
        Animator.createWaveAnimation(scoreItems, 'animate-pulse', 100, 400);
        
        // Remove effects
        setTimeout(() => {
            scorePanel.style.boxShadow = '';
            scorePanel.style.transform = '';
        }, 1500);
    }

    /**
     * Add game board specific styles
     */
    addGameBoardStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .game-board-container {
                max-width: 600px;
                width: 100%;
                padding: var(--spacing-lg);
                display: flex;
                flex-direction: column;
                align-items: center;
            }
            
            .game-header {
                text-align: center;
                margin-bottom: var(--spacing-lg);
            }
            
            .game-header h2 {
                margin-bottom: var(--spacing-xs);
            }
            
            .tournament-info {
                color: var(--celebration-color);
                font-weight: 600;
                font-size: 1.1rem;
            }
            
            .turn-indicator {
                background: var(--bg-glass);
                backdrop-filter: blur(15px);
                border: 2px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-lg);
                padding: var(--spacing-md);
                margin-bottom: var(--spacing-lg);
                min-width: 250px;
                text-align: center;
                transition: all var(--transition-normal);
            }
            
            .turn-indicator.player-x {
                border-color: var(--player-x-color);
                background: var(--player-x-bg);
            }
            
            .turn-indicator.player-o {
                border-color: var(--player-o-color);
                background: var(--player-o-bg);
            }
            
            .turn-indicator.winner {
                border-color: var(--accent-color);
                background: rgba(16, 185, 129, 0.2);
                animation: glow 1s ease-in-out infinite;
            }
            
            .turn-indicator.draw {
                border-color: var(--stat-draw-color);
                background: rgba(107, 114, 128, 0.2);
            }
            
            .current-player {
                font-size: 1.3rem;
                font-weight: 600;
                margin-bottom: var(--spacing-xs);
            }
            
            .turn-message {
                font-size: 1rem;
                color: rgba(255, 255, 255, 0.8);
            }
            
            .game-board-section {
                margin-bottom: var(--spacing-lg);
            }
            
            .game-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 6px;
                background: var(--grid-line-color);
                border-radius: var(--radius-lg);
                padding: 12px;
                box-shadow: var(--shadow-card);
            }
            
            .game-cell {
                background: var(--bg-card);
                aspect-ratio: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 3rem;
                font-weight: 700;
                border-radius: var(--radius-sm);
                cursor: pointer;
                transition: all var(--transition-fast);
                user-select: none;
                position: relative;
                min-height: 100px;
            }
            
            .game-cell:hover {
                background: var(--grid-hover-color);
                transform: scale(1.05);
            }
            
            .game-cell.x {
                color: var(--player-x-color);
            }
            
            .game-cell.o {
                color: var(--player-o-color);
            }
            
            .game-cell.disabled {
                cursor: not-allowed;
                opacity: 0.8;
            }
            
            .game-cell.disabled:hover {
                background: var(--bg-card);
                transform: none;
            }
            
            .game-cell.winning-cell {
                background: var(--winning-line-color) !important;
                color: var(--text-white) !important;
                animation: winningCell 1s ease-out;
            }
            
            .cell-preview {
                opacity: 0.3;
                pointer-events: none;
            }
            
            .cell-hover {
                background: var(--grid-hover-color) !important;
            }
            
            .hint-indicator {
                position: absolute;
                top: -10px;
                right: -10px;
                z-index: 10;
            }
            
            .hint-pulse {
                animation: pulse 1s ease-in-out infinite;
                font-size: 1.2rem;
            }
            
            .hint-tooltip {
                position: absolute;
                background: rgba(0, 0, 0, 0.95);
                color: white;
                padding: 12px;
                border-radius: 8px;
                font-size: 0.8rem;
                min-width: 200px;
                top: -60px;
                right: -100px;
                opacity: 0;
                animation: fadeIn 0.3s ease-out 0.5s forwards;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            }
            
            .hint-main {
                font-weight: 600;
                margin-bottom: 4px;
                color: var(--accent-color);
            }
            
            .hint-confidence {
                font-size: 0.7rem;
                color: rgba(255, 255, 255, 0.7);
                margin-bottom: 6px;
            }
            
            .hint-analysis {
                font-size: 0.7rem;
                margin-bottom: 6px;
                line-height: 1.3;
            }
            
            .hint-advice {
                font-size: 0.75rem;
                font-style: italic;
                color: var(--warning-color);
                border-top: 1px solid rgba(255, 255, 255, 0.2);
                padding-top: 6px;
            }
            
            .alternative-hint {
                position: absolute;
                top: -5px;
                left: -5px;
                z-index: 5;
            }
            
            .alt-indicator {
                background: var(--warning-color);
                color: white;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.7rem;
                font-weight: 600;
                animation: pulse 2s ease-in-out infinite;
            }
            
            .alt-tooltip {
                position: absolute;
                background: rgba(245, 158, 11, 0.9);
                color: white;
                padding: 6px 8px;
                border-radius: 6px;
                font-size: 0.7rem;
                white-space: nowrap;
                top: -30px;
                left: -40px;
                opacity: 0;
                animation: fadeIn 0.3s ease-out 1s forwards;
            }
            
            .ai-target {
                background: var(--player-o-bg) !important;
                border: 2px solid var(--player-o-color) !important;
                animation: aiTargeting 0.5s ease-in-out;
            }
            
            .ai-avatar.thinking {
                animation: thinking 1s ease-in-out infinite;
            }
            
            .error-cell {
                background: rgba(239, 68, 68, 0.2) !important;
                border: 2px solid var(--danger-color) !important;
            }
            
            @keyframes aiTargeting {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); box-shadow: 0 0 15px var(--player-o-color); }
            }
            
            @keyframes thinking {
                0%, 100% { transform: rotate(0deg); }
                25% { transform: rotate(-5deg); }
                75% { transform: rotate(5deg); }
            }
            
            .board-celebration {
                animation: board-pulse 1s ease-in-out;
                filter: brightness(1.2);
            }
            
            @keyframes board-pulse {
                0%, 100% {
                    transform: scale(1);
                    filter: brightness(1);
                }
                50% {
                    transform: scale(1.05);
                    filter: brightness(1.3) saturate(1.2);
                }
            }
            
            @keyframes winning-line-draw {
                0% {
                    width: 0;
                    opacity: 0;
                }
                50% {
                    opacity: 1;
                }
                100% {
                    width: 100%;
                    opacity: 0.8;
                }
            }
            
            .move-celebration {
                animation: move-celebration 0.6s ease-out;
            }
            
            .score-item.updated {
                animation: score-update 0.5s ease-out;
            }
            
            @keyframes score-update {
                0% {
                    transform: scale(1);
                    background: rgba(255, 255, 255, 0.05);
                }
                50% {
                    transform: scale(1.1);
                    background: rgba(16, 185, 129, 0.3);
                }
                100% {
                    transform: scale(1);
                    background: rgba(255, 255, 255, 0.05);
                }
            }
            
            .score-panel {
                background: var(--bg-glass);
                backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-lg);
                padding: var(--spacing-lg);
                margin-bottom: var(--spacing-lg);
                min-width: 300px;
            }
            
            .score-panel h3 {
                text-align: center;
                margin-bottom: var(--spacing-md);
            }
            
            .scores-container {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-sm);
            }
            
            .score-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: var(--spacing-sm);
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-sm);
                transition: all var(--transition-fast);
            }
            
            .score-item:hover {
                background: rgba(255, 255, 255, 0.1);
                transform: scale(1.02);
            }
            
            .score-label {
                display: flex;
                align-items: center;
                gap: var(--spacing-xs);
                font-weight: 500;
            }
            
            .player-symbol {
                font-weight: 700;
                font-size: 1.1rem;
            }
            
            .score-value {
                font-size: 1.5rem;
                font-weight: 700;
            }
            
            .tournament-progress {
                margin-top: var(--spacing-md);
                padding-top: var(--spacing-md);
                border-top: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            .progress-text {
                text-align: center;
                color: rgba(255, 255, 255, 0.8);
                font-size: 0.9rem;
                margin-top: var(--spacing-xs);
            }
            
            .game-controls {
                display: flex;
                gap: var(--spacing-sm);
                flex-wrap: wrap;
                justify-content: center;
                margin-bottom: var(--spacing-lg);
            }
            
            .move-history {
                width: 100%;
                max-width: 400px;
            }
            
            .history-toggle {
                width: 100%;
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-sm);
                padding: var(--spacing-sm);
                color: rgba(255, 255, 255, 0.9);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: space-between;
                transition: all var(--transition-fast);
            }
            
            .history-toggle:hover {
                background: rgba(255, 255, 255, 0.15);
            }
            
            .history-content {
                margin-top: var(--spacing-sm);
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-sm);
                max-height: 200px;
                overflow-y: auto;
            }
            
            .history-list {
                padding: var(--spacing-sm);
            }
            
            .history-move {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: var(--spacing-xs);
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                font-size: 0.9rem;
            }
            
            .history-move:last-child {
                border-bottom: none;
            }
            
            .move-info {
                display: flex;
                gap: var(--spacing-sm);
                align-items: center;
            }
            
            .move-number {
                color: rgba(255, 255, 255, 0.6);
                font-size: 0.8rem;
            }
            
            .move-player.x {
                color: var(--player-x-color);
                font-weight: 600;
            }
            
            .move-player.o {
                color: var(--player-o-color);
                font-weight: 600;
            }
            
            .move-time {
                color: rgba(255, 255, 255, 0.5);
                font-size: 0.75rem;
            }
            
            /* Mobile Responsive */
            @media (max-width: 768px) {
                .game-board-container {
                    padding: var(--spacing-md);
                }
                
                .game-grid {
                    max-width: 300px;
                    gap: 4px;
                    padding: 8px;
                }
                
                .game-cell {
                    font-size: 2rem;
                    min-height: 80px;
                }
                
                .game-controls {
                    flex-direction: column;
                    width: 100%;
                }
                
                .game-controls .btn {
                    width: 100%;
                }
                
                .score-panel {
                    min-width: auto;
                    width: 100%;
                }
            }
            
            @media (max-width: 480px) {
                .game-cell {
                    font-size: 1.5rem;
                    min-height: 70px;
                }
                
                .turn-indicator {
                    min-width: auto;
                    width: 100%;
                }
            }
        `;
        
        if (!document.getElementById('game-board-styles')) {
            style.id = 'game-board-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Setup event handlers for game board
     */
    setupEventHandlers() {
        // Listen for hint responses
        this.subscribe('game:hint-response', (data) => {
            this.showHint(data.hint);
        });

        // Listen for game state updates
        this.subscribe('game:state-updated', (data) => {
            this.updateBoard(data.gameState);
        });

        // Listen for score updates
        this.subscribe('game:scores-updated', (data) => {
            this.updateScores(data.players);
        });
    }

    /**
     * Override show method
     */
    async show(data = {}) {
        await super.show(data);
        this.setupEventHandlers();
        
        // Setup keyboard shortcuts
        this.addEventListener(document, 'keydown', (event) => {
            if (this.isVisible) {
                this.handleKeyboardShortcuts(event);
            }
        });
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        // Number keys 1-9 for cell selection
        if (event.key >= '1' && event.key <= '9') {
            const cellIndex = parseInt(event.key) - 1;
            this.handleCellClick(cellIndex);
        } else if (event.key === 'n') {
            // 'N' for new game
            this.handleNewGame();
        } else if (event.key === 'h' && this.isAIGame) {
            // 'H' for hint
            this.handleHintRequest();
        } else if (event.key === 'Escape') {
            // Escape to quit
            this.handleQuitGame();
        }
    }

    /**
     * Get current view state
     * @returns {object} Current view state
     */
    getViewState() {
        return {
            gameState: this.gameState,
            players: this.players,
            gameMode: this.gameMode,
            tournament: this.tournament,
            isAIGame: this.isAIGame
        };
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            viewState: this.getViewState(),
            cellStates: Array.from(this.findElements('.game-cell')).map((cell, index) => ({
                index,
                content: cell.textContent,
                classes: Array.from(cell.classList),
                isDisabled: cell.classList.contains('disabled')
            }))
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameBoardView;
} else {
    window.GameBoardView = GameBoardView;
}
