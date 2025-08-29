/**
 * AIMODEL.JS - Computer Opponent Logic
 * Implements AI with three difficulty levels: Easy, Medium, Hard
 */

class AIModel {
    constructor(difficulty = GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM) {
        // Validate difficulty
        const difficultyValidation = Validator.validateAIDifficulty(difficulty);
        if (!difficultyValidation.isValid) {
            throw new Error(`Invalid AI difficulty: ${difficultyValidation.errors[0]}`);
        }

        this.difficulty = difficulty;
        this.symbol = GAME_CONSTANTS.PLAYER_SYMBOLS.O; // AI is typically O
        this.personality = GAME_CONSTANTS.AI_PERSONALITIES[difficulty];
        this.moveCount = 0;
        this.gamesPlayed = 0;
        
        // Performance tracking
        this.movesTaken = [];
        this.avgThinkTime = 0;
        
        console.log(`🤖 AIModel: Created ${difficulty} AI - ${this.personality.name}`);
    }

    /**
     * Make AI move on the board
     * @param {Array} board - Current board state
     * @param {string} playerSymbol - Human player symbol
     * @returns {Promise<number>} Selected cell index
     */
    async makeMove(board, playerSymbol = GAME_CONSTANTS.PLAYER_SYMBOLS.X) {
        const startTime = Date.now();
        
        // Validate inputs
        if (!Array.isArray(board) || board.length !== GAME_CONSTANTS.BOARD_SIZE) {
            throw new Error('Invalid board state');
        }

        // Get AI symbol (opposite of player)
        const aiSymbol = this.symbol;
        this.opponentSymbol = playerSymbol;

        // Calculate move based on difficulty
        let selectedMove;
        
        switch (this.difficulty) {
            case GAME_CONSTANTS.AI_DIFFICULTY.EASY:
                selectedMove = this.easyMove(board);
                break;
            case GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM:
                selectedMove = this.mediumMove(board, aiSymbol, playerSymbol);
                break;
            case GAME_CONSTANTS.AI_DIFFICULTY.HARD:
                selectedMove = this.hardMove(board, aiSymbol, playerSymbol);
                break;
            default:
                selectedMove = this.mediumMove(board, aiSymbol, playerSymbol);
        }

        // Track performance
        const thinkTime = Date.now() - startTime;
        this.movesTaken.push({
            move: selectedMove,
            thinkTime,
            board: [...board],
            difficulty: this.difficulty
        });

        this.moveCount++;
        this.updateAverageThinkTime();

        // Add realistic delay based on personality
        const delay = this.personality.moveDelay + Math.random() * 500;
        await this.delay(delay);

        console.log(`🤖 AIModel: ${this.personality.name} selected cell ${selectedMove} (${thinkTime}ms think time)`);

        return selectedMove;
    }

    /**
     * Easy AI - Random moves
     * @param {Array} board - Current board state
     * @returns {number} Selected cell index
     */
    easyMove(board) {
        const availableMoves = this.getAvailableMoves(board);
        
        if (availableMoves.length === 0) {
            throw new Error('No available moves');
        }

        // Sometimes make a slightly better move (30% chance)
        if (Math.random() < 0.3) {
            // Try to win if possible
            const winMove = this.findWinningMove(board, this.symbol);
            if (winMove !== -1) {
                return winMove;
            }
        }

        // Otherwise, random move
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    /**
     * Medium AI - Defensive play with some strategy
     * @param {Array} board - Current board state
     * @param {string} aiSymbol - AI symbol
     * @param {string} playerSymbol - Player symbol
     * @returns {number} Selected cell index
     */
    mediumMove(board, aiSymbol, playerSymbol) {
        // Priority 1: Win if possible
        const winMove = this.findWinningMove(board, aiSymbol);
        if (winMove !== -1) {
            return winMove;
        }

        // Priority 2: Block opponent's win
        const blockMove = this.findWinningMove(board, playerSymbol);
        if (blockMove !== -1) {
            return blockMove;
        }

        // Priority 3: Take center if available
        if (board[4] === null) {
            return 4;
        }

        // Priority 4: Take corners
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(index => board[index] === null);
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // Priority 5: Take any available move
        const availableMoves = this.getAvailableMoves(board);
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    /**
     * Hard AI - Minimax algorithm for optimal play
     * @param {Array} board - Current board state
     * @param {string} aiSymbol - AI symbol
     * @param {string} playerSymbol - Player symbol
     * @returns {number} Selected cell index
     */
    hardMove(board, aiSymbol, playerSymbol) {
        const bestMove = this.findBestMove(board, aiSymbol, playerSymbol);
        return bestMove.index;
    }

    /**
     * Find winning move for a player
     * @param {Array} board - Current board state
     * @param {string} player - Player to find winning move for
     * @returns {number} Winning move index or -1 if none
     */
    findWinningMove(board, player) {
        for (let i = 0; i < board.length; i++) {
            if (board[i] === null) {
                // Try this move
                const testBoard = [...board];
                testBoard[i] = player;
                
                // Check if this creates a win
                if (this.checkWinCondition(testBoard, player)) {
                    return i;
                }
            }
        }
        return -1;
    }

    /**
     * Get available moves
     * @param {Array} board - Current board state
     * @returns {Array} Array of available cell indices
     */
    getAvailableMoves(board) {
        return board
            .map((cell, index) => cell === null ? index : null)
            .filter(index => index !== null);
    }

    /**
     * Check win condition for specific board and player
     * @param {Array} board - Board state to check
     * @param {string} player - Player symbol to check for
     * @returns {boolean} True if player has won
     */
    checkWinCondition(board, player) {
        return GAME_CONSTANTS.WINNING_PATTERNS.some(pattern => {
            const [a, b, c] = pattern;
            return board[a] === player && board[b] === player && board[c] === player;
        });
    }

    /**
     * Find best move using minimax algorithm
     * @param {Array} board - Current board state
     * @param {string} aiSymbol - AI symbol
     * @param {string} playerSymbol - Player symbol
     * @returns {object} Best move with score
     */
    findBestMove(board, aiSymbol, playerSymbol) {
        let bestScore = -Infinity;
        let bestMove = { index: -1, score: bestScore };

        const availableMoves = this.getAvailableMoves(board);
        
        for (const move of availableMoves) {
            // Make move
            const newBoard = [...board];
            newBoard[move] = aiSymbol;
            
            // Calculate score using minimax
            const score = this.minimax(newBoard, 0, false, aiSymbol, playerSymbol, -Infinity, Infinity);
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = { index: move, score };
            }
        }

        return bestMove;
    }

    /**
     * Minimax algorithm with alpha-beta pruning
     * @param {Array} board - Board state
     * @param {number} depth - Current depth
     * @param {boolean} isMaximizing - Whether maximizing or minimizing
     * @param {string} aiSymbol - AI symbol
     * @param {string} playerSymbol - Player symbol
     * @param {number} alpha - Alpha value for pruning
     * @param {number} beta - Beta value for pruning
     * @returns {number} Move score
     */
    minimax(board, depth, isMaximizing, aiSymbol, playerSymbol, alpha, beta) {
        // Check terminal states
        if (this.checkWinCondition(board, aiSymbol)) {
            return 10 - depth; // AI wins (prefer faster wins)
        }
        
        if (this.checkWinCondition(board, playerSymbol)) {
            return depth - 10; // Player wins (prefer slower losses)
        }
        
        if (this.getAvailableMoves(board).length === 0) {
            return 0; // Draw
        }

        const availableMoves = this.getAvailableMoves(board);
        
        if (isMaximizing) {
            let maxScore = -Infinity;
            
            for (const move of availableMoves) {
                const newBoard = [...board];
                newBoard[move] = aiSymbol;
                
                const score = this.minimax(newBoard, depth + 1, false, aiSymbol, playerSymbol, alpha, beta);
                maxScore = Math.max(score, maxScore);
                alpha = Math.max(alpha, score);
                
                // Alpha-beta pruning
                if (beta <= alpha) {
                    break;
                }
            }
            
            return maxScore;
        } else {
            let minScore = Infinity;
            
            for (const move of availableMoves) {
                const newBoard = [...board];
                newBoard[move] = playerSymbol;
                
                const score = this.minimax(newBoard, depth + 1, true, aiSymbol, playerSymbol, alpha, beta);
                minScore = Math.min(score, minScore);
                beta = Math.min(beta, score);
                
                // Alpha-beta pruning
                if (beta <= alpha) {
                    break;
                }
            }
            
            return minScore;
        }
    }

    /**
     * Set AI difficulty
     * @param {string} newDifficulty - New difficulty level
     */
    setDifficulty(newDifficulty) {
        const validation = Validator.validateAIDifficulty(newDifficulty);
        if (!validation.isValid) {
            console.error('❌ AIModel: Invalid difficulty:', validation.errors[0]);
            return;
        }

        this.difficulty = newDifficulty;
        this.personality = GAME_CONSTANTS.AI_PERSONALITIES[newDifficulty];
        
        console.log(`🤖 AIModel: Difficulty changed to ${newDifficulty} - ${this.personality.name}`);
        
        // Reset performance tracking for new difficulty
        this.movesTaken = [];
        this.moveCount = 0;
        this.updateAverageThinkTime();
    }

    /**
     * Get random taunt message
     * @returns {string} Taunt message
     */
    getTaunt() {
        const taunts = {
            [GAME_CONSTANTS.AI_DIFFICULTY.EASY]: [
                "Good luck! 😊",
                "This is fun! 🎮",
                "Let's play! 🎲",
                "Hope you enjoy! ✨"
            ],
            [GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM]: [
                "Let me think... 🤔",
                "Interesting move! 🧐",
                "This is getting strategic! ⚡",
                "Good game so far! 👍"
            ],
            [GAME_CONSTANTS.AI_DIFFICULTY.HARD]: [
                "Prepare to lose! 😈",
                "Calculating your defeat... 🧮",
                "Resistance is futile! 🤖",
                "My algorithms are superior! 💻"
            ]
        };

        const difficultyTaunts = taunts[this.difficulty];
        return difficultyTaunts[Math.floor(Math.random() * difficultyTaunts.length)];
    }

    /**
     * Update average think time
     */
    updateAverageThinkTime() {
        if (this.movesTaken.length === 0) {
            this.avgThinkTime = 0;
            return;
        }

        const totalTime = this.movesTaken.reduce((sum, move) => sum + move.thinkTime, 0);
        this.avgThinkTime = Math.round(totalTime / this.movesTaken.length);
    }

    /**
     * Get AI performance statistics
     * @returns {object} Performance statistics
     */
    getPerformanceStats() {
        return {
            difficulty: this.difficulty,
            personality: this.personality,
            moveCount: this.moveCount,
            gamesPlayed: this.gamesPlayed,
            averageThinkTime: this.avgThinkTime,
            totalMoves: this.movesTaken.length,
            fastestMove: this.movesTaken.length > 0 ? Math.min(...this.movesTaken.map(m => m.thinkTime)) : 0,
            slowestMove: this.movesTaken.length > 0 ? Math.max(...this.movesTaken.map(m => m.thinkTime)) : 0
        };
    }

    /**
     * Evaluate board position for AI
     * @param {Array} board - Board state to evaluate
     * @param {string} aiSymbol - AI symbol
     * @param {string} playerSymbol - Player symbol
     * @returns {number} Position evaluation score
     */
    evaluateBoard(board, aiSymbol, playerSymbol) {
        // Check for immediate win/loss
        if (this.checkWinCondition(board, aiSymbol)) {
            return 100;
        }
        if (this.checkWinCondition(board, playerSymbol)) {
            return -100;
        }

        let score = 0;

        // Evaluate each winning pattern
        GAME_CONSTANTS.WINNING_PATTERNS.forEach(pattern => {
            const [a, b, c] = pattern;
            const lineScore = this.evaluateLine(board[a], board[b], board[c], aiSymbol, playerSymbol);
            score += lineScore;
        });

        return score;
    }

    /**
     * Evaluate a line (row, column, or diagonal)
     * @param {string|null} cell1 - First cell
     * @param {string|null} cell2 - Second cell
     * @param {string|null} cell3 - Third cell
     * @param {string} aiSymbol - AI symbol
     * @param {string} playerSymbol - Player symbol
     * @returns {number} Line evaluation score
     */
    evaluateLine(cell1, cell2, cell3, aiSymbol, playerSymbol) {
        const cells = [cell1, cell2, cell3];
        const aiCount = cells.filter(cell => cell === aiSymbol).length;
        const playerCount = cells.filter(cell => cell === playerSymbol).length;
        const emptyCount = cells.filter(cell => cell === null).length;

        // If line has both symbols, it's blocked (neutral)
        if (aiCount > 0 && playerCount > 0) {
            return 0;
        }

        // Score based on AI potential
        if (aiCount > 0) {
            if (aiCount === 2 && emptyCount === 1) return 50;  // Two in a row
            if (aiCount === 1 && emptyCount === 2) return 10;  // One in a row
        }

        // Penalty based on player potential
        if (playerCount > 0) {
            if (playerCount === 2 && emptyCount === 1) return -50; // Block opponent
            if (playerCount === 1 && emptyCount === 2) return -10; // Limit opponent
        }

        return 0;
    }

    /**
     * Get strategic move suggestions
     * @param {Array} board - Current board state
     * @returns {Array} Array of move suggestions with reasons
     */
    getMoveSuggestions(board) {
        const suggestions = [];
        const availableMoves = this.getAvailableMoves(board);

        availableMoves.forEach(move => {
            const testBoard = [...board];
            testBoard[move] = this.symbol;
            
            let reason = 'Random move';
            let priority = 1;

            // Check if winning move
            if (this.checkWinCondition(testBoard, this.symbol)) {
                reason = 'Winning move!';
                priority = 10;
            }
            // Check if blocking move
            else if (this.findWinningMove(board, this.opponentSymbol) === move) {
                reason = 'Block opponent';
                priority = 8;
            }
            // Check if center
            else if (move === 4) {
                reason = 'Control center';
                priority = 6;
            }
            // Check if corner
            else if ([0, 2, 6, 8].includes(move)) {
                reason = 'Secure corner';
                priority = 4;
            }
            // Edge move
            else {
                reason = 'Edge position';
                priority = 2;
            }

            suggestions.push({
                move,
                reason,
                priority,
                score: this.evaluateBoard(testBoard, this.symbol, this.opponentSymbol)
            });
        });

        return suggestions.sort((a, b) => b.priority - a.priority);
    }

    /**
     * Reset AI for new game
     */
    resetForNewGame() {
        this.moveCount = 0;
        this.gamesPlayed++;
        
        console.log(`🤖 AIModel: Reset for new game (Game #${this.gamesPlayed})`);
    }

    /**
     * Get AI reaction to game result
     * @param {string} result - Game result ('win', 'loss', 'draw')
     * @returns {string} AI reaction message
     */
    getReaction(result) {
        const reactions = {
            [GAME_CONSTANTS.AI_DIFFICULTY.EASY]: {
                win: ["Wow, I won! 😅", "Lucky me! 🍀", "That was unexpected! 😊"],
                loss: ["Good game! 😊", "You played well! 👏", "Better luck next time for me! 😄"],
                draw: ["Nice tie! 🤝", "Good game! 😊", "We're evenly matched! ⚖️"]
            },
            [GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM]: {
                win: ["Good strategy paid off! 🧐", "Well calculated! 📊", "Strategy wins again! ⚡"],
                loss: ["You outplayed me! 👍", "Impressive moves! 🎯", "I'll analyze this game! 📈"],
                draw: ["Evenly matched! 🤝", "Good defensive play! 🛡️", "Strategic stalemate! ⚖️"]
            },
            [GAME_CONSTANTS.AI_DIFFICULTY.HARD]: {
                win: ["Victory is inevitable! 😈", "Flawless execution! 💻", "My algorithms triumph! 🤖"],
                loss: ["Impossible! Recalculating... 🤯", "You found a bug in my code! 😤", "This requires analysis! 📊"],
                draw: ["Acceptable outcome! 🤖", "Your defense was adequate! 💭", "Logical conclusion! ⚖️"]
            }
        };

        const difficultyReactions = reactions[this.difficulty];
        const resultReactions = difficultyReactions[result];
        
        return resultReactions[Math.floor(Math.random() * resultReactions.length)];
    }

    /**
     * Get hint for human player
     * @param {Array} board - Current board state
     * @param {string} playerSymbol - Player symbol
     * @returns {object} Hint information
     */
    getHint(board, playerSymbol) {
        // Find best move for player using medium-level logic
        const aiSymbol = this.getOpponent(playerSymbol);
        
        // Check for winning move
        const winMove = this.findWinningMove(board, playerSymbol);
        if (winMove !== -1) {
            return {
                move: winMove,
                reason: "You can win with this move!",
                type: "win",
                confidence: 100
            };
        }

        // Check for blocking move
        const blockMove = this.findWinningMove(board, aiSymbol);
        if (blockMove !== -1) {
            return {
                move: blockMove,
                reason: "Block the opponent's winning move!",
                type: "block",
                confidence: 90
            };
        }

        // Strategic suggestions
        if (board[4] === null) {
            return {
                move: 4,
                reason: "Control the center for strategic advantage",
                type: "strategy",
                confidence: 70
            };
        }

        const corners = [0, 2, 6, 8].filter(i => board[i] === null);
        if (corners.length > 0) {
            return {
                move: corners[0],
                reason: "Secure a corner position",
                type: "strategy", 
                confidence: 60
            };
        }

        const availableMoves = this.getAvailableMoves(board);
        return {
            move: availableMoves[0],
            reason: "Make any available move",
            type: "fallback",
            confidence: 30
        };
    }

    /**
     * Get opponent symbol
     * @param {string} player - Player symbol
     * @returns {string} Opponent symbol
     */
    getOpponent(player) {
        return player === GAME_CONSTANTS.PLAYER_SYMBOLS.X 
            ? GAME_CONSTANTS.PLAYER_SYMBOLS.O 
            : GAME_CONSTANTS.PLAYER_SYMBOLS.X;
    }

    /**
     * Utility delay function
     * @param {number} ms - Milliseconds to delay
     * @returns {Promise} Resolves after delay
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Export AI data
     * @returns {object} Exportable AI data
     */
    exportData() {
        return {
            difficulty: this.difficulty,
            symbol: this.symbol,
            moveCount: this.moveCount,
            gamesPlayed: this.gamesPlayed,
            movesTaken: this.movesTaken,
            avgThinkTime: this.avgThinkTime,
            version: '1.0.0',
            exportTime: Date.now()
        };
    }

    /**
     * Import AI data
     * @param {object} data - AI data to import
     * @returns {boolean} True if import was successful
     */
    importData(data) {
        try {
            this.difficulty = data.difficulty || GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM;
            this.symbol = data.symbol || GAME_CONSTANTS.PLAYER_SYMBOLS.O;
            this.moveCount = data.moveCount || 0;
            this.gamesPlayed = data.gamesPlayed || 0;
            this.movesTaken = data.movesTaken || [];
            this.avgThinkTime = data.avgThinkTime || 0;
            
            this.personality = GAME_CONSTANTS.AI_PERSONALITIES[this.difficulty];
            
            console.log('🤖 AIModel: AI data imported successfully');
            return true;
            
        } catch (error) {
            console.error('❌ AIModel: Import failed:', error);
            return false;
        }
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            configuration: {
                difficulty: this.difficulty,
                symbol: this.symbol,
                personality: this.personality
            },
            performance: this.getPerformanceStats(),
            recentMoves: this.movesTaken.slice(-5), // Last 5 moves
            capabilities: {
                canWin: true,
                canBlock: this.difficulty !== GAME_CONSTANTS.AI_DIFFICULTY.EASY,
                usesStrategy: this.difficulty === GAME_CONSTANTS.AI_DIFFICULTY.HARD,
                providesHints: true
            }
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIModel;
} else {
    window.AIModel = AIModel;
}
