/**
 * GAMECONTROLLER.JS - Game Flow Management
 * Controls game logic, player moves, and game state updates
 */

class GameController {
    constructor(gameBoardView, appController) {
        this.gameBoardView = gameBoardView;
        this.appController = appController;
        this.gameModel = null;
        this.isActive = false;
        this.gameMode = null;
        this.players = [];
        this.tournament = null;
        this.ai = null;
        this.isAIGame = false;
        this.isWaitingForAI = false;
        
        this.setupEventHandlers();
        console.log('🎮 GameController: Created');
    }

    /**
     * Start a new game
     * @param {object} setupData - Game setup configuration
     */
    async startGame(setupData) {
        try {
            console.log('🎮 GameController: Starting new game', setupData);
            
            // Initialize game components
            this.gameMode = setupData.gameMode;
            this.players = setupData.players;
            this.tournament = setupData.tournament || null;
            this.ai = setupData.ai || null;
            this.isAIGame = setupData.gameMode === GAME_CONSTANTS.GAME_MODES.COMPUTER;
            
            // Create new game model
            this.gameModel = new GameModel();
            this.isActive = true;
            
            // Update global state
            this.appController.updateGlobalState({
                currentGame: this.gameModel,
                tournament: this.tournament
            });
            
            // Show game board
            await router.navigateTo(GAME_CONSTANTS.SCREENS.GAME_BOARD, {
                gameMode: this.gameMode,
                players: this.players,
                tournament: this.tournament?.getState(),
                isAIGame: this.isAIGame
            });
            
            // Emit game started event
            eventBus.emit(GAME_CONSTANTS.EVENTS.GAME_STARTED, {
                gameMode: this.gameMode,
                players: this.players,
                isAIGame: this.isAIGame
            });
            
            console.log('✅ GameController: Game started successfully');
            
        } catch (error) {
            console.error('❌ GameController: Start game failed:', error);
            this.handleGameError(error);
        }
    }

    /**
     * Setup event handlers
     */
    setupEventHandlers() {
        // Screen events
        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.GAME_BOARD}:shown`, (data) => {
            this.handleGameBoardShown(data);
        });

        // Cell click events from game board view
        eventBus.on('game:cell-clicked', (data) => {
            this.handleCellClick(data.cellIndex);
        });

        // Game control events
        eventBus.on('game:new-game-requested', (data) => {
            this.handleNewGameRequest(data);
        });

        eventBus.on('game:quit-requested', (data) => {
            this.handleQuitRequest(data);
        });

        eventBus.on('game:hint-requested', (data) => {
            this.handleHintRequest(data);
        });

        eventBus.on('game:play-again', (data) => {
            this.handlePlayAgain(data);
        });

        // Tournament events
        eventBus.on('tournament:next-round', (data) => {
            this.handleNextRound(data);
        });

        // Game model events
        eventBus.on(GAME_CONSTANTS.EVENTS.MOVE_MADE, (data) => {
            this.handleMoveMade(data);
        });

        eventBus.on(GAME_CONSTANTS.EVENTS.GAME_ENDED, (data) => {
            this.handleGameEnded(data);
        });

        // App events
        eventBus.on('game:pause', () => {
            this.pauseGame();
        });

        eventBus.on('game:resume', () => {
            this.resumeGame();
        });
    }

    /**
     * Handle game board screen shown
     * @param {object} data - Screen data
     */
    handleGameBoardShown(data) {
        console.log('🎮 GameController: Game board shown', data);
        
        // Force re-render with current game data
        const gameData = {
            gameMode: this.gameMode,
            players: this.players,
            tournament: this.tournament?.getState(),
            isAIGame: this.isAIGame,
            ai: this.ai
        };
        
        // Show the game board view with fresh data
        this.gameBoardView.show(gameData);
        
        // Update game display with fresh game state
        if (this.gameModel) {
            this.updateGameDisplay(this.gameModel.getGameState());
        }
    }

    /**
     * Handle cell click from player
     * @param {number} cellIndex - Clicked cell index
     */
    async handleCellClick(cellIndex) {
        if (!this.isActive || !this.gameModel || this.isWaitingForAI) {
            console.log('🎮 GameController: Ignoring cell click - game not active or waiting for AI');
            return;
        }

        console.log(`🎮 GameController: Processing cell click ${cellIndex}`);
        
        // Make the move
        const moveResult = this.gameModel.makeMove(cellIndex);
        
        if (!moveResult.success) {
            console.log('🎮 GameController: Invalid move attempted:', moveResult.error);
            
            // Show error feedback
            await this.showMoveError(cellIndex, moveResult.error);
            return;
        }

        // Move was successful
        console.log('🎮 GameController: Move successful', moveResult);
        
        // If it's an AI game and game is still active, trigger AI move
        if (this.isAIGame && !moveResult.isGameEnd) {
            await this.handleAITurn();
        }
    }

    /**
     * Handle AI turn
     */
    async handleAITurn() {
        if (!this.ai || this.isWaitingForAI) return;
        
        this.isWaitingForAI = true;
        console.log('🎮 GameController: AI turn starting');
        
        // Show AI thinking indicator
        this.showAIThinking();
        
        try {
            // Get AI move with personality-based delay
            const aiMove = await this.ai.makeMove(
                this.gameModel.getBoardCopy(), 
                this.players[0].symbol
            );
            
            // Validate AI move
            if (aiMove < 0 || aiMove >= GAME_CONSTANTS.BOARD_SIZE || this.gameModel.board[aiMove] !== null) {
                throw new Error(`AI generated invalid move: ${aiMove}`);
            }
            
            // Show AI move animation
            await this.animateAIMove(aiMove);
            
            // Make AI move
            const moveResult = this.gameModel.makeMove(aiMove, this.ai.symbol);
            
            if (!moveResult.success) {
                throw new Error(`AI made invalid move: ${moveResult.error}`);
            }
            
            console.log(`🎮 GameController: AI moved to cell ${aiMove}`);
            
            // Show AI taunt or reaction
            this.showAIReaction('move');
            
        } catch (error) {
            console.error('❌ GameController: AI move failed:', error);
            this.handleGameError(error);
        } finally {
            this.isWaitingForAI = false;
            this.hideAIThinking();
        }
    }

    /**
     * Show AI thinking indicator
     */
    showAIThinking() {
        const turnMessage = this.gameBoardView.findElement('#turn-message');
        if (turnMessage) {
            turnMessage.textContent = 'AI is thinking...';
            turnMessage.classList.add('loading-dots');
            
            // Add thinking animation to AI avatar if exists
            const aiAvatar = this.gameBoardView.findElement('.ai-avatar');
            if (aiAvatar) {
                aiAvatar.classList.add('thinking');
            }
        }
    }

    /**
     * Hide AI thinking indicator
     */
    hideAIThinking() {
        const turnMessage = this.gameBoardView.findElement('#turn-message');
        if (turnMessage) {
            turnMessage.classList.remove('loading-dots');
            
            const aiAvatar = this.gameBoardView.findElement('.ai-avatar');
            if (aiAvatar) {
                aiAvatar.classList.remove('thinking');
            }
        }
    }

    /**
     * Animate AI move
     * @param {number} cellIndex - Cell where AI is moving
     */
    async animateAIMove(cellIndex) {
        const cell = this.gameBoardView.findElement(`#cell-${cellIndex}`);
        if (cell) {
            // Add pre-move highlight
            cell.classList.add('ai-target');
            await this.delay(300);
            
            // Add pulsing effect before move
            await Animator.pulse(cell);
            
            // Remove highlight
            cell.classList.remove('ai-target');
        }
    }

    /**
     * Show AI reaction or taunt
     * @param {string} type - Reaction type ('move', 'win', 'loss', 'draw')
     */
    showAIReaction(type) {
        if (!this.ai || !this.isAIGame) return;
        
        let message = '';
        
        switch (type) {
            case 'move':
                // Random move taunts based on difficulty
                const moveTaunts = {
                    easy: ['Hmm, let me try this! 😊', 'Random move time! 🎲', 'Hope this works! 🤞'],
                    medium: ['Calculating... 🤔', 'This looks strategic! ⚡', 'Let me counter that! 🛡️'],
                    hard: ['Optimal move calculated! 💻', 'Your defeat is inevitable! 😈', 'Processing... Complete! 🤖']
                };
                const taunts = moveTaunts[this.ai.difficulty] || moveTaunts.medium;
                message = taunts[Math.floor(Math.random() * taunts.length)];
                break;
                
            case 'win':
            case 'loss':
            case 'draw':
                message = this.ai.getReaction(type);
                break;
        }
        
        if (message) {
            this.showAIMessage(message);
        }
    }

    /**
     * Show AI message
     * @param {string} message - AI message
     */
    showAIMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'ai-message';
        messageDiv.innerHTML = `
            <div style="
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: var(--player-o-bg);
                border: 2px solid var(--player-o-color);
                color: var(--player-o-color);
                padding: 12px 16px;
                border-radius: 12px;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
                z-index: 1000;
                animation: slideInRight 0.3s ease-out;
                max-width: 250px;
                font-weight: 500;
            ">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 1.2rem;">🤖</span>
                    <span>${message}</span>
                </div>
            </div>
        `;

        document.body.appendChild(messageDiv);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            messageDiv.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }

    /**
     * Handle move made (from game model)
     * @param {object} data - Move data
     */
    handleMoveMade(data) {
        console.log('🎮 GameController: Move made event received', data);
        
        // Update view with new game state
        this.updateGameDisplay(data.gameState);
        
        // Auto-save game state
        this.autoSaveGame();
    }

    /**
     * Handle game ended (from game model)
     * @param {object} data - Game end data
     */
    handleGameEnded(data) {
        console.log('🎮 GameController: Game ended', data);
        
        // Prevent multiple handling of same game end
        if (!this.isActive) {
            console.log('🎮 GameController: Game already ended, ignoring');
            return;
        }
        
        this.isActive = false;
        
        // Update player statistics in global state
        this.updatePlayerStats(data);
        
        // Handle tournament progression if active
        let tournamentResult = null;
        if (this.tournament && this.tournament.isActive) {
            tournamentResult = this.processTournamentRound(data);
        }
        
        // Add additional data for views
        const enhancedData = {
            ...data,
            gameMode: this.gameMode,
            players: this.players,
            tournament: this.tournament?.getState(),
            tournamentResult,
            isAIGame: this.isAIGame,
            aiReaction: this.isAIGame ? this.ai.getReaction(this.getAIResult(data.winner)) : null,
            gameStats: this.getGameStats(),
            performance: this.getPerformanceMetrics()
        };
        
        // Emit enhanced game ended event for other controllers
        eventBus.emit('game:ended', enhancedData);
    }

    /**
     * Process tournament round completion
     * @param {object} gameData - Game end data
     * @returns {object} Tournament result
     */
    processTournamentRound(gameData) {
        if (!this.tournament) return null;

        console.log('🏆 GameController: Processing tournament round');
        
        const roundResult = this.tournament.completeRound(gameData.winner, {
            gameDuration: gameData.gameState.gameDuration,
            moveCount: gameData.gameState.moveCount,
            winningPattern: gameData.winningPattern,
            gameType: gameData.gameType
        });

        // Update tournament players with current player data
        this.syncTournamentPlayers();
        
        // Save tournament progress
        storageModel.saveTournamentState(this.tournament.getState());
        
        console.log(`🏆 GameController: Round ${this.tournament.currentRound - 1} completed`);
        
        // Check if tournament is complete
        if (roundResult.isComplete) {
            this.handleTournamentComplete(roundResult);
        }
        
        return roundResult;
    }

    /**
     * Sync tournament player data with current player models
     */
    syncTournamentPlayers() {
        if (!this.tournament) return;
        
        // Update tournament players with current stats
        this.tournament.players.forEach((tournamentPlayer, index) => {
            const currentPlayer = this.players[index];
            if (currentPlayer) {
                tournamentPlayer.currentStats = {
                    totalWins: currentPlayer.wins,
                    totalLosses: currentPlayer.losses,
                    totalDraws: currentPlayer.draws,
                    winRate: currentPlayer.getWinRate(),
                    winStreak: currentPlayer.currentWinStreak
                };
            }
        });
    }

    /**
     * Handle tournament completion
     * @param {object} tournamentResult - Tournament completion result
     */
    handleTournamentComplete(tournamentResult) {
        console.log('🏆 GameController: Tournament complete!', tournamentResult);
        
        // Get final tournament results
        const finalResults = this.tournament.getTournamentResults();
        
        // Update final player statistics
        this.updateTournamentPlayerStats(finalResults);
        
        // Emit tournament complete event
        eventBus.emit('tournament:complete', {
            tournament: this.tournament.getState(),
            results: finalResults,
            champion: finalResults.champion,
            performance: this.getTournamentPerformance()
        });
        
        // Clear tournament from controller
        this.tournament = null;
    }

    /**
     * Update player statistics after tournament completion
     * @param {object} tournamentResults - Final tournament results
     */
    updateTournamentPlayerStats(tournamentResults) {
        tournamentResults.players.forEach(tournamentPlayer => {
            const playerModel = this.players.find(p => p.id === tournamentPlayer.id);
            if (playerModel) {
                // Add tournament completion to player history
                const isChampion = tournamentResults.champion.player.id === playerModel.id;
                
                // This could be expanded to track tournament victories
                if (isChampion) {
                    console.log(`👑 ${playerModel.name} is the tournament champion!`);
                }
            }
        });
    }

    /**
     * Get tournament performance metrics
     * @returns {object} Tournament performance data
     */
    getTournamentPerformance() {
        if (!this.tournament) return null;
        
        const stats = this.tournament.getTournamentStatistics();
        const results = this.tournament.getTournamentResults();
        
        return {
            duration: this.tournament.getFormattedDuration(),
            totalRounds: stats.totalRoundsPlayed,
            averageRoundTime: stats.formattedAverageRoundDuration,
            competitiveness: this.calculateCompetitiveness(results),
            momentum: this.calculateMomentum(this.tournament.roundResults),
            highlights: this.getTournamentHighlights(results)
        };
    }

    /**
     * Calculate tournament competitiveness
     * @param {object} results - Tournament results
     * @returns {string} Competitiveness level
     */
    calculateCompetitiveness(results) {
        const players = results.players;
        const scoreDifference = Math.abs(players[0].wins - players[1].wins);
        const totalRounds = results.statistics.totalRoundsPlayed;
        
        if (scoreDifference === 0) return 'Perfectly Balanced';
        if (scoreDifference === 1) return 'Extremely Close';
        if (scoreDifference <= totalRounds * 0.3) return 'Competitive';
        if (scoreDifference <= totalRounds * 0.6) return 'One-Sided';
        return 'Dominant Performance';
    }

    /**
     * Calculate momentum shifts during tournament
     * @param {Array} roundResults - All round results
     * @returns {object} Momentum analysis
     */
    calculateMomentum(roundResults) {
        if (roundResults.length < 3) return { analysis: 'Too few rounds for momentum analysis' };
        
        const recentRounds = roundResults.slice(-3);
        const momentumMap = {};
        
        recentRounds.forEach(round => {
            if (round.winner) {
                momentumMap[round.winner] = (momentumMap[round.winner] || 0) + 1;
            }
        });
        
        const maxWins = Math.max(...Object.values(momentumMap));
        const leadingSymbol = Object.keys(momentumMap).find(symbol => momentumMap[symbol] === maxWins);
        
        return {
            leadingPlayer: leadingSymbol,
            recentWins: maxWins,
            analysis: maxWins >= 2 ? 'Strong momentum' : 'Balanced momentum'
        };
    }

    /**
     * Get tournament highlights
     * @param {object} results - Tournament results
     * @returns {Array} Tournament highlights
     */
    getTournamentHighlights(results) {
        const highlights = [];
        const roundResults = this.tournament.roundResults;
        
        // Fastest win
        const fastestRound = roundResults.reduce((fastest, current) => 
            current.duration < fastest.duration ? current : fastest
        );
        highlights.push({
            type: 'fastest_win',
            round: fastestRound.round,
            winner: fastestRound.winner,
            duration: this.tournament.formatDuration(fastestRound.duration),
            description: `Fastest victory in round ${fastestRound.round}`
        });
        
        // Longest game
        const longestRound = roundResults.reduce((longest, current) => 
            current.duration > longest.duration ? current : longest
        );
        highlights.push({
            type: 'longest_game',
            round: longestRound.round,
            duration: this.tournament.formatDuration(longestRound.duration),
            description: `Most strategic battle in round ${longestRound.round}`
        });
        
        // Win streaks
        const streaks = this.findWinStreaks(roundResults);
        if (streaks.length > 0) {
            const longestStreak = streaks.reduce((longest, current) => 
                current.length > longest.length ? current : longest
            );
            highlights.push({
                type: 'win_streak',
                player: longestStreak.player,
                length: longestStreak.length,
                description: `${longestStreak.length}-game winning streak`
            });
        }
        
        return highlights;
    }

    /**
     * Find win streaks in tournament
     * @param {Array} roundResults - Round results
     * @returns {Array} Win streaks
     */
    findWinStreaks(roundResults) {
        const streaks = [];
        let currentStreak = null;
        
        roundResults.forEach((round, index) => {
            if (round.winner) {
                if (currentStreak && currentStreak.player === round.winner) {
                    currentStreak.length++;
                    currentStreak.endRound = round.round;
                } else {
                    if (currentStreak && currentStreak.length >= 2) {
                        streaks.push(currentStreak);
                    }
                    currentStreak = {
                        player: round.winner,
                        startRound: round.round,
                        endRound: round.round,
                        length: 1
                    };
                }
            } else {
                // Draw breaks streak
                if (currentStreak && currentStreak.length >= 2) {
                    streaks.push(currentStreak);
                }
                currentStreak = null;
            }
        });
        
        // Don't forget the last streak
        if (currentStreak && currentStreak.length >= 2) {
            streaks.push(currentStreak);
        }
        
        return streaks;
    }

    /**
     * Update game display
     * @param {object} gameState - Current game state
     */
    updateGameDisplay(gameState) {
        if (this.gameBoardView.isVisible) {
            this.gameBoardView.updateBoard(gameState);
        }
    }

    /**
     * Update player statistics after game
     * @param {object} gameData - Game end data
     */
    updatePlayerStats(gameData) {
        const gameDuration = gameData.gameState.gameDuration;
        const moveCount = gameData.gameState.moveCount;
        
        if (gameData.gameType === 'win') {
            // Update winner and loser
            this.players.forEach(player => {
                if (player.symbol === gameData.winner) {
                    player.updateScore('win', { gameDuration, movesCount: moveCount });
                } else {
                    player.updateScore('loss', { gameDuration, movesCount: moveCount });
                }
            });
        } else {
            // Update draw for all players
            this.players.forEach(player => {
                player.updateScore('draw', { gameDuration, movesCount: moveCount });
            });
        }
        
        // Update scores display
        this.updateScoresDisplay();
    }

    /**
     * Update scores display on game board
     */
    updateScoresDisplay() {
        if (this.gameBoardView.isVisible) {
            this.gameBoardView.updateScores(this.players);
        }
    }

    /**
     * Handle new game request
     * @param {object} data - New game request data
     */
    handleNewGameRequest(data) {
        console.log('🎮 GameController: New game requested', data);
        
        if (data.fromTournament && this.tournament) {
            // Handle tournament new game (count current as draw)
            this.gameModel.gameStatus = GAME_CONSTANTS.GAME_STATUS.DRAW;
            const drawData = {
                winner: null,
                gameState: this.gameModel.getGameState(),
                gameType: 'draw'
            };
            this.handleGameEnded(drawData);
        } else {
            // Start fresh game with same players
            this.restartGame();
        }
    }

    /**
     * Restart game with same setup
     */
    async restartGame() {
        console.log('🎮 GameController: Restarting game');
        
        // Reset game model
        this.gameModel.reset();
        this.isActive = true;
        this.isWaitingForAI = false;
        
        // Reset AI if applicable
        if (this.ai) {
            this.ai.resetForNewGame();
        }
        
        // Reset board view
        this.gameBoardView.resetBoard();
        
        // Update display
        this.updateGameDisplay(this.gameModel.getGameState());
        
        console.log('✅ GameController: Game restarted');
    }

    /**
     * Handle quit game request
     * @param {object} data - Quit request data
     */
    handleQuitRequest(data) {
        console.log('🎮 GameController: Quit requested', data);
        
        this.isActive = false;
        
        // Save tournament progress if applicable
        if (this.tournament) {
            storageModel.saveTournamentState(this.tournament.getState());
        }
        
        // Clear current game from global state
        this.appController.updateGlobalState({ currentGame: null });
        
        // Navigate to main menu
        eventBus.emit('app:return-to-menu', {
            showWelcome: true,
            message: 'Game ended. Thanks for playing!'
        });
    }

    /**
     * Handle hint request
     * @param {object} data - Hint request data
     */
    handleHintRequest(data) {
        if (!this.isAIGame || !this.ai) {
            console.log('🎮 GameController: Hint not available - not an AI game');
            this.showGameMessage('Hints are only available in vs Computer mode', 'info');
            return;
        }

        console.log('🎮 GameController: Processing hint request');
        
        try {
            // Check if it's player's turn
            if (this.gameModel.currentPlayer !== this.players[0].symbol) {
                this.showGameMessage("Wait for your turn to get a hint!", 'info');
                return;
            }
            
            // Get hint from AI
            const hint = this.ai.getHint(data.board, data.currentPlayer);
            
            // Enhanced hint with additional analysis
            const enhancedHint = this.enhanceHint(hint, data.board);
            
            // Emit hint response
            eventBus.emit('game:hint-response', {
                hint: enhancedHint,
                timestamp: Date.now()
            });
            
            // Track hint usage for analytics
            this.trackHintUsage(enhancedHint);
            
            console.log('🎮 GameController: Hint provided', enhancedHint);
            
        } catch (error) {
            console.error('❌ GameController: Hint generation failed:', error);
            this.showGameMessage('Failed to generate hint. Try again!', 'error');
        }
    }

    /**
     * Enhance hint with additional analysis
     * @param {object} hint - Basic hint from AI
     * @param {Array} board - Current board state
     * @returns {object} Enhanced hint
     */
    enhanceHint(hint, board) {
        const enhancedHint = { ...hint };
        
        // Add move analysis
        const moveAnalysis = this.analyzeMove(hint.move, board);
        enhancedHint.analysis = moveAnalysis;
        
        // Add alternative moves
        const alternatives = this.getAlternativeMoves(board, hint.move);
        enhancedHint.alternatives = alternatives;
        
        // Add difficulty-specific advice
        enhancedHint.advice = this.getDifficultyAdvice(hint, board);
        
        return enhancedHint;
    }

    /**
     * Analyze a specific move
     * @param {number} cellIndex - Move to analyze
     * @param {Array} board - Current board state
     * @returns {object} Move analysis
     */
    analyzeMove(cellIndex, board) {
        const tempBoard = [...board];
        tempBoard[cellIndex] = this.players[0].symbol;
        
        return {
            isWinning: this.gameModel.checkWinConditionForBoard(tempBoard),
            isBlocking: this.isBlockingMove(cellIndex, board),
            isCenter: cellIndex === 4,
            isCorner: [0, 2, 6, 8].includes(cellIndex),
            isEdge: [1, 3, 5, 7].includes(cellIndex),
            strategicValue: this.calculateStrategicValue(cellIndex, board)
        };
    }

    /**
     * Check if move blocks opponent
     * @param {number} cellIndex - Move to check
     * @param {Array} board - Current board state
     * @returns {boolean} True if move blocks opponent
     */
    isBlockingMove(cellIndex, board) {
        const opponentSymbol = this.gameModel.getOpponent(this.players[0].symbol);
        const tempBoard = [...board];
        tempBoard[cellIndex] = opponentSymbol;
        
        return this.gameModel.checkWinConditionForBoard(tempBoard);
    }

    /**
     * Calculate strategic value of a move
     * @param {number} cellIndex - Move to evaluate
     * @param {Array} board - Current board state
     * @returns {number} Strategic value (0-100)
     */
    calculateStrategicValue(cellIndex, board) {
        let value = 0;
        
        // Center is most valuable
        if (cellIndex === 4) value += 30;
        
        // Corners are second most valuable
        if ([0, 2, 6, 8].includes(cellIndex)) value += 20;
        
        // Count potential winning lines
        const playerSymbol = this.players[0].symbol;
        GAME_CONSTANTS.WINNING_PATTERNS.forEach(pattern => {
            if (pattern.includes(cellIndex)) {
                const lineSymbols = pattern.map(i => board[i]);
                const playerCount = lineSymbols.filter(s => s === playerSymbol).length;
                const emptyCount = lineSymbols.filter(s => s === null).length;
                
                if (playerCount > 0 && emptyCount === pattern.length - playerCount) {
                    value += playerCount * 10;
                }
            }
        });
        
        return Math.min(100, value);
    }

    /**
     * Get alternative moves
     * @param {Array} board - Current board state
     * @param {number} suggestedMove - AI suggested move
     * @returns {Array} Alternative moves with analysis
     */
    getAlternativeMoves(board, suggestedMove) {
        const availableMoves = this.gameModel.getAvailableMoves();
        const alternatives = [];
        
        // Get top 3 alternative moves
        availableMoves
            .filter(move => move !== suggestedMove)
            .forEach(move => {
                const analysis = this.analyzeMove(move, board);
                alternatives.push({
                    move,
                    strategicValue: analysis.strategicValue,
                    reason: this.getMoveReason(move, analysis)
                });
            });
        
        return alternatives
            .sort((a, b) => b.strategicValue - a.strategicValue)
            .slice(0, 3);
    }

    /**
     * Get reason for a move
     * @param {number} move - Move index
     * @param {object} analysis - Move analysis
     * @returns {string} Move reason
     */
    getMoveReason(move, analysis) {
        if (analysis.isWinning) return 'Winning move!';
        if (analysis.isBlocking) return 'Blocks opponent';
        if (analysis.isCenter) return 'Controls center';
        if (analysis.isCorner) return 'Secures corner';
        if (analysis.strategicValue > 30) return 'Good strategic position';
        return 'Safe move';
    }

    /**
     * Get difficulty-specific advice
     * @param {object} hint - Hint data
     * @param {Array} board - Current board state
     * @returns {string} Difficulty advice
     */
    getDifficultyAdvice(hint, board) {
        const advice = {
            easy: [
                "Focus on getting three in a row!",
                "Watch out for the opponent's moves!",
                "Try to control the center when possible."
            ],
            medium: [
                "Always block your opponent's winning moves first!",
                "Look for opportunities to create multiple winning threats.",
                "Control key positions like center and corners."
            ],
            hard: [
                "Think several moves ahead.",
                "Create forks - positions where you have multiple ways to win.",
                "Force your opponent into defensive positions."
            ]
        };
        
        const difficultyAdvice = advice[this.ai.difficulty] || advice.medium;
        return difficultyAdvice[Math.floor(Math.random() * difficultyAdvice.length)];
    }

    /**
     * Track hint usage for analytics
     * @param {object} hint - Hint data
     */
    trackHintUsage(hint) {
        try {
            const analytics = JSON.parse(localStorage.getItem('tictactoe_analytics') || '{}');
            analytics.hintsUsed = (analytics.hintsUsed || 0) + 1;
            analytics.hintTypes = analytics.hintTypes || {};
            analytics.hintTypes[hint.type] = (analytics.hintTypes[hint.type] || 0) + 1;
            
            localStorage.setItem('tictactoe_analytics', JSON.stringify(analytics));
        } catch (error) {
            console.error('❌ GameController: Track hint failed:', error);
        }
    }

    /**
     * Handle play again request
     * @param {object} data - Play again data
     */
    handlePlayAgain(data) {
        console.log('🎮 GameController: Play again requested', data);
        
        // Restart with same configuration
        this.restartGame();
    }

    /**
     * Handle next tournament round
     * @param {object} data - Tournament round data
     */
    handleNextRound(data) {
        if (!this.tournament) {
            console.error('❌ GameController: Next round requested but no tournament active');
            return;
        }

        console.log(`🎮 GameController: Starting tournament round ${this.tournament.currentRound}`);
        
        // Show round transition if not final round
        if (!this.tournament.isComplete) {
            this.showRoundTransition();
        }
        
        // Start new game for next round
        setTimeout(() => {
            this.restartTournamentRound();
        }, 1500);
    }

    /**
     * Show round transition animation
     */
    showRoundTransition() {
        const transitionDiv = document.createElement('div');
        transitionDiv.className = 'round-transition';
        transitionDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(135deg, var(--btn-tournament));
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.5s ease-out;
            ">
                <div style="text-align: center; color: white;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🏆</div>
                    <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">Round ${this.tournament.currentRound}</h2>
                    <p style="font-size: 1.2rem; opacity: 0.9;">Get ready for the next battle!</p>
                    <div style="margin-top: 2rem;">
                        <div style="font-size: 1rem; opacity: 0.8;">
                            ${this.getTournamentScoreLine()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(transitionDiv);

        // Auto-remove
        setTimeout(() => {
            transitionDiv.style.animation = 'fadeOut 0.5s ease-out forwards';
            setTimeout(() => transitionDiv.remove(), 500);
        }, 2000);
    }

    /**
     * Get tournament score line for transitions
     * @returns {string} Score line
     */
    getTournamentScoreLine() {
        if (!this.tournament) return '';
        
        const scores = this.tournament.getCurrentScores();
        const player1 = this.tournament.players[0];
        const player2 = this.tournament.players[1];
        
        return `${player1.name} ${scores[player1.symbol]} - ${scores[player2.symbol]} ${player2.name}`;
    }

    /**
     * Restart game for tournament round
     */
    async restartTournamentRound() {
        console.log('🏆 GameController: Starting new tournament round');
        
        // Reset game model
        this.gameModel.reset();
        this.isActive = true;
        this.isWaitingForAI = false;
        
        // Reset AI if applicable
        if (this.ai) {
            this.ai.resetForNewGame();
        }
        
        // Reset board view
        this.gameBoardView.resetBoard();
        
        // Update tournament display
        this.updateTournamentDisplay();
        
        // Update game display
        this.updateGameDisplay(this.gameModel.getGameState());
        
        console.log(`✅ GameController: Tournament round ${this.tournament.currentRound} ready`);
    }

    /**
     * Update tournament display elements
     */
    updateTournamentDisplay() {
        if (!this.tournament || !this.gameBoardView.isVisible) return;
        
        // Update tournament info in header
        const tournamentInfo = this.gameBoardView.findElement('.tournament-info');
        if (tournamentInfo) {
            tournamentInfo.textContent = `Round ${this.tournament.currentRound} of ${this.tournament.totalRounds}`;
        }
        
        // Update progress bar
        const progressFill = this.gameBoardView.findElement('.progress-fill');
        if (progressFill) {
            const progress = ((this.tournament.currentRound - 1) / this.tournament.totalRounds) * 100;
            progressFill.style.width = `${progress}%`;
        }
        
        // Update progress text
        const progressText = this.gameBoardView.findElement('.progress-text');
        if (progressText) {
            progressText.textContent = `Progress: ${this.tournament.currentRound - 1}/${this.tournament.totalRounds} rounds`;
        }
        
        // Update leaderboard if exists
        this.updateTournamentLeaderboard();
    }

    /**
     * Update tournament leaderboard display
     */
    updateTournamentLeaderboard() {
        if (!this.tournament) return;
        
        const leaderboard = this.tournament.getLeaderboard();
        const leaderboardContainer = this.gameBoardView.findElement('.tournament-leaderboard');
        
        if (leaderboardContainer) {
            leaderboardContainer.innerHTML = leaderboard.map((player, index) => `
                <div class="leaderboard-item ${index === 0 ? 'leader' : ''}">
                    <div class="player-rank">${index === 0 ? '👑' : `#${index + 1}`}</div>
                    <div class="player-name">${player.name}</div>
                    <div class="player-score">${player.wins}W</div>
                </div>
            `).join('');
        }
    }

    /**
     * Show tournament pause screen
     */
    showTournamentPause() {
        if (!this.tournament) return;
        
        console.log('🏆 GameController: Tournament paused');
        
        this.tournament.pauseTournament();
        
        const pauseDiv = document.createElement('div');
        pauseDiv.className = 'tournament-pause';
        pauseDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
            ">
                <div style="
                    background: var(--bg-card);
                    border-radius: var(--radius-xl);
                    padding: var(--spacing-xl);
                    text-align: center;
                    max-width: 400px;
                ">
                    <h2 style="margin-bottom: 1rem;">⏸️ Tournament Paused</h2>
                    <p style="margin-bottom: 2rem; color: var(--text-secondary);">
                        Round ${this.tournament.currentRound} of ${this.tournament.totalRounds}<br>
                        Current score: ${this.getTournamentScoreLine()}
                    </p>
                    <div style="display: flex; gap: 1rem;">
                        <button onclick="resumeTournament()" class="btn btn-primary">
                            ▶️ Resume
                        </button>
                        <button onclick="quitTournament()" class="btn btn-danger">
                            🚪 Quit
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(pauseDiv);
        
        // Store reference for removal
        this.pauseScreen = pauseDiv;
    }

    /**
     * Resume tournament
     */
    resumeTournament() {
        if (!this.tournament) return;
        
        console.log('🏆 GameController: Tournament resumed');
        
        this.tournament.resumeTournament();
        
        if (this.pauseScreen) {
            this.pauseScreen.remove();
            this.pauseScreen = null;
        }
    }

    /**
     * Quit tournament with confirmation
     */
    quitTournament() {
        if (!this.tournament) return;
        
        const confirmed = confirm('Are you sure you want to quit the tournament? Progress will be saved.');
        
        if (confirmed) {
            console.log('🏆 GameController: Tournament quit by user');
            
            this.tournament.quitTournament();
            
            if (this.pauseScreen) {
                this.pauseScreen.remove();
                this.pauseScreen = null;
            }
            
            // Return to main menu
            eventBus.emit('app:return-to-menu', {
                showWelcome: true,
                message: 'Tournament saved. You can resume anytime!'
            });
        }
    }

    /**
     * Show move error feedback
     * @param {number} cellIndex - Cell that was clicked
     * @param {string} error - Error message
     */
    async showMoveError(cellIndex, error) {
        const cell = this.gameBoardView.findElement(`#cell-${cellIndex}`);
        if (cell) {
            // Add error styling
            cell.classList.add('error-cell');
            
            // Shake animation
            await Animator.shake(cell);
            
            // Remove error styling
            setTimeout(() => {
                cell.classList.remove('error-cell');
            }, 1000);
        }
        
        // Show error message
        this.showGameMessage(error, 'error');
    }

    /**
     * Show game message
     * @param {string} message - Message to show
     * @param {string} type - Message type ('info', 'error', 'success')
     */
    showGameMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `game-message ${type}`;
        messageDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: ${type === 'error' ? 'var(--danger-color)' : 
                           type === 'success' ? 'var(--accent-color)' : 
                           'var(--warning-color)'};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                animation: slideInDown 0.3s ease-out;
            ">
                ${message}
            </div>
        `;

        document.body.appendChild(messageDiv);

        // Auto-remove after 2 seconds
        setTimeout(() => {
            messageDiv.style.animation = 'slideOutUp 0.3s ease-out forwards';
            setTimeout(() => messageDiv.remove(), 300);
        }, 2000);
    }

    /**
     * Pause game
     */
    pauseGame() {
        if (this.gameModel && this.isActive) {
            this.gameModel.gameStatus = GAME_CONSTANTS.GAME_STATUS.PAUSED;
            console.log('⏸️ GameController: Game paused');
            
            // Show pause message
            this.showGameMessage('Game paused', 'info');
        }
    }

    /**
     * Resume game
     */
    resumeGame() {
        if (this.gameModel && this.gameModel.gameStatus === GAME_CONSTANTS.GAME_STATUS.PAUSED) {
            this.gameModel.gameStatus = GAME_CONSTANTS.GAME_STATUS.PLAYING;
            console.log('▶️ GameController: Game resumed');
            
            // Update display
            this.updateGameDisplay(this.gameModel.getGameState());
        }
    }

    /**
     * Auto-save game state
     */
    autoSaveGame() {
        if (this.gameModel && this.appController.globalState.settings?.autoSave) {
            storageModel.autoSave();
        }
    }

    /**
     * Get AI result type for reactions
     * @param {string} winner - Winner symbol
     * @returns {string} Result type for AI
     */
    getAIResult(winner) {
        if (!this.isAIGame) return null;
        
        if (winner === null) return 'draw';
        return winner === this.ai.symbol ? 'win' : 'loss';
    }

    /**
     * Handle game error
     * @param {Error} error - Game error
     */
    handleGameError(error) {
        console.error('❌ GameController: Game error:', error);
        
        this.isActive = false;
        
        // Show error to user
        this.showGameMessage(`Game error: ${error.message}`, 'error');
        
        // Emit error event
        eventBus.emit('game:error', {
            error: error.message,
            gameState: this.gameModel?.getGameState(),
            timestamp: Date.now()
        });
    }

    /**
     * Get current game state
     * @returns {object|null} Current game state
     */
    getGameState() {
        return this.gameModel ? this.gameModel.getGameState() : null;
    }

    /**
     * Reset game controller
     */
    reset() {
        console.log('🎮 GameController: Resetting');
        
        this.isActive = false;
        this.gameModel = null;
        this.gameMode = null;
        this.players = [];
        this.tournament = null;
        this.ai = null;
        this.isAIGame = false;
        this.isWaitingForAI = false;
    }

    /**
     * Check if player can make move
     * @param {string} playerSymbol - Player symbol attempting move
     * @returns {boolean} True if player can move
     */
    canPlayerMove(playerSymbol) {
        if (!this.isActive || !this.gameModel) return false;
        if (this.gameModel.isGameEnded()) return false;
        if (this.isWaitingForAI) return false;
        
        return this.gameModel.currentPlayer === playerSymbol;
    }

    /**
     * Get available moves for current player
     * @returns {Array} Available cell indices
     */
    getAvailableMoves() {
        return this.gameModel ? this.gameModel.getAvailableMoves() : [];
    }

    /**
     * Simulate move for preview
     * @param {number} cellIndex - Cell to simulate
     * @returns {object} Simulation result
     */
    simulateMove(cellIndex) {
        if (!this.gameModel) return null;
        
        return this.gameModel.simulateMove(cellIndex, this.gameModel.currentPlayer);
    }

    /**
     * Get game statistics
     * @returns {object} Current game statistics
     */
    getGameStats() {
        if (!this.gameModel) return null;
        
        return {
            ...this.gameModel.getGameStats(),
            gameMode: this.gameMode,
            players: this.players.map(p => ({
                name: p.name,
                symbol: p.symbol,
                moves: this.gameModel.moveHistory.filter(m => m.player === p.symbol).length
            })),
            tournament: this.tournament?.getState(),
            isAIGame: this.isAIGame,
            aiDifficulty: this.ai?.difficulty
        };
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
     * Handle tournament round progression
     * @param {object} data - Round completion data
     */
    handleTournamentRoundProgression(data) {
        if (!this.tournament) return;
        
        console.log('🎮 GameController: Tournament round progressing');
        
        // Check if tournament is complete
        if (this.tournament.isComplete) {
            // Tournament finished
            const tournamentResults = this.tournament.getTournamentResults();
            
            eventBus.emit('tournament:complete', {
                tournament: this.tournament.getState(),
                results: tournamentResults,
                champion: tournamentResults.champion
            });
        } else {
            // More rounds to play
            console.log(`🎮 GameController: Tournament continues - Round ${this.tournament.currentRound}`);
        }
    }

    /**
     * Get performance metrics for current game
     * @returns {object} Performance metrics
     */
    getPerformanceMetrics() {
        if (!this.gameModel) return null;
        
        const gameState = this.gameModel.getGameState();
        const moveHistory = gameState.moveHistory;
        
        return {
            gameDuration: gameState.gameDuration,
            totalMoves: gameState.moveCount,
            averageThinkTime: this.gameModel.getAverageThinkTime(),
            playerMetrics: this.players.map(player => {
                const playerMoves = moveHistory.filter(m => m.player === player.symbol);
                const playerThinkTimes = [];
                
                for (let i = 1; i < playerMoves.length; i++) {
                    playerThinkTimes.push(playerMoves[i].timestamp - playerMoves[i-1].timestamp);
                }
                
                return {
                    name: player.name,
                    symbol: player.symbol,
                    moves: playerMoves.length,
                    averageThinkTime: playerThinkTimes.length > 0 
                        ? Math.round(playerThinkTimes.reduce((a, b) => a + b) / playerThinkTimes.length / 1000)
                        : 0
                };
            }),
            aiMetrics: this.ai ? this.ai.getPerformanceStats() : null
        };
    }

    /**
     * Export current game for analysis
     * @returns {object} Exportable game data
     */
    exportCurrentGame() {
        if (!this.gameModel) return null;
        
        return {
            gameState: this.gameModel.exportData(),
            gameMode: this.gameMode,
            players: this.players.map(p => p.exportData()),
            tournament: this.tournament?.exportData(),
            ai: this.ai?.exportData(),
            performance: this.getPerformanceMetrics(),
            exportTime: Date.now()
        };
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            isActive: this.isActive,
            gameMode: this.gameMode,
            isAIGame: this.isAIGame,
            isWaitingForAI: this.isWaitingForAI,
            playersCount: this.players.length,
            hasTournament: !!this.tournament,
            hasAI: !!this.ai,
            gameState: this.getGameState(),
            gameStats: this.getGameStats(),
            performance: this.getPerformanceMetrics(),
            availableMoves: this.getAvailableMoves()
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameController;
} else {
    window.GameController = GameController;
}
