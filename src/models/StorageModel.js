/**
 * STORAGEMODEL.JS - localStorage Management
 * Centralized storage operations for game data persistence
 */

class StorageModel {
    constructor() {
        this.isStorageAvailable = this.checkStorageAvailability();
        this.storageQuota = this.getStorageQuota();
        
        if (!this.isStorageAvailable) {
            console.warn('⚠️ StorageModel: localStorage not available, data will not persist');
        } else {
            console.log('💾 StorageModel: Initialized with storage support');
        }
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} True if localStorage is available
     */
    checkStorageAvailability() {
        try {
            const testKey = '__test_storage__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            console.error('❌ StorageModel: localStorage not available:', error);
            return false;
        }
    }

    /**
     * Get estimated storage quota
     * @returns {object} Storage quota information
     */
    getStorageQuota() {
        if (!this.isStorageAvailable) {
            return { available: false };
        }

        try {
            // Estimate current usage
            let totalSize = 0;
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    totalSize += localStorage[key].length;
                }
            }

            return {
                available: true,
                estimatedUsage: totalSize,
                estimatedUsageKB: Math.round(totalSize / 1024),
                warningThreshold: 5 * 1024 * 1024, // 5MB warning
                errorThreshold: 10 * 1024 * 1024   // 10MB error
            };
        } catch (error) {
            return { available: false, error: error.message };
        }
    }

    /**
     * Save game state
     * @param {object} gameState - Game state to save
     * @returns {boolean} True if save was successful
     */
    saveGameState(gameState) {
        if (!this.isStorageAvailable) {
            console.warn('⚠️ StorageModel: Cannot save game state - storage not available');
            return false;
        }

        try {
            const saveData = {
                gameState,
                timestamp: Date.now(),
                version: '1.0.0'
            };

            localStorage.setItem(GAME_CONSTANTS.STORAGE_KEYS.GAME_STATE, JSON.stringify(saveData));
            console.log('💾 StorageModel: Game state saved successfully');
            
            // Emit save event
            eventBus.emit('storage:game-saved', saveData);
            
            return true;
            
        } catch (error) {
            console.error('❌ StorageModel: Save game state failed:', error);
            this.handleStorageError(error);
            return false;
        }
    }

    /**
     * Load game state
     * @returns {object|null} Game state or null if not found
     */
    loadGameState() {
        if (!this.isStorageAvailable) {
            return null;
        }

        try {
            const saveData = localStorage.getItem(GAME_CONSTANTS.STORAGE_KEYS.GAME_STATE);
            
            if (!saveData) {
                console.log('💾 StorageModel: No saved game state found');
                return null;
            }

            const data = JSON.parse(saveData);
            
            // Validate data structure
            if (!data.gameState || !data.timestamp) {
                throw new Error('Invalid save data format');
            }

            console.log('💾 StorageModel: Game state loaded successfully');
            
            // Emit load event
            eventBus.emit('storage:game-loaded', data);
            
            return data.gameState;
            
        } catch (error) {
            console.error('❌ StorageModel: Load game state failed:', error);
            return null;
        }
    }

    /**
     * Save tournament state
     * @param {object} tournamentState - Tournament state to save
     * @returns {boolean} True if save was successful
     */
    saveTournamentState(tournamentState) {
        if (!this.isStorageAvailable) {
            return false;
        }

        try {
            const saveData = {
                tournamentState,
                timestamp: Date.now(),
                version: '1.0.0'
            };

            localStorage.setItem(GAME_CONSTANTS.STORAGE_KEYS.TOURNAMENT_STATE, JSON.stringify(saveData));
            console.log('💾 StorageModel: Tournament state saved successfully');
            
            return true;
            
        } catch (error) {
            console.error('❌ StorageModel: Save tournament state failed:', error);
            this.handleStorageError(error);
            return false;
        }
    }

    /**
     * Load tournament state
     * @returns {object|null} Tournament state or null if not found
     */
    loadTournamentState() {
        if (!this.isStorageAvailable) {
            return null;
        }

        try {
            const saveData = localStorage.getItem(GAME_CONSTANTS.STORAGE_KEYS.TOURNAMENT_STATE);
            
            if (!saveData) {
                return null;
            }

            const data = JSON.parse(saveData);
            console.log('💾 StorageModel: Tournament state loaded successfully');
            
            return data.tournamentState;
            
        } catch (error) {
            console.error('❌ StorageModel: Load tournament state failed:', error);
            return null;
        }
    }

    /**
     * Save application settings
     * @param {object} settings - App settings to save
     * @returns {boolean} True if save was successful
     */
    saveSettings(settings) {
        if (!this.isStorageAvailable) {
            return false;
        }

        try {
            const saveData = {
                settings,
                timestamp: Date.now(),
                version: '1.0.0'
            };

            localStorage.setItem(GAME_CONSTANTS.STORAGE_KEYS.APP_SETTINGS, JSON.stringify(saveData));
            console.log('💾 StorageModel: Settings saved successfully');
            
            return true;
            
        } catch (error) {
            console.error('❌ StorageModel: Save settings failed:', error);
            return false;
        }
    }

    /**
     * Load application settings
     * @returns {object} App settings with defaults
     */
    loadSettings() {
        const defaultSettings = {
            soundEnabled: true,
            animationsEnabled: true,
            theme: 'vintage',
            difficulty: GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM,
            autoSave: true,
            showHints: true,
            celebrationLevel: 'normal' // 'minimal', 'normal', 'epic'
        };

        if (!this.isStorageAvailable) {
            return defaultSettings;
        }

        try {
            const saveData = localStorage.getItem(GAME_CONSTANTS.STORAGE_KEYS.APP_SETTINGS);
            
            if (!saveData) {
                return defaultSettings;
            }

            const data = JSON.parse(saveData);
            const settings = { ...defaultSettings, ...data.settings };
            
            console.log('💾 StorageModel: Settings loaded successfully');
            return settings;
            
        } catch (error) {
            console.error('❌ StorageModel: Load settings failed:', error);
            return defaultSettings;
        }
    }

    /**
     * Save last played players for quick access
     * @param {Array} players - Array of player data
     * @returns {boolean} True if save was successful
     */
    saveLastPlayers(players) {
        if (!this.isStorageAvailable) {
            return false;
        }

        try {
            const saveData = {
                players: players.map(player => ({
                    name: player.name,
                    symbol: player.symbol,
                    id: player.id
                })),
                timestamp: Date.now()
            };

            localStorage.setItem(GAME_CONSTANTS.STORAGE_KEYS.LAST_PLAYERS, JSON.stringify(saveData));
            console.log('💾 StorageModel: Last players saved successfully');
            
            return true;
            
        } catch (error) {
            console.error('❌ StorageModel: Save last players failed:', error);
            return false;
        }
    }

    /**
     * Load last played players
     * @returns {Array} Array of last player data
     */
    loadLastPlayers() {
        if (!this.isStorageAvailable) {
            return [];
        }

        try {
            const saveData = localStorage.getItem(GAME_CONSTANTS.STORAGE_KEYS.LAST_PLAYERS);
            
            if (!saveData) {
                return [];
            }

            const data = JSON.parse(saveData);
            console.log('💾 StorageModel: Last players loaded successfully');
            
            return data.players || [];
            
        } catch (error) {
            console.error('❌ StorageModel: Load last players failed:', error);
            return [];
        }
    }

    /**
     * Clear all game data
     * @param {boolean} keepSettings - Whether to keep app settings
     * @returns {boolean} True if clear was successful
     */
    clearAllData(keepSettings = false) {
        if (!this.isStorageAvailable) {
            return false;
        }

        try {
            const keysToRemove = [
                GAME_CONSTANTS.STORAGE_KEYS.GAME_STATE,
                GAME_CONSTANTS.STORAGE_KEYS.TOURNAMENT_STATE,
                GAME_CONSTANTS.STORAGE_KEYS.LAST_PLAYERS
            ];

            if (!keepSettings) {
                keysToRemove.push(GAME_CONSTANTS.STORAGE_KEYS.APP_SETTINGS);
            }

            // Remove specific keys
            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
            });

            // Remove all player data
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS)) {
                    localStorage.removeItem(key);
                }
            });

            console.log('💾 StorageModel: All data cleared successfully');
            
            // Emit clear event
            eventBus.emit('storage:data-cleared', { keepSettings });
            
            return true;
            
        } catch (error) {
            console.error('❌ StorageModel: Clear data failed:', error);
            return false;
        }
    }

    /**
     * Export all data for backup
     * @returns {object} All exportable data
     */
    exportAllData() {
        if (!this.isStorageAvailable) {
            return null;
        }

        try {
            const exportData = {
                gameState: this.loadGameState(),
                tournamentState: this.loadTournamentState(),
                settings: this.loadSettings(),
                lastPlayers: this.loadLastPlayers(),
                players: {},
                exportTimestamp: Date.now(),
                version: '1.0.0'
            };

            // Export all player data
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS)) {
                    const playerId = key.replace(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS + '_', '');
                    exportData.players[playerId] = JSON.parse(localStorage.getItem(key));
                }
            });

            console.log('💾 StorageModel: All data exported successfully');
            return exportData;
            
        } catch (error) {
            console.error('❌ StorageModel: Export data failed:', error);
            return null;
        }
    }

    /**
     * Import all data from backup
     * @param {object} data - Data to import
     * @returns {boolean} True if import was successful
     */
    importAllData(data) {
        if (!this.isStorageAvailable) {
            return false;
        }

        try {
            // Validate import data
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid import data format');
            }

            // Clear existing data
            this.clearAllData(false);

            // Import game state
            if (data.gameState) {
                this.saveGameState(data.gameState);
            }

            // Import tournament state
            if (data.tournamentState) {
                this.saveTournamentState(data.tournamentState);
            }

            // Import settings
            if (data.settings) {
                this.saveSettings(data.settings);
            }

            // Import last players
            if (data.lastPlayers) {
                this.saveLastPlayers(data.lastPlayers);
            }

            // Import player data
            if (data.players) {
                Object.keys(data.players).forEach(playerId => {
                    const playerData = data.players[playerId];
                    const storageKey = `${GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS}_${playerId}`;
                    localStorage.setItem(storageKey, JSON.stringify(playerData));
                });
            }

            console.log('💾 StorageModel: All data imported successfully');
            
            // Emit import event
            eventBus.emit('storage:data-imported', data);
            
            return true;
            
        } catch (error) {
            console.error('❌ StorageModel: Import data failed:', error);
            return false;
        }
    }

    /**
     * Handle storage errors (quota exceeded, etc.)
     * @param {Error} error - Storage error
     */
    handleStorageError(error) {
        if (error.name === 'QuotaExceededError') {
            console.error('❌ StorageModel: Storage quota exceeded');
            
            // Emit quota exceeded event
            eventBus.emit('storage:quota-exceeded', {
                error,
                currentUsage: this.getStorageQuota()
            });
            
            // Try to free up space
            this.cleanupOldData();
            
        } else {
            console.error('❌ StorageModel: Storage error:', error);
            
            eventBus.emit('storage:error', {
                error,
                errorType: error.name
            });
        }
    }

    /**
     * Clean up old data to free storage space
     */
    cleanupOldData() {
        try {
            // Remove old temporary data
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith('temp_') || key.startsWith('cache_')) {
                    localStorage.removeItem(key);
                }
            });

            // Keep only most recent player data (limit to 50 players)
            const playerKeys = Object.keys(localStorage)
                .filter(key => key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS))
                .map(key => {
                    const data = JSON.parse(localStorage.getItem(key));
                    return {
                        key,
                        lastUpdated: data.lastUpdated || data.createdAt || 0
                    };
                })
                .sort((a, b) => b.lastUpdated - a.lastUpdated);

            // Remove oldest players if more than 50
            if (playerKeys.length > 50) {
                const keysToRemove = playerKeys.slice(50);
                keysToRemove.forEach(({ key }) => {
                    localStorage.removeItem(key);
                });
                
                console.log(`💾 StorageModel: Cleaned up ${keysToRemove.length} old player records`);
            }

        } catch (error) {
            console.error('❌ StorageModel: Cleanup failed:', error);
        }
    }

    /**
     * Get storage usage statistics
     * @returns {object} Storage usage information
     */
    getUsageStats() {
        if (!this.isStorageAvailable) {
            return { available: false };
        }

        try {
            let gameStateSize = 0;
            let playerDataSize = 0;
            let settingsSize = 0;
            let otherSize = 0;

            Object.keys(localStorage).forEach(key => {
                const size = localStorage[key].length;
                
                if (key === GAME_CONSTANTS.STORAGE_KEYS.GAME_STATE || 
                    key === GAME_CONSTANTS.STORAGE_KEYS.TOURNAMENT_STATE) {
                    gameStateSize += size;
                } else if (key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS)) {
                    playerDataSize += size;
                } else if (key === GAME_CONSTANTS.STORAGE_KEYS.APP_SETTINGS || 
                          key === GAME_CONSTANTS.STORAGE_KEYS.LAST_PLAYERS) {
                    settingsSize += size;
                } else {
                    otherSize += size;
                }
            });

            const totalSize = gameStateSize + playerDataSize + settingsSize + otherSize;

            return {
                available: true,
                totalSize,
                totalSizeKB: Math.round(totalSize / 1024),
                breakdown: {
                    gameState: { size: gameStateSize, sizeKB: Math.round(gameStateSize / 1024) },
                    playerData: { size: playerDataSize, sizeKB: Math.round(playerDataSize / 1024) },
                    settings: { size: settingsSize, sizeKB: Math.round(settingsSize / 1024) },
                    other: { size: otherSize, sizeKB: Math.round(otherSize / 1024) }
                },
                itemCount: Object.keys(localStorage).length,
                playerCount: Object.keys(localStorage).filter(key => 
                    key.startsWith(GAME_CONSTANTS.STORAGE_KEYS.PLAYER_STATS)).length
            };
            
        } catch (error) {
            console.error('❌ StorageModel: Get usage stats failed:', error);
            return { available: false, error: error.message };
        }
    }

    /**
     * Check if storage is nearly full
     * @returns {boolean} True if storage is near capacity
     */
    isStorageNearFull() {
        const quota = this.getStorageQuota();
        return quota.available && 
               quota.estimatedUsage > quota.warningThreshold;
    }

    /**
     * Backup data to downloadable file
     * @returns {string|null} Backup data as JSON string
     */
    createBackup() {
        const exportData = this.exportAllData();
        if (!exportData) {
            return null;
        }

        try {
            return JSON.stringify(exportData, null, 2);
        } catch (error) {
            console.error('❌ StorageModel: Create backup failed:', error);
            return null;
        }
    }

    /**
     * Restore data from backup string
     * @param {string} backupString - JSON backup string
     * @returns {boolean} True if restore was successful
     */
    restoreFromBackup(backupString) {
        try {
            const backupData = JSON.parse(backupString);
            return this.importAllData(backupData);
        } catch (error) {
            console.error('❌ StorageModel: Restore from backup failed:', error);
            return false;
        }
    }

    /**
     * Download backup file
     */
    downloadBackup() {
        const backup = this.createBackup();
        if (!backup) {
            console.error('❌ StorageModel: Failed to create backup for download');
            return;
        }

        try {
            const blob = new Blob([backup], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tictactoe-backup-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            console.log('💾 StorageModel: Backup downloaded successfully');
            
        } catch (error) {
            console.error('❌ StorageModel: Download backup failed:', error);
        }
    }

    /**
     * Auto-save current game state (throttled)
     */
    autoSave() {
        // Throttle auto-save to prevent excessive storage operations
        if (this.autoSaveTimeout) {
            clearTimeout(this.autoSaveTimeout);
        }

        this.autoSaveTimeout = setTimeout(() => {
            const settings = this.loadSettings();
            if (settings.autoSave) {
                // Get current game state from global app
                if (window.app && window.app.gameController) {
                    const gameState = window.app.gameController.getGameState();
                    this.saveGameState(gameState);
                }
            }
        }, 2000); // Save 2 seconds after last change
    }

    /**
     * Get all storage keys used by the app
     * @returns {Array} Array of storage keys
     */
    getAllStorageKeys() {
        return Object.keys(localStorage).filter(key => 
            Object.values(GAME_CONSTANTS.STORAGE_KEYS).some(prefix => 
                key.startsWith(prefix)
            )
        );
    }

    /**
     * Validate storage data integrity
     * @returns {object} Validation result
     */
    validateStorageIntegrity() {
        if (!this.isStorageAvailable) {
            return { valid: false, reason: 'Storage not available' };
        }

        try {
            const issues = [];
            
            // Check each storage key
            this.getAllStorageKeys().forEach(key => {
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (!data || typeof data !== 'object') {
                        issues.push(`Invalid data format in key: ${key}`);
                    }
                } catch (error) {
                    issues.push(`Corrupted data in key: ${key}`);
                }
            });

            return {
                valid: issues.length === 0,
                issues,
                checkedKeys: this.getAllStorageKeys().length
            };
            
        } catch (error) {
            return {
                valid: false,
                reason: 'Validation failed',
                error: error.message
            };
        }
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            storageAvailable: this.isStorageAvailable,
            quota: this.getStorageQuota(),
            usageStats: this.getUsageStats(),
            allKeys: this.getAllStorageKeys(),
            integrity: this.validateStorageIntegrity()
        };
    }
}

// Create global storage instance
const storageModel = new StorageModel();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StorageModel, storageModel };
} else {
    window.StorageModel = StorageModel;
    window.storageModel = storageModel;
}
