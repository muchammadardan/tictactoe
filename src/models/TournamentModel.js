/**
 * TOURNAMENTMODEL.JS - Tournament Logic and Management
 * Manages tournament rounds, scoring, and progression
 */

class TournamentModel {
    constructor(totalRounds, players) {
        // Validate inputs
        const roundsValidation = Validator.validateTournamentRounds(totalRounds);
        if (!roundsValidation.isValid) {
            throw new Error(`Invalid tournament rounds: ${roundsValidation.errors[0]}`);
        }

        if (!Array.isArray(players) || players.length !== 2) {
            throw new Error('Tournament requires exactly 2 players');
        }

        // Tournament configuration
        this.totalRounds = roundsValidation.sanitized;
        this.currentRound = 1;
        this.players = players.map(player => ({ ...player })); // Deep copy
        this.isActive = false;
        this.isComplete = false;
        
        // Tournament state
        this.roundResults = [];           // Results of each completed round
        this.currentGameResult = null;    // Result of current game
        this.tournamentStartTime = null;
        this.tournamentEndTime = null;
        
        // Tournament statistics
        this.totalGames = 0;
        this.championPlayerId = null;
        this.isTied = false;
        
        console.log(`🏆 TournamentModel: Created ${totalRounds}-round tournament`);
        this.setupEventHandlers();
    }

    /**
     * Start the tournament
     * @returns {object} Tournament start result
     */
    startTournament() {
        if (this.isActive) {
            return {
                success: false,
                error: 'Tournament is already active'
            };
        }

        this.isActive = true;
        this.tournamentStartTime = Date.now();
        this.currentRound = 1;
        this.roundResults = [];
        this.isComplete = false;
        
        // Reset player tournament scores
        this.players.forEach(player => {
            player.tournamentWins = 0;
            player.tournamentLosses = 0;
            player.tournamentDraws = 0;
        });

        console.log(`🏆 TournamentModel: Tournament started - ${this.totalRounds} rounds`);
        
        // Emit tournament start event
        eventBus.emit(GAME_CONSTANTS.EVENTS.TOURNAMENT_STARTED, {
            tournament: this.getState(),
            players: this.players
        });

        return {
            success: true,
            tournament: this.getState()
        };
    }

    /**
     * Complete current round with result
     * @param {string|null} winner - Winner symbol or null for draw
     * @param {object} gameData - Additional game data
     * @returns {object} Round completion result
     */
    completeRound(winner, gameData = {}) {
        if (!this.isActive) {
            return {
                success: false,
                error: 'Tournament is not active'
            };
        }

        if (this.isComplete) {
            return {
                success: false,
                error: 'Tournament is already complete'
            };
        }

        // Record round result
        const roundResult = {
            round: this.currentRound,
            winner,
            gameData: { ...gameData },
            timestamp: Date.now(),
            duration: gameData.gameDuration || 0
        };

        this.roundResults.push(roundResult);
        this.totalGames++;

        // Update player tournament scores
        this.updatePlayerTournamentScores(winner);

        console.log(`🏆 TournamentModel: Round ${this.currentRound} completed - Winner: ${winner || 'Draw'}`);

        // Emit round complete event
        eventBus.emit(GAME_CONSTANTS.EVENTS.TOURNAMENT_ROUND_COMPLETE, {
            round: this.currentRound,
            winner,
            tournament: this.getState(),
            isLastRound: this.currentRound === this.totalRounds
        });

        // Check if tournament is complete
        if (this.currentRound >= this.totalRounds) {
            return this.completeTournament();
        } else {
            // Move to next round
            this.currentRound++;
            return {
                success: true,
                tournament: this.getState(),
                nextRound: this.currentRound,
                isComplete: false
            };
        }
    }

    /**
     * Complete the tournament
     * @returns {object} Tournament completion result
     */
    completeTournament() {
        this.isComplete = true;
        this.isActive = false;
        this.tournamentEndTime = Date.now();

        // Determine champion
        const champion = this.determineChampion();
        this.championPlayerId = champion.player.id;
        this.isTied = champion.isTied;

        console.log(`🏆 TournamentModel: Tournament complete - Champion: ${champion.player.name}`);

        // Update player overall statistics
        this.updatePlayerOverallStats();

        // Emit tournament complete event
        eventBus.emit(GAME_CONSTANTS.EVENTS.TOURNAMENT_COMPLETE, {
            tournament: this.getState(),
            champion: champion,
            results: this.getTournamentResults()
        });

        // Auto-save tournament state
        storageModel.saveTournamentState(this.getState());

        return {
            success: true,
            tournament: this.getState(),
            champion,
            isComplete: true
        };
    }

    /**
     * Update player tournament scores
     * @param {string|null} winner - Round winner
     */
    updatePlayerTournamentScores(winner) {
        this.players.forEach(player => {
            if (winner === null) {
                // Draw
                player.tournamentDraws = (player.tournamentDraws || 0) + 1;
            } else if (player.symbol === winner) {
                // Win
                player.tournamentWins = (player.tournamentWins || 0) + 1;
            } else {
                // Loss
                player.tournamentLosses = (player.tournamentLosses || 0) + 1;
            }
        });
    }

    /**
     * Determine tournament champion
     * @returns {object} Champion information
     */
    determineChampion() {
        const player1 = this.players[0];
        const player2 = this.players[1];
        
        const player1Wins = player1.tournamentWins || 0;
        const player2Wins = player2.tournamentWins || 0;

        if (player1Wins > player2Wins) {
            return {
                player: player1,
                wins: player1Wins,
                isTied: false,
                margin: player1Wins - player2Wins
            };
        } else if (player2Wins > player1Wins) {
            return {
                player: player2,
                wins: player2Wins,
                isTied: false,
                margin: player2Wins - player1Wins
            };
        } else {
            // Tie - determine by other criteria
            const tiebreaker = this.resolveTie();
            return {
                player: tiebreaker.winner,
                wins: player1Wins, // Same for both
                isTied: tiebreaker.isTied,
                tiebreaker: tiebreaker.reason,
                margin: 0
            };
        }
    }

    /**
     * Resolve tournament tie
     * @returns {object} Tiebreaker result
     */
    resolveTie() {
        const player1 = this.players[0];
        const player2 = this.players[1];
        
        // Tiebreaker 1: Fewer losses
        const player1Losses = player1.tournamentLosses || 0;
        const player2Losses = player2.tournamentLosses || 0;
        
        if (player1Losses < player2Losses) {
            return { winner: player1, isTied: false, reason: 'Fewer losses' };
        } else if (player2Losses < player1Losses) {
            return { winner: player2, isTied: false, reason: 'Fewer losses' };
        }

        // Tiebreaker 2: More draws (defensive play)
        const player1Draws = player1.tournamentDraws || 0;
        const player2Draws = player2.tournamentDraws || 0;
        
        if (player1Draws > player2Draws) {
            return { winner: player1, isTied: false, reason: 'More draws' };
        } else if (player2Draws > player1Draws) {
            return { winner: player2, isTied: false, reason: 'More draws' };
        }

        // Perfect tie
        return { winner: player1, isTied: true, reason: 'Perfect tie' };
    }

    /**
     * Update player overall statistics
     */
    updatePlayerOverallStats() {
        this.players.forEach(player => {
            const wins = player.tournamentWins || 0;
            const losses = player.tournamentLosses || 0;
            const draws = player.tournamentDraws || 0;
            const tournamentDuration = this.getTournamentDuration();

            // Find the player model and update it
            // This would integrate with the actual PlayerModel instances
            // For now, we'll emit an event that controllers can handle
            eventBus.emit('tournament:update-player-stats', {
                playerId: player.id,
                playerName: player.name,
                wins,
                losses,
                draws,
                tournamentDuration,
                isChampion: this.championPlayerId === player.id
            });
        });
    }

    /**
     * Get current tournament state
     * @returns {object} Tournament state
     */
    getState() {
        return {
            // Basic info
            totalRounds: this.totalRounds,
            currentRound: this.currentRound,
            isActive: this.isActive,
            isComplete: this.isComplete,
            
            // Players
            players: this.players.map(player => ({ ...player })),
            
            // Results
            roundResults: [...this.roundResults],
            totalGames: this.totalGames,
            championPlayerId: this.championPlayerId,
            isTied: this.isTied,
            
            // Timing
            tournamentStartTime: this.tournamentStartTime,
            tournamentEndTime: this.tournamentEndTime,
            duration: this.getTournamentDuration(),
            
            // Progress
            progress: this.getProgress(),
            remainingRounds: this.getRemainingRounds(),
            
            // Statistics
            statistics: this.getTournamentStatistics()
        };
    }

    /**
     * Get tournament progress percentage
     * @returns {number} Progress percentage (0-100)
     */
    getProgress() {
        return Math.round((this.roundResults.length / this.totalRounds) * 100);
    }

    /**
     * Get remaining rounds
     * @returns {number} Number of remaining rounds
     */
    getRemainingRounds() {
        return Math.max(0, this.totalRounds - this.roundResults.length);
    }

    /**
     * Get tournament duration
     * @returns {number} Duration in milliseconds
     */
    getTournamentDuration() {
        if (!this.tournamentStartTime) return 0;
        const endTime = this.tournamentEndTime || Date.now();
        return endTime - this.tournamentStartTime;
    }

    /**
     * Get formatted tournament duration
     * @returns {string} Formatted duration
     */
    getFormattedDuration() {
        const duration = this.getTournamentDuration();
        const minutes = Math.floor(duration / 60000);
        const seconds = Math.floor((duration % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Get tournament statistics
     * @returns {object} Tournament statistics
     */
    getTournamentStatistics() {
        const totalRoundsPlayed = this.roundResults.length;
        const wins = {};
        const draws = this.roundResults.filter(r => r.winner === null).length;
        
        // Count wins per player
        this.players.forEach(player => {
            wins[player.symbol] = this.roundResults.filter(r => r.winner === player.symbol).length;
        });

        // Calculate averages
        const totalDuration = this.roundResults.reduce((sum, r) => sum + (r.duration || 0), 0);
        const averageRoundDuration = totalRoundsPlayed > 0 ? totalDuration / totalRoundsPlayed : 0;

        return {
            totalRoundsPlayed,
            wins,
            draws,
            averageRoundDuration,
            formattedAverageRoundDuration: this.formatDuration(averageRoundDuration),
            longestRound: Math.max(...this.roundResults.map(r => r.duration || 0), 0),
            shortestRound: totalRoundsPlayed > 0 ? Math.min(...this.roundResults.map(r => r.duration || 0)) : 0
        };
    }

    /**
     * Get tournament results summary
     * @returns {object} Tournament results
     */
    getTournamentResults() {
        const champion = this.determineChampion();
        const stats = this.getTournamentStatistics();
        
        return {
            champion,
            players: this.players.map(player => ({
                ...player,
                wins: player.tournamentWins || 0,
                losses: player.tournamentLosses || 0,
                draws: player.tournamentDraws || 0,
                winRate: this.getPlayerTournamentWinRate(player)
            })),
            statistics: stats,
            roundResults: [...this.roundResults],
            duration: this.getFormattedDuration(),
            totalRounds: this.totalRounds
        };
    }

    /**
     * Get player's tournament win rate
     * @param {object} player - Player object
     * @returns {number} Win rate percentage
     */
    getPlayerTournamentWinRate(player) {
        const totalGames = (player.tournamentWins || 0) + 
                          (player.tournamentLosses || 0) + 
                          (player.tournamentDraws || 0);
        
        if (totalGames === 0) return 0;
        return Math.round(((player.tournamentWins || 0) / totalGames) * 100);
    }

    /**
     * Get leaderboard
     * @returns {Array} Sorted leaderboard
     */
    getLeaderboard() {
        return this.players
            .map(player => ({
                ...player,
                wins: player.tournamentWins || 0,
                losses: player.tournamentLosses || 0,
                draws: player.tournamentDraws || 0,
                winRate: this.getPlayerTournamentWinRate(player),
                score: (player.tournamentWins || 0) * 3 + (player.tournamentDraws || 0) * 1 // 3 points for win, 1 for draw
            }))
            .sort((a, b) => {
                // Sort by score, then by win rate, then by fewer losses
                if (b.score !== a.score) return b.score - a.score;
                if (b.winRate !== a.winRate) return b.winRate - a.winRate;
                return a.losses - b.losses;
            });
    }

    /**
     * Pause tournament
     */
    pauseTournament() {
        if (!this.isActive) {
            console.warn('⚠️ TournamentModel: Cannot pause - tournament not active');
            return;
        }

        this.isActive = false;
        console.log('🏆 TournamentModel: Tournament paused');
        
        // Save tournament state
        storageModel.saveTournamentState(this.getState());
        
        eventBus.emit('tournament:paused', this.getState());
    }

    /**
     * Resume tournament
     */
    resumeTournament() {
        if (this.isActive || this.isComplete) {
            console.warn('⚠️ TournamentModel: Cannot resume - tournament is active or complete');
            return;
        }

        this.isActive = true;
        console.log('🏆 TournamentModel: Tournament resumed');
        
        eventBus.emit('tournament:resumed', this.getState());
    }

    /**
     * Quit tournament
     * @returns {object} Quit result
     */
    quitTournament() {
        const wasActive = this.isActive;
        
        this.isActive = false;
        this.isComplete = true;
        this.tournamentEndTime = Date.now();
        
        console.log('🏆 TournamentModel: Tournament quit');
        
        // Save final state
        storageModel.saveTournamentState(this.getState());
        
        eventBus.emit('tournament:quit', {
            tournament: this.getState(),
            wasActive,
            partialResults: this.getTournamentResults()
        });

        return {
            success: true,
            tournament: this.getState(),
            partialResults: this.getTournamentResults()
        };
    }

    /**
     * Get next round information
     * @returns {object} Next round info
     */
    getNextRoundInfo() {
        if (this.isComplete) {
            return null;
        }

        const nextRound = this.currentRound + (this.roundResults.length >= this.currentRound ? 1 : 0);
        
        return {
            roundNumber: nextRound,
            totalRounds: this.totalRounds,
            players: this.players,
            currentScores: this.getCurrentScores()
        };
    }

    /**
     * Get current tournament scores
     * @returns {object} Current scores
     */
    getCurrentScores() {
        return {
            [this.players[0].symbol]: this.players[0].tournamentWins || 0,
            [this.players[1].symbol]: this.players[1].tournamentWins || 0,
            draws: this.players[0].tournamentDraws || 0
        };
    }

    /**
     * Get round result by number
     * @param {number} roundNumber - Round number (1-based)
     * @returns {object|null} Round result or null
     */
    getRoundResult(roundNumber) {
        return this.roundResults.find(result => result.round === roundNumber) || null;
    }

    /**
     * Get win probability for each player based on current standings
     * @returns {object} Win probabilities
     */
    getWinProbabilities() {
        if (this.isComplete) {
            return null;
        }

        const remainingRounds = this.getRemainingRounds();
        const currentScores = this.getCurrentScores();
        
        const player1Wins = currentScores[this.players[0].symbol];
        const player2Wins = currentScores[this.players[1].symbol];
        
        // Simple probability calculation
        const scoreDifference = Math.abs(player1Wins - player2Wins);
        const canWin1 = player1Wins + remainingRounds > player2Wins;
        const canWin2 = player2Wins + remainingRounds > player1Wins;
        
        let prob1, prob2;
        
        if (!canWin1) {
            prob1 = 0;
            prob2 = 100;
        } else if (!canWin2) {
            prob1 = 100;
            prob2 = 0;
        } else {
            // Calculate based on current performance and remaining rounds
            const totalGames = Math.max(1, this.roundResults.length);
            const player1WinRate = (player1Wins / totalGames) * 100;
            const player2WinRate = (player2Wins / totalGames) * 100;
            
            prob1 = Math.min(100, Math.max(0, player1WinRate + (scoreDifference * 10)));
            prob2 = 100 - prob1;
        }

        return {
            [this.players[0].name]: Math.round(prob1),
            [this.players[1].name]: Math.round(prob2),
            remainingRounds,
            currentLeader: player1Wins > player2Wins ? this.players[0].name : 
                          player2Wins > player1Wins ? this.players[1].name : 'Tied'
        };
    }

    /**
     * Setup event handlers
     */
    setupEventHandlers() {
        // Listen for game end events during tournament
        this.gameEndSubscription = eventBus.on(GAME_CONSTANTS.EVENTS.GAME_ENDED, (data) => {
            if (this.isActive && !this.isComplete) {
                this.completeRound(data.winner, {
                    gameDuration: data.gameState.gameDuration,
                    moveCount: data.gameState.moveCount,
                    winningPattern: data.winningPattern
                });
            }
        });
    }

    /**
     * Clean up event handlers
     */
    cleanup() {
        if (this.gameEndSubscription) {
            this.gameEndSubscription.unsubscribe();
        }
    }

    /**
     * Format duration in milliseconds
     * @param {number} ms - Duration in milliseconds
     * @returns {string} Formatted duration
     */
    formatDuration(ms) {
        if (!ms) return '0:00';
        
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Export tournament data
     * @returns {object} Exportable tournament data
     */
    exportData() {
        return {
            // Configuration
            totalRounds: this.totalRounds,
            players: this.players,
            
            // State
            currentRound: this.currentRound,
            isActive: this.isActive,
            isComplete: this.isComplete,
            
            // Results
            roundResults: this.roundResults,
            totalGames: this.totalGames,
            championPlayerId: this.championPlayerId,
            isTied: this.isTied,
            
            // Timing
            tournamentStartTime: this.tournamentStartTime,
            tournamentEndTime: this.tournamentEndTime,
            
            // Metadata
            version: '1.0.0',
            exportTime: Date.now()
        };
    }

    /**
     * Import tournament data
     * @param {object} data - Tournament data to import
     * @returns {boolean} True if import was successful
     */
    importData(data) {
        try {
            // Validate data
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid tournament data format');
            }

            // Import configuration
            this.totalRounds = data.totalRounds;
            this.players = data.players || [];
            
            // Import state
            this.currentRound = data.currentRound || 1;
            this.isActive = data.isActive || false;
            this.isComplete = data.isComplete || false;
            
            // Import results
            this.roundResults = data.roundResults || [];
            this.totalGames = data.totalGames || 0;
            this.championPlayerId = data.championPlayerId || null;
            this.isTied = data.isTied || false;
            
            // Import timing
            this.tournamentStartTime = data.tournamentStartTime;
            this.tournamentEndTime = data.tournamentEndTime;

            console.log('🏆 TournamentModel: Tournament data imported successfully');
            return true;
            
        } catch (error) {
            console.error('❌ TournamentModel: Import failed:', error);
            return false;
        }
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            state: this.getState(),
            leaderboard: this.getLeaderboard(),
            winProbabilities: this.getWinProbabilities(),
            nextRound: this.getNextRoundInfo(),
            statistics: this.getTournamentStatistics()
        };
    }

    /**
     * Create tournament from saved state
     * @param {object} savedState - Saved tournament state
     * @returns {TournamentModel|null} Restored tournament or null
     */
    static fromSavedState(savedState) {
        try {
            if (!savedState || !savedState.players || !savedState.totalRounds) {
                return null;
            }

            const tournament = new TournamentModel(savedState.totalRounds, savedState.players);
            tournament.importData(savedState);
            
            console.log('🏆 TournamentModel: Tournament restored from saved state');
            return tournament;
            
        } catch (error) {
            console.error('❌ TournamentModel: Restore from saved state failed:', error);
            return null;
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TournamentModel;
} else {
    window.TournamentModel = TournamentModel;
}
