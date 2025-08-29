/**
 * PLAYERMODEL.JS - Player Data and Statistics Management
 * Manages individual player information, scores, and statistics
 */

class PlayerModel {
    constructor(name, symbol = GAME_CONSTANTS.PLAYER_SYMBOLS.X) {
        // Validate inputs
        const nameValidation = Validator.validatePlayerName(name);
        if (!nameValidation.isValid) {
            throw new Error(`Invalid player name: ${nameValidation.errors[0]}`);
        }

        // Core player data
        this.name = nameValidation.sanitized;
        this.symbol = symbol;
        this.id = this.generatePlayerId();
        this.createdAt = Date.now();
        
        // Game statistics
        this.wins = 0;
        this.losses = 0;
        this.draws = 0;
        this.gamesPlayed = 0;
        
        // Streak tracking
        this.currentWinStreak = 0;
        this.maxWinStreak = 0;
        this.currentLossStreak = 0;
        this.maxLossStreak = 0;
        
        // Performance metrics
        this.totalPlayTime = 0;           // Total time spent playing (ms)
        this.averageGameTime = 0;         // Average game duration (ms)
        this.fastestWin = null;           // Fastest win time (ms)
        this.longestGame = null;          // Longest game time (ms)
        
        // Advanced statistics
        this.firstMoveAdvantage = 0;      // Win rate when going first
        this.totalMoves = 0;              // Total moves made across all games
        this.averageMovesPerGame = 0;     // Average moves per game
        
        console.log(`👤 PlayerModel: Created player '${this.name}' with symbol '${this.symbol}'`);
    }

    /**
     * Update player score after a game
     * @param {string} result - Game result ('win', 'loss', 'draw')
     * @param {object} gameData - Additional game data
     */
    updateScore(result, gameData = {}) {
        const { 
            gameDuration = 0, 
            movesCount = 0, 
            wentFirst = false,
            winningPattern = null 
        } = gameData;

        // Update basic statistics
        this.gamesPlayed++;
        this.totalPlayTime += gameDuration;
        this.totalMoves += movesCount;

        switch (result) {
            case 'win':
                this.wins++;
                this.currentWinStreak++;
                this.currentLossStreak = 0;
                
                // Update max win streak
                if (this.currentWinStreak > this.maxWinStreak) {
                    this.maxWinStreak = this.currentWinStreak;
                }
                
                // Track fastest win
                if (!this.fastestWin || gameDuration < this.fastestWin) {
                    this.fastestWin = gameDuration;
                }
                
                // Track first move advantage
                if (wentFirst) {
                    this.firstMoveAdvantage++;
                }
                
                break;
                
            case 'loss':
                this.losses++;
                this.currentLossStreak++;
                this.currentWinStreak = 0;
                
                // Update max loss streak
                if (this.currentLossStreak > this.maxLossStreak) {
                    this.maxLossStreak = this.currentLossStreak;
                }
                break;
                
            case 'draw':
                this.draws++;
                this.currentWinStreak = 0;
                this.currentLossStreak = 0;
                break;
        }

        // Update longest game
        if (!this.longestGame || gameDuration > this.longestGame) {
            this.longestGame = gameDuration;
        }

        // Recalculate averages
        this.updateAverages();

        // Emit player score update event
        eventBus.emit(GAME_CONSTANTS.EVENTS.PLAYER_SCORE_UPDATED, {
            player: this,
            result,
            gameData
        });

        console.log(`👤 PlayerModel: ${this.name} score updated - ${result.toUpperCase()}`);
        
        // Auto-save to storage
        this.saveToStorage();
    }

    /**
     * Get player win rate
     * @returns {number} Win rate as percentage (0-100)
     */
    getWinRate() {
        if (this.gamesPlayed === 0) return 0;
        return Math.round((this.wins / this.gamesPlayed) * 100);
    }

    /**
     * Get player loss rate
     * @returns {number} Loss rate as percentage (0-100)
     */
    getLossRate() {
        if (this.gamesPlayed === 0) return 0;
        return Math.round((this.losses / this.gamesPlayed) * 100);
    }

    /**
     * Get player draw rate
     * @returns {number} Draw rate as percentage (0-100)
     */
    getDrawRate() {
        if (this.gamesPlayed === 0) return 0;
        return Math.round((this.draws / this.gamesPlayed) * 100);
    }

    /**
     * Get first move advantage rate
     * @returns {number} First move win rate as percentage
     */
    getFirstMoveAdvantageRate() {
        if (this.gamesPlayed === 0) return 0;
        return Math.round((this.firstMoveAdvantage / this.gamesPlayed) * 100);
    }

    /**
     * Get complete player statistics
     * @returns {object} Complete statistics object
     */
    getStatistics() {
        return {
            // Basic info
            name: this.name,
            symbol: this.symbol,
            id: this.id,
            createdAt: this.createdAt,
            
            // Game results
            wins: this.wins,
            losses: this.losses,
            draws: this.draws,
            gamesPlayed: this.gamesPlayed,
            
            // Rates
            winRate: this.getWinRate(),
            lossRate: this.getLossRate(),
            drawRate: this.getDrawRate(),
            
            // Streaks
            currentWinStreak: this.currentWinStreak,
            maxWinStreak: this.maxWinStreak,
            currentLossStreak: this.currentLossStreak,
            maxLossStreak: this.maxLossStreak,
            
            // Performance
            totalPlayTime: this.totalPlayTime,
            averageGameTime: this.averageGameTime,
            fastestWin: this.fastestWin,
            longestGame: this.longestGame,
            
            // Advanced
            firstMoveAdvantageRate: this.getFirstMoveAdvantageRate(),
            totalMoves: this.totalMoves,
            averageMovesPerGame: this.averageMovesPerGame,
            
            // Formatted values
            formatted: {
                totalPlayTime: this.formatDuration(this.totalPlayTime),
                averageGameTime: this.formatDuration(this.averageGameTime),
                fastestWin: this.formatDuration(this.fastestWin),
                longestGame: this.formatDuration(this.longestGame)
            }
        };
    }

    /**
     * Reset all player statistics
     */
    resetStats() {
        this.wins = 0;
        this.losses = 0;
        this.draws = 0;
        this.gamesPlayed = 0;
        this.currentWinStreak = 0;
        this.maxWinStreak = 0;
        this.currentLossStreak = 0;
        this.maxLossStreak = 0;
        this.totalPlayTime = 0;
        this.averageGameTime = 0;
        this.fastestWin = null;
        this.longestGame = null;
        this.firstMoveAdvantage = 0;
        this.totalMoves = 0;
        this.averageMovesPerGame = 0;
        
        console.log(`👤 PlayerModel: ${this.name} statistics reset`);
        this.saveToStorage();
    }

    /**
     * Update calculated averages
     */
    updateAverages() {
        if (this.gamesPlayed > 0) {
            this.averageGameTime = Math.round(this.totalPlayTime / this.gamesPlayed);
            this.averageMovesPerGame = Math.round(this.totalMoves / this.gamesPlayed);
        }
    }

    /**
     * Format duration in milliseconds to readable string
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
     * Generate unique player ID
     * @returns {string} Unique player ID
     */
    generatePlayerId() {
        return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Get player rank based on performance
     * @returns {object} Rank information
     */
    getRank() {
        const winRate = this.getWinRate();
        const gamesPlayed = this.gamesPlayed;
        
        let rank, title, color;
        
        if (gamesPlayed < 5) {
            rank = 'Beginner';
            title = '🌱 New Player';
            color = '#10B981';
        } else if (winRate >= 80) {
            rank = 'Master';
            title = '👑 Tic Tac Toe Master';
            color = '#F59E0B';
        } else if (winRate >= 60) {
            rank = 'Expert';
            title = '⭐ Expert Player';
            color = '#8B5CF6';
        } else if (winRate >= 40) {
            rank = 'Intermediate';
            title = '🎯 Skilled Player';
            color = '#3B82F6';
        } else {
            rank = 'Novice';
            title = '🎮 Learning Player';
            color = '#EF4444';
        }
        
        return { rank, title, color, winRate, gamesPlayed };
    }

    /**
     * Get achievements based on statistics
     * @returns {Array} Array of achievements
     */
    getAchievements() {
        const achievements = [];
        
        // Win-based achievements
        if (this.wins >= 100) achievements.push({ title: 'Centurion', description: 'Win 100 games', icon: '💯' });
        else if (this.wins >= 50) achievements.push({ title: 'Champion', description: 'Win 50 games', icon: '🏆' });
        else if (this.wins >= 10) achievements.push({ title: 'Winner', description: 'Win 10 games', icon: '🥇' });
        else if (this.wins >= 1) achievements.push({ title: 'First Victory', description: 'Win your first game', icon: '🎉' });
        
        // Streak achievements
        if (this.maxWinStreak >= 10) achievements.push({ title: 'Unstoppable', description: 'Win 10 games in a row', icon: '🔥' });
        else if (this.maxWinStreak >= 5) achievements.push({ title: 'On Fire', description: 'Win 5 games in a row', icon: '⚡' });
        else if (this.maxWinStreak >= 3) achievements.push({ title: 'Hat Trick', description: 'Win 3 games in a row', icon: '🎩' });
        
        // Game count achievements
        if (this.gamesPlayed >= 1000) achievements.push({ title: 'Dedicated', description: 'Play 1000 games', icon: '🎯' });
        else if (this.gamesPlayed >= 100) achievements.push({ title: 'Veteran', description: 'Play 100 games', icon: '🛡️' });
        else if (this.gamesPlayed >= 50) achievements.push({ title: 'Regular', description: 'Play 50 games', icon: '📊' });
        
        // Performance achievements
        if (this.getWinRate() >= 90 && this.gamesPlayed >= 10) {
            achievements.push({ title: 'Perfectionist', description: '90%+ win rate', icon: '💎' });
        }
        
        if (this.fastestWin && this.fastestWin < 30000) { // Under 30 seconds
            achievements.push({ title: 'Speed Demon', description: 'Win in under 30 seconds', icon: '⚡' });
        }
        
        return achievements;
    }

    /**
     * Save player data to localStorage
     */
    saveToStorage() {
        try {
            const playerData = this.exportData();
            const storageKey = `${GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS}_${this.id}`;
            localStorage.setItem(storageKey, JSON.stringify(playerData));
            
        } catch (error) {
            console.error('❌ PlayerModel: Save to storage failed:', error);
        }
    }

    /**
     * Load player data from localStorage
     * @param {string} playerId - Player ID to load
     * @returns {PlayerModel|null} Loaded player or null
     */
    static loadFromStorage(playerId) {
        try {
            const storageKey = `${GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS}_${playerId}`;
            const playerData = localStorage.getItem(storageKey);
            
            if (!playerData) {
                return null;
            }

            const data = JSON.parse(playerData);
            const player = new PlayerModel(data.name, data.symbol);
            player.importData(data);
            
            console.log(`👤 PlayerModel: Loaded player '${player.name}' from storage`);
            return player;
            
        } catch (error) {
            console.error('❌ PlayerModel: Load from storage failed:', error);
            return null;
        }
    }

    /**
     * Load player by name (for quick access)
     * @param {string} playerName - Player name to search for
     * @returns {PlayerModel|null} Found player or null
     */
    static loadByName(playerName) {
        try {
            // Get all player keys from localStorage
            const playerKeys = Object.keys(localStorage)
                .filter(key => key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS));
            
            for (const key of playerKeys) {
                const playerData = JSON.parse(localStorage.getItem(key));
                if (playerData.name === playerName) {
                    const player = new PlayerModel(playerData.name, playerData.symbol);
                    player.importData(playerData);
                    return player;
                }
            }
            
            return null;
            
        } catch (error) {
            console.error('❌ PlayerModel: Load by name failed:', error);
            return null;
        }
    }

    /**
     * Export player data for saving
     * @returns {object} Serializable player data
     */
    exportData() {
        return {
            // Basic info
            name: this.name,
            symbol: this.symbol,
            id: this.id,
            createdAt: this.createdAt,
            
            // Statistics
            wins: this.wins,
            losses: this.losses,
            draws: this.draws,
            gamesPlayed: this.gamesPlayed,
            
            // Streaks
            currentWinStreak: this.currentWinStreak,
            maxWinStreak: this.maxWinStreak,
            currentLossStreak: this.currentLossStreak,
            maxLossStreak: this.maxLossStreak,
            
            // Performance
            totalPlayTime: this.totalPlayTime,
            averageGameTime: this.averageGameTime,
            fastestWin: this.fastestWin,
            longestGame: this.longestGame,
            firstMoveAdvantage: this.firstMoveAdvantage,
            totalMoves: this.totalMoves,
            averageMovesPerGame: this.averageMovesPerGame,
            
            // Metadata
            version: '1.0.0',
            lastUpdated: Date.now()
        };
    }

    /**
     * Import player data
     * @param {object} data - Player data to import
     * @returns {boolean} True if import was successful
     */
    importData(data) {
        try {
            // Validate data
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid player data format');
            }

            // Import all statistics
            this.wins = data.wins || 0;
            this.losses = data.losses || 0;
            this.draws = data.draws || 0;
            this.gamesPlayed = data.gamesPlayed || 0;
            this.currentWinStreak = data.currentWinStreak || 0;
            this.maxWinStreak = data.maxWinStreak || 0;
            this.currentLossStreak = data.currentLossStreak || 0;
            this.maxLossStreak = data.maxLossStreak || 0;
            this.totalPlayTime = data.totalPlayTime || 0;
            this.averageGameTime = data.averageGameTime || 0;
            this.fastestWin = data.fastestWin || null;
            this.longestGame = data.longestGame || null;
            this.firstMoveAdvantage = data.firstMoveAdvantage || 0;
            this.totalMoves = data.totalMoves || 0;
            this.averageMovesPerGame = data.averageMovesPerGame || 0;
            
            // Import metadata if available
            if (data.id) this.id = data.id;
            if (data.createdAt) this.createdAt = data.createdAt;
            
            console.log(`👤 PlayerModel: ${this.name} data imported successfully`);
            return true;
            
        } catch (error) {
            console.error('❌ PlayerModel: Import failed:', error);
            return false;
        }
    }

    /**
     * Compare this player with another player
     * @param {PlayerModel} otherPlayer - Player to compare with
     * @returns {object} Comparison result
     */
    compareWith(otherPlayer) {
        return {
            winRate: {
                this: this.getWinRate(),
                other: otherPlayer.getWinRate(),
                winner: this.getWinRate() > otherPlayer.getWinRate() ? this.name : otherPlayer.name
            },
            gamesPlayed: {
                this: this.gamesPlayed,
                other: otherPlayer.gamesPlayed,
                winner: this.gamesPlayed > otherPlayer.gamesPlayed ? this.name : otherPlayer.name
            },
            maxWinStreak: {
                this: this.maxWinStreak,
                other: otherPlayer.maxWinStreak,
                winner: this.maxWinStreak > otherPlayer.maxWinStreak ? this.name : otherPlayer.name
            },
            averageGameTime: {
                this: this.averageGameTime,
                other: otherPlayer.averageGameTime,
                winner: this.averageGameTime < otherPlayer.averageGameTime ? this.name : otherPlayer.name
            }
        };
    }

    /**
     * Get player's performance trend
     * @param {number} recentGames - Number of recent games to analyze
     * @returns {object} Performance trend
     */
    getPerformanceTrend(recentGames = 10) {
        // This would require game history - placeholder for future implementation
        return {
            trend: 'stable', // 'improving', 'declining', 'stable'
            recentWinRate: this.getWinRate(),
            recommendation: this.getRecommendation()
        };
    }

    /**
     * Get personalized recommendation for player
     * @returns {string} Recommendation message
     */
    getRecommendation() {
        const winRate = this.getWinRate();
        const gamesPlayed = this.gamesPlayed;
        
        if (gamesPlayed < 5) {
            return "Keep playing to improve your skills! 🌱";
        } else if (winRate >= 80) {
            return "Excellent performance! Try tournament mode! 👑";
        } else if (winRate >= 60) {
            return "Great job! Challenge yourself with hard AI! ⭐";
        } else if (winRate >= 40) {
            return "Good progress! Practice with medium AI! 🎯";
        } else {
            return "Keep practicing with easy AI to improve! 💪";
        }
    }

    /**
     * Create player from minimal data
     * @param {string} name - Player name
     * @param {string} symbol - Player symbol
     * @returns {PlayerModel} New player instance
     */
    static createPlayer(name, symbol = GAME_CONSTANTS.PLAYER_SYMBOLS.X) {
        // Try to load existing player first
        const existingPlayer = PlayerModel.loadByName(name);
        if (existingPlayer) {
            existingPlayer.symbol = symbol; // Update symbol for current game
            return existingPlayer;
        }
        
        // Create new player
        const player = new PlayerModel(name, symbol);
        
        // Emit player created event
        eventBus.emit(GAME_CONSTANTS.EVENTS.PLAYER_CREATED, {
            player: player
        });
        
        return player;
    }

    /**
     * Get all saved players
     * @returns {Array} Array of player data
     */
    static getAllPlayers() {
        try {
            const playerKeys = Object.keys(localStorage)
                .filter(key => key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS));
            
            const players = playerKeys.map(key => {
                const data = JSON.parse(localStorage.getItem(key));
                return {
                    id: data.id,
                    name: data.name,
                    wins: data.wins || 0,
                    gamesPlayed: data.gamesPlayed || 0,
                    winRate: data.gamesPlayed > 0 ? Math.round((data.wins / data.gamesPlayed) * 100) : 0,
                    lastPlayed: data.lastUpdated || data.createdAt
                };
            });
            
            // Sort by last played
            return players.sort((a, b) => b.lastPlayed - a.lastPlayed);
            
        } catch (error) {
            console.error('❌ PlayerModel: Get all players failed:', error);
            return [];
        }
    }

    /**
     * Delete player data from storage
     */
    deleteFromStorage() {
        try {
            const storageKey = `${GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS}_${this.id}`;
            localStorage.removeItem(storageKey);
            console.log(`👤 PlayerModel: ${this.name} data deleted from storage`);
        } catch (error) {
            console.error('❌ PlayerModel: Delete from storage failed:', error);
        }
    }

    /**
     * Get formatted display name with rank
     * @returns {string} Display name with rank
     */
    getDisplayName() {
        const rank = this.getRank();
        return `${rank.title} ${this.name}`;
    }

    /**
     * Clone player (for game setup)
     * @returns {PlayerModel} Cloned player
     */
    clone() {
        const clonedPlayer = new PlayerModel(this.name, this.symbol);
        clonedPlayer.importData(this.exportData());
        return clonedPlayer;
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            basicInfo: {
                name: this.name,
                symbol: this.symbol,
                id: this.id
            },
            statistics: this.getStatistics(),
            rank: this.getRank(),
            achievements: this.getAchievements(),
            storageKey: `${GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS}_${this.id}`
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PlayerModel;
} else {
    window.PlayerModel = PlayerModel;
}
