/**
 * GAMEMODEL.JS - Core Tic Tac Toe Game Logic
 * Manages game state, rules, and win detection
 */

class GameModel {
    constructor() {
        this.reset();
        this.setupEventHandlers();
        
        console.log('🎮 GameModel: Initialized');
    }

    /**
     * Reset game to initial state
     */
    reset() {
        this.board = Array(GAME_CONSTANTS.BOARD_SIZE).fill(null);
        this.currentPlayer = GAME_CONSTANTS.PLAYER_SYMBOLS.X;
        this.gameStatus = GAME_CONSTANTS.GAME_STATUS.PLAYING;
        this.winner = null;
        this.winningPattern = null;
        this.moveHistory = [];
        this.moveCount = 0;
        this.gameStartTime = Date.now();
        this.gameEndTime = null;
        
        this.emitGameStateChange();
        console.log('🎮 GameModel: Game reset');
    }

    /**
     * Make a move on the board
     * @param {number} cellIndex - Index of cell to play (0-8)
     * @param {string} player - Player symbol ('X' or 'O')
     * @returns {object} Move result
     */
    makeMove(cellIndex, player = null) {
        // Use current player if not specified
        if (!player) {
            player = this.currentPlayer;
        }

        // Validate move
        const validation = this.validateMove(cellIndex, player);
        if (!validation.isValid) {
            return {
                success: false,
                error: validation.error,
                gameState: this.getGameState()
            };
        }

        // Make the move
        this.board[cellIndex] = player;
        this.moveCount++;
        
        // Add to move history
        this.moveHistory.push({
            cellIndex,
            player,
            timestamp: Date.now(),
            moveNumber: this.moveCount
        });

        // Check for win condition
        if (this.checkWinCondition()) {
            this.gameStatus = GAME_CONSTANTS.GAME_STATUS.WON;
            this.winner = player;
            this.gameEndTime = Date.now();
            
            console.log(`🎮 GameModel: Player ${player} wins!`, this.winningPattern);
            
            // Emit game end event
            eventBus.emit(GAME_CONSTANTS.EVENTS.GAME_ENDED, {
                winner: this.winner,
                winningPattern: this.winningPattern,
                gameState: this.getGameState(),
                gameType: 'win'
            });
            
        } else if (this.checkDrawCondition()) {
            this.gameStatus = GAME_CONSTANTS.GAME_STATUS.DRAW;
            this.gameEndTime = Date.now();
            
            console.log('🎮 GameModel: Game ended in draw');
            
            // Emit game end event
            eventBus.emit(GAME_CONSTANTS.EVENTS.GAME_ENDED, {
                winner: null,
                gameState: this.getGameState(),
                gameType: 'draw'
            });
            
        } else {
            // Switch to next player
            this.switchPlayer();
        }

        // Emit move made event
        eventBus.emit(GAME_CONSTANTS.EVENTS.MOVE_MADE, {
            cellIndex,
            player,
            gameState: this.getGameState()
        });

        // Emit game state change
        this.emitGameStateChange();

        return {
            success: true,
            gameState: this.getGameState(),
            isGameEnd: this.isGameEnded(),
            winner: this.winner,
            winningPattern: this.winningPattern
        };
    }

    /**
     * Validate if a move is legal
     * @param {number} cellIndex - Cell index to validate
     * @param {string} player - Player making the move
     * @returns {object} Validation result
     */
    validateMove(cellIndex, player) {
        // Check if game is still active
        if (this.gameStatus !== GAME_CONSTANTS.GAME_STATUS.PLAYING) {
            return {
                isValid: false,
                error: 'Game has already ended'
            };
        }

        // Validate cell index
        const cellValidation = Validator.validateCellIndex(cellIndex);
        if (!cellValidation.isValid) {
            return {
                isValid: false,
                error: cellValidation.errors[0]
            };
        }

        // Check if cell is empty
        if (this.board[cellIndex] !== null) {
            return {
                isValid: false,
                error: GAME_CONSTANTS.ERRORS.INVALID_MOVE
            };
        }

        // Check if it's the player's turn
        if (player !== this.currentPlayer) {
            return {
                isValid: false,
                error: `It's ${this.currentPlayer}'s turn`
            };
        }

        return {
            isValid: true,
            error: null
        };
    }

    /**
     * Check if current board state has a winner
     * @returns {boolean} True if there's a winner
     */
    checkWinCondition() {
        for (const pattern of GAME_CONSTANTS.WINNING_PATTERNS) {
            const [a, b, c] = pattern;
            
            if (this.board[a] && 
                this.board[a] === this.board[b] && 
                this.board[a] === this.board[c]) {
                
                this.winningPattern = pattern;
                return true;
            }
        }
        
        this.winningPattern = null;
        return false;
    }

    /**
     * Check if game is a draw (board full, no winner)
     * @returns {boolean} True if game is a draw
     */
    checkDrawCondition() {
        // Game is draw if board is full and no winner
        return this.moveCount === GAME_CONSTANTS.BOARD_SIZE && !this.checkWinCondition();
    }

    /**
     * Switch to the next player
     */
    switchPlayer() {
        this.currentPlayer = this.currentPlayer === GAME_CONSTANTS.PLAYER_SYMBOLS.X 
            ? GAME_CONSTANTS.PLAYER_SYMBOLS.O 
            : GAME_CONSTANTS.PLAYER_SYMBOLS.X;
            
        // Emit turn change event
        eventBus.emit(GAME_CONSTANTS.EVENTS.TURN_CHANGED, {
            currentPlayer: this.currentPlayer,
            gameState: this.getGameState()
        });
        
        console.log(`🎮 GameModel: Turn switched to ${this.currentPlayer}`);
    }

    /**
     * Get current game state
     * @returns {object} Complete game state
     */
    getGameState() {
        return {
            board: [...this.board],
            currentPlayer: this.currentPlayer,
            gameStatus: this.gameStatus,
            winner: this.winner,
            winningPattern: this.winningPattern ? [...this.winningPattern] : null,
            moveHistory: [...this.moveHistory],
            moveCount: this.moveCount,
            gameStartTime: this.gameStartTime,
            gameEndTime: this.gameEndTime,
            gameDuration: this.getGameDuration()
        };
    }

    /**
     * Set game state (for loading saved games)
     * @param {object} state - Game state to restore
     */
    setGameState(state) {
        this.board = [...state.board];
        this.currentPlayer = state.currentPlayer;
        this.gameStatus = state.gameStatus;
        this.winner = state.winner;
        this.winningPattern = state.winningPattern ? [...state.winningPattern] : null;
        this.moveHistory = [...state.moveHistory];
        this.moveCount = state.moveCount;
        this.gameStartTime = state.gameStartTime;
        this.gameEndTime = state.gameEndTime;
        
        this.emitGameStateChange();
        console.log('🎮 GameModel: Game state restored');
    }

    /**
     * Check if game has ended
     * @returns {boolean} True if game is over
     */
    isGameEnded() {
        return this.gameStatus === GAME_CONSTANTS.GAME_STATUS.WON || 
               this.gameStatus === GAME_CONSTANTS.GAME_STATUS.DRAW;
    }

    /**
     * Get available moves (empty cells)
     * @returns {Array} Array of available cell indices
     */
    getAvailableMoves() {
        return this.board
            .map((cell, index) => cell === null ? index : null)
            .filter(index => index !== null);
    }

    /**
     * Get game duration in milliseconds
     * @returns {number} Game duration
     */
    getGameDuration() {
        const endTime = this.gameEndTime || Date.now();
        return endTime - this.gameStartTime;
    }

    /**
     * Get formatted game duration
     * @returns {string} Formatted duration (e.g., "2:30")
     */
    getFormattedDuration() {
        const duration = this.getGameDuration();
        const minutes = Math.floor(duration / 60000);
        const seconds = Math.floor((duration % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Get move by number
     * @param {number} moveNumber - Move number (1-based)
     * @returns {object|null} Move data or null
     */
    getMoveByNumber(moveNumber) {
        return this.moveHistory.find(move => move.moveNumber === moveNumber) || null;
    }

    /**
     * Get last move
     * @returns {object|null} Last move data or null
     */
    getLastMove() {
        return this.moveHistory[this.moveHistory.length - 1] || null;
    }

    /**
     * Undo last move (for testing or special game modes)
     * @returns {boolean} True if undo was successful
     */
    undoLastMove() {
        if (this.moveHistory.length === 0 || this.isGameEnded()) {
            return false;
        }

        const lastMove = this.moveHistory.pop();
        this.board[lastMove.cellIndex] = null;
        this.moveCount--;
        
        // Reset game status if it was ended
        if (this.isGameEnded()) {
            this.gameStatus = GAME_CONSTANTS.GAME_STATUS.PLAYING;
            this.winner = null;
            this.winningPattern = null;
            this.gameEndTime = null;
        }
        
        // Switch back to previous player
        this.currentPlayer = lastMove.player;
        
        this.emitGameStateChange();
        console.log('🎮 GameModel: Undid last move', lastMove);
        
        return true;
    }

    /**
     * Create a copy of the current board state
     * @returns {Array} Copy of board array
     */
    getBoardCopy() {
        return [...this.board];
    }

    /**
     * Simulate a move without actually making it
     * @param {number} cellIndex - Cell to simulate move on
     * @param {string} player - Player to simulate
     * @returns {object} Simulation result
     */
    simulateMove(cellIndex, player) {
        if (this.board[cellIndex] !== null) {
            return {
                isValid: false,
                error: 'Cell is occupied'
            };
        }

        // Create temporary board state
        const tempBoard = [...this.board];
        tempBoard[cellIndex] = player;
        
        // Check win condition on temp board
        const wouldWin = this.checkWinConditionForBoard(tempBoard);
        const wouldDraw = tempBoard.every(cell => cell !== null) && !wouldWin;
        
        return {
            isValid: true,
            wouldWin,
            wouldDraw,
            resultingBoard: tempBoard
        };
    }

    /**
     * Check win condition for a specific board state
     * @param {Array} board - Board state to check
     * @returns {boolean} True if there's a winner
     */
    checkWinConditionForBoard(board) {
        for (const pattern of GAME_CONSTANTS.WINNING_PATTERNS) {
            const [a, b, c] = pattern;
            
            if (board[a] && 
                board[a] === board[b] && 
                board[a] === board[c]) {
                return true;
            }
        }
        return false;
    }

    /**
     * Get game statistics
     * @returns {object} Game statistics
     */
    getGameStats() {
        return {
            totalMoves: this.moveCount,
            duration: this.getFormattedDuration(),
            winner: this.winner,
            gameStatus: this.gameStatus,
            movesPerPlayer: this.getMoveCountPerPlayer(),
            averageThinkTime: this.getAverageThinkTime()
        };
    }

    /**
     * Get move count per player
     * @returns {object} Move counts
     */
    getMoveCountPerPlayer() {
        const counts = { X: 0, O: 0 };
        this.moveHistory.forEach(move => {
            counts[move.player]++;
        });
        return counts;
    }

    /**
     * Calculate average think time between moves
     * @returns {number} Average time in seconds
     */
    getAverageThinkTime() {
        if (this.moveHistory.length < 2) return 0;
        
        let totalTime = 0;
        for (let i = 1; i < this.moveHistory.length; i++) {
            totalTime += this.moveHistory[i].timestamp - this.moveHistory[i - 1].timestamp;
        }
        
        return Math.round((totalTime / (this.moveHistory.length - 1)) / 1000);
    }

    /**
     * Setup event handlers for game model
     */
    setupEventHandlers() {
        // Listen for external game events if needed
        eventBus.on(GAME_CONSTANTS.EVENTS.GAME_STARTED, (data) => {
            this.reset();
            console.log('🎮 GameModel: Game started via event');
        });
    }

    /**
     * Emit game state change event
     */
    emitGameStateChange() {
        eventBus.emit('game:state-changed', this.getGameState());
    }

    /**
     * Get cell content
     * @param {number} cellIndex - Cell index
     * @returns {string|null} Cell content
     */
    getCellContent(cellIndex) {
        if (cellIndex < 0 || cellIndex >= GAME_CONSTANTS.BOARD_SIZE) {
            return null;
        }
        return this.board[cellIndex];
    }

    /**
     * Check if cell is empty
     * @param {number} cellIndex - Cell index
     * @returns {boolean} True if cell is empty
     */
    isCellEmpty(cellIndex) {
        return this.getCellContent(cellIndex) === null;
    }

    /**
     * Get empty cells count
     * @returns {number} Number of empty cells
     */
    getEmptyCellsCount() {
        return this.board.filter(cell => cell === null).length;
    }

    /**
     * Get filled cells count
     * @returns {number} Number of filled cells
     */
    getFilledCellsCount() {
        return this.board.filter(cell => cell !== null).length;
    }

    /**
     * Check if board is full
     * @returns {boolean} True if board is completely filled
     */
    isBoardFull() {
        return this.getEmptyCellsCount() === 0;
    }

    /**
     * Check if board is empty
     * @returns {boolean} True if board is completely empty
     */
    isBoardEmpty() {
        return this.getFilledCellsCount() === 0;
    }

    /**
     * Get the opponent of given player
     * @param {string} player - Player symbol
     * @returns {string} Opponent symbol
     */
    getOpponent(player) {
        return player === GAME_CONSTANTS.PLAYER_SYMBOLS.X 
            ? GAME_CONSTANTS.PLAYER_SYMBOLS.O 
            : GAME_CONSTANTS.PLAYER_SYMBOLS.X;
    }

    /**
     * Get board as string for debugging
     * @returns {string} Board representation
     */
    getBoardString() {
        const symbols = this.board.map(cell => cell || ' ');
        return [
            `${symbols[0]} | ${symbols[1]} | ${symbols[2]}`,
            '---------',
            `${symbols[3]} | ${symbols[4]} | ${symbols[5]}`,
            '---------',
            `${symbols[6]} | ${symbols[7]} | ${symbols[8]}`
        ].join('\n');
    }

    /**
     * Export game data for saving
     * @returns {object} Serializable game data
     */
    exportData() {
        return {
            board: this.board,
            currentPlayer: this.currentPlayer,
            gameStatus: this.gameStatus,
            winner: this.winner,
            winningPattern: this.winningPattern,
            moveHistory: this.moveHistory,
            moveCount: this.moveCount,
            gameStartTime: this.gameStartTime,
            gameEndTime: this.gameEndTime,
            version: '1.0.0',
            exportTime: Date.now()
        };
    }

    /**
     * Import game data for loading
     * @param {object} data - Game data to import
     * @returns {boolean} True if import was successful
     */
    importData(data) {
        try {
            // Validate data structure
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid game data format');
            }

            // Validate required fields
            const requiredFields = ['board', 'currentPlayer', 'gameStatus'];
            for (const field of requiredFields) {
                if (!(field in data)) {
                    throw new Error(`Missing required field: ${field}`);
                }
            }

            // Validate board
            if (!Array.isArray(data.board) || data.board.length !== GAME_CONSTANTS.BOARD_SIZE) {
                throw new Error('Invalid board data');
            }

            // Import data
            this.setGameState(data);
            
            console.log('🎮 GameModel: Game data imported successfully');
            return true;
            
        } catch (error) {
            console.error('❌ GameModel: Import failed:', error);
            return false;
        }
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            board: this.board,
            currentPlayer: this.currentPlayer,
            gameStatus: this.gameStatus,
            winner: this.winner,
            winningPattern: this.winningPattern,
            moveCount: this.moveCount,
            availableMoves: this.getAvailableMoves(),
            isGameEnded: this.isGameEnded(),
            gameDuration: this.getFormattedDuration(),
            boardString: this.getBoardString()
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameModel;
} else {
    window.GameModel = GameModel;
}
