/**
 * MENUCONTROLLER.JS - Menu Navigation Logic
 * Handles main menu interactions and navigation
 */

class MenuController {
    constructor(mainMenuView, appController) {
        this.mainMenuView = mainMenuView;
        this.appController = appController;
        this.isActive = false;
        
        this.setupEventHandlers();
        console.log('🏠 MenuController: Created');
    }

    /**
     * Activate menu controller
     */
    activate() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.setupMenuEventHandlers();
        
        console.log('🏠 MenuController: Activated');
    }

    /**
     * Deactivate menu controller
     */
    deactivate() {
        if (!this.isActive) return;
        
        this.isActive = false;
        console.log('🏠 MenuController: Deactivated');
    }

    /**
     * Setup event handlers for menu
     */
    setupEventHandlers() {
        // Listen for screen navigation to main menu
        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.MAIN_MENU}:shown`, (data) => {
            this.handleMainMenuShown(data);
        });

        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.MAIN_MENU}:hidden`, () => {
            this.handleMainMenuHidden();
        });

        // Listen for game mode selection from main menu view
        eventBus.on('navigation:game-mode-selected', (data) => {
            this.handleGameModeSelection(data);
        });

        // Listen for stats and settings requests
        eventBus.on('popup:show-stats', (data) => {
            this.handleShowStats(data);
        });

        eventBus.on('popup:show-settings', (data) => {
            this.handleShowSettings(data);
        });

        // Listen for settings changes
        eventBus.on('settings:changed', (newSettings) => {
            this.applySettings(newSettings);
        });

        // Listen for returning to main menu from other screens
        eventBus.on('app:return-to-menu', (data) => {
            this.handleReturnToMenu(data);
        });
    }

    /**
     * Setup menu-specific event handlers (when menu is active)
     */
    setupMenuEventHandlers() {
        // Additional handlers that are only active when menu is shown
        // These could include keyboard shortcuts, analytics, etc.
    }

    /**
     * Handle main menu being shown
     * @param {object} data - Screen show data
     */
    handleMainMenuShown(data) {
        console.log('🏠 MenuController: Main menu shown');
        
        this.activate();
        
        // Apply current settings on first load
        const currentSettings = storageModel.loadSettings();
        this.applySettings(currentSettings);
        
        // Show the main menu view (this will call render)
        this.mainMenuView.show(data);
        
        // Refresh menu data
        this.refreshMenuData();
        
        // Check for achievements or notifications
        this.checkForAchievements();
        
        // Auto-save app state
        this.appController.saveAppState();
    }

    /**
     * Handle main menu being hidden
     */
    handleMainMenuHidden() {
        console.log('🏠 MenuController: Main menu hidden');
        
        this.deactivate();
    }

    /**
     * Handle game mode selection
     * @param {object} data - Game mode selection data
     */
    handleGameModeSelection(data) {
        console.log(`🏠 MenuController: Game mode selected - ${data.mode}`);
        
        // Validate game mode
        const validation = Validator.validateGameMode(data.mode);
        if (!validation.isValid) {
            console.error('❌ MenuController: Invalid game mode:', validation.errors[0]);
            this.showError('Invalid game mode selected');
            return;
        }

        // Track game mode selection for analytics
        this.trackGameModeSelection(data.mode);
        
        // Let AppController handle the actual navigation
        // (This event will be picked up by AppController)
    }

    /**
     * Handle show detailed statistics
     * @param {object} data - Stats data
     */
    handleShowStats(data) {
        console.log('🏠 MenuController: Showing detailed stats');
        
        // Get comprehensive statistics
        const allPlayers = PlayerModel.getAllPlayers();
        const overallStats = this.calculateOverallStats(allPlayers);
        
        // Create stats modal content
        const statsData = {
            players: allPlayers,
            overall: overallStats,
            achievements: this.getAllAchievements(allPlayers),
            recentGames: this.getRecentGameHistory()
        };

        // Show stats popup via popup controller
        eventBus.emit('popup:show-detailed-stats', statsData);
    }

    /**
     * Handle show settings
     * @param {object} data - Settings data
     */
    handleShowSettings(data) {
        console.log('🏠 MenuController: Showing settings');
        
        const currentSettings = storageModel.loadSettings();
        
        // Show settings popup via popup controller
        eventBus.emit('popup:show-app-settings', {
            settings: currentSettings,
            storageInfo: storageModel.getUsageStats()
        });
    }

    /**
     * Handle return to menu from other screens
     * @param {object} data - Return data
     */
    handleReturnToMenu(data) {
        console.log('🏠 MenuController: Returning to menu', data);
        
        // Navigate to main menu and refresh data
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU).then(() => {
            this.refreshMenuData();
            
            // Show welcome back message if appropriate
            if (data.showWelcome) {
                this.showWelcomeMessage(data.message);
            }
        });
    }

    /**
     * Refresh menu data (stats, recent players, etc.)
     */
    refreshMenuData() {
        // Get latest player statistics
        const allPlayers = PlayerModel.getAllPlayers();
        const overallStats = this.calculateOverallStats(allPlayers);
        
        // Update main menu view with fresh data
        if (this.mainMenuView.isVisible) {
            this.mainMenuView.updateStats(overallStats);
            this.mainMenuView.refresh();
        }
        
        console.log('🏠 MenuController: Menu data refreshed');
    }

    /**
     * Calculate overall statistics from all players
     * @param {Array} players - All player data
     * @returns {object} Overall statistics
     */
    calculateOverallStats(players) {
        if (players.length === 0) {
            return {
                totalWins: 0,
                totalGames: 0,
                totalDraws: 0,
                totalLosses: 0,
                winRate: 0,
                bestStreak: 0,
                totalPlayTime: 0,
                averageGameTime: 0
            };
        }

        const stats = players.reduce((acc, player) => {
            acc.totalWins += player.wins || 0;
            acc.totalGames += player.gamesPlayed || 0;
            acc.totalDraws += player.draws || 0;
            acc.totalLosses += player.losses || 0;
            acc.bestStreak = Math.max(acc.bestStreak, player.maxWinStreak || 0);
            acc.totalPlayTime += player.totalPlayTime || 0;
            
            return acc;
        }, {
            totalWins: 0,
            totalGames: 0,
            totalDraws: 0,
            totalLosses: 0,
            bestStreak: 0,
            totalPlayTime: 0
        });

        // Calculate derived stats
        stats.winRate = stats.totalGames > 0 
            ? Math.round((stats.totalWins / stats.totalGames) * 100) 
            : 0;
            
        stats.averageGameTime = stats.totalGames > 0 
            ? Math.round(stats.totalPlayTime / stats.totalGames) 
            : 0;

        return stats;
    }

    /**
     * Get all achievements from all players
     * @param {Array} players - All player data
     * @returns {Array} Combined achievements
     */
    getAllAchievements(players) {
        const allAchievements = [];
        
        players.forEach(player => {
            const playerModel = PlayerModel.createPlayer(player.name, player.symbol);
            playerModel.importData(player);
            const achievements = playerModel.getAchievements();
            
            achievements.forEach(achievement => {
                allAchievements.push({
                    ...achievement,
                    playerName: player.name,
                    playerId: player.id
                });
            });
        });

        // Sort by achievement type and recency
        return allAchievements.sort((a, b) => {
            // Priority order for achievement display
            const priority = {
                'Centurion': 10, 'Champion': 9, 'Winner': 8,
                'Unstoppable': 7, 'On Fire': 6, 'Hat Trick': 5,
                'Perfectionist': 4, 'Speed Demon': 3, 'Dedicated': 2
            };
            
            return (priority[b.title] || 0) - (priority[a.title] || 0);
        });
    }

    /**
     * Get recent game history
     * @returns {Array} Recent game history
     */
    getRecentGameHistory() {
        // This would require more detailed game logging
        // For now, return placeholder data
        return [];
    }

    /**
     * Check for new achievements
     */
    checkForAchievements() {
        const allPlayers = PlayerModel.getAllPlayers();
        const recentAchievements = this.getRecentAchievements(allPlayers);
        
        // Show achievement notifications
        recentAchievements.forEach((achievement, index) => {
            setTimeout(() => {
                this.showAchievementNotification(achievement);
            }, index * 1000);
        });
    }

    /**
     * Get recent achievements (since last session)
     * @param {Array} players - All player data
     * @returns {Array} Recent achievements
     */
    getRecentAchievements(players) {
        // This would check for newly unlocked achievements
        // For now, return empty array
        return [];
    }

    /**
     * Show achievement notification
     * @param {object} achievement - Achievement data
     */
    showAchievementNotification(achievement) {
        if (this.mainMenuView.isVisible) {
            this.mainMenuView.showAchievement(achievement);
        }
    }

    /**
     * Track game mode selection for analytics
     * @param {string} mode - Selected game mode
     */
    trackGameModeSelection(mode) {
        // Simple analytics tracking
        const analytics = this.loadAnalytics();
        analytics.gameModeSelections = analytics.gameModeSelections || {};
        analytics.gameModeSelections[mode] = (analytics.gameModeSelections[mode] || 0) + 1;
        analytics.lastModeSelection = { mode, timestamp: Date.now() };
        
        this.saveAnalytics(analytics);
        
        console.log(`🏠 MenuController: Tracked mode selection - ${mode}`);
    }

    /**
     * Load analytics data
     * @returns {object} Analytics data
     */
    loadAnalytics() {
        try {
            const data = localStorage.getItem('tictactoe_analytics');
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('❌ MenuController: Load analytics failed:', error);
            return {};
        }
    }

    /**
     * Save analytics data
     * @param {object} analytics - Analytics data to save
     */
    saveAnalytics(analytics) {
        try {
            localStorage.setItem('tictactoe_analytics', JSON.stringify(analytics));
        } catch (error) {
            console.error('❌ MenuController: Save analytics failed:', error);
        }
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        // Create temporary error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--danger-color);
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                animation: slideInRight 0.3s ease-out;
            ">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span>❌</span>
                    <span>${message}</span>
                </div>
            </div>
        `;

        document.body.appendChild(errorDiv);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            errorDiv.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => errorDiv.remove(), 300);
        }, 3000);
    }

    /**
     * Show welcome message
     * @param {string} message - Welcome message
     */
    showWelcomeMessage(message) {
        if (this.mainMenuView.isVisible) {
            // Create welcome notification
            const welcomeDiv = document.createElement('div');
            welcomeDiv.className = 'welcome-notification';
            welcomeDiv.innerHTML = `
                <div style="
                    position: fixed;
                    top: 20px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: var(--accent-color);
                    color: white;
                    padding: 15px 25px;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                    z-index: 10000;
                    animation: slideInDown 0.5s ease-out;
                    text-align: center;
                ">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span>🎉</span>
                        <span>${message}</span>
                    </div>
                </div>
            `;

            document.body.appendChild(welcomeDiv);

            // Auto-remove after 4 seconds
            setTimeout(() => {
                welcomeDiv.style.animation = 'slideOutUp 0.5s ease-out forwards';
                setTimeout(() => welcomeDiv.remove(), 500);
            }, 4000);
        }
    }

    /**
     * Handle keyboard shortcuts for main menu
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        if (!this.isActive) return;

        switch (event.key) {
            case '1':
                this.selectGameMode(GAME_CONSTANTS.GAME_MODES.QUICK);
                break;
            case '2':
                this.selectGameMode(GAME_CONSTANTS.GAME_MODES.TOURNAMENT);
                break;
            case '3':
                this.selectGameMode(GAME_CONSTANTS.GAME_MODES.COMPUTER);
                break;
            case 's':
                this.showDetailedStats();
                break;
            case 'r':
                this.handleDataReset();
                break;
            case 'F1':
                event.preventDefault();
                this.showHelp();
                break;
        }
    }

    /**
     * Select game mode programmatically
     * @param {string} mode - Game mode to select
     */
    selectGameMode(mode) {
        console.log(`🏠 MenuController: Programmatically selecting mode - ${mode}`);
        
        eventBus.emit('navigation:game-mode-selected', {
            mode,
            source: 'keyboard',
            timestamp: Date.now()
        });
    }

    /**
     * Show detailed statistics modal
     */
    showDetailedStats() {
        console.log('🏠 MenuController: Showing detailed statistics');
        
        const allPlayers = PlayerModel.getAllPlayers();
        const overallStats = this.calculateOverallStats(allPlayers);
        const achievements = this.getAllAchievements(allPlayers);
        
        eventBus.emit('popup:show-stats', {
            players: allPlayers,
            overall: overallStats,
            achievements,
            analytics: this.loadAnalytics()
        });
    }

    /**
     * Handle data reset request
     */
    handleDataReset() {
        const confirmed = confirm(
            'Are you sure you want to reset all game data? This will delete all statistics, achievements, and saved games. This action cannot be undone.'
        );
        
        if (confirmed) {
            // Additional confirmation for safety
            const doubleConfirm = confirm(
                'This will permanently delete ALL game data. Are you absolutely sure?'
            );
            
            if (doubleConfirm) {
                this.performDataReset();
            }
        }
    }

    /**
     * Perform complete data reset
     */
    performDataReset() {
        try {
            // Clear all storage
            storageModel.clearAllData(true); // Keep settings
            
            // Reset app state
            this.appController.resetApp();
            
            // Clear analytics
            localStorage.removeItem('tictactoe_analytics');
            
            // Show success message
            this.showWelcomeMessage('All data has been reset successfully');
            
            // Refresh menu
            setTimeout(() => {
                this.refreshMenuData();
            }, 1000);
            
            console.log('🏠 MenuController: Data reset completed');
            
        } catch (error) {
            console.error('❌ MenuController: Data reset failed:', error);
            this.showError('Failed to reset data. Please try again.');
        }
    }

    /**
     * Show help modal
     */
    showHelp() {
        console.log('🏠 MenuController: Showing help');
        
        const helpContent = {
            title: 'How to Play Tic Tac Toe',
            sections: [
                {
                    title: '🎮 Game Modes',
                    content: [
                        'Quick Game: Single round between two players',
                        'Tournament: Multiple rounds, first to win most rounds wins',
                        'vs Computer: Play against AI with three difficulty levels'
                    ]
                },
                {
                    title: '🎯 How to Win',
                    content: [
                        'Get three of your symbols (X or O) in a row',
                        'Rows can be horizontal, vertical, or diagonal',
                        'Block your opponent while creating your own winning lines'
                    ]
                },
                {
                    title: '⌨️ Keyboard Shortcuts',
                    content: [
                        '1, 2, 3: Select game modes',
                        'S: Show detailed statistics',
                        'R: Reset all data',
                        'F1: Show this help',
                        'ESC: Go back/close popups'
                    ]
                }
            ]
        };
        
        eventBus.emit('popup:show-help', helpContent);
    }

    /**
     * Handle settings change
     * @param {object} newSettings - Updated settings
     */
    handleSettingsChange(newSettings) {
        console.log('🏠 MenuController: Settings changed', newSettings);
        
        // Save settings
        storageModel.saveSettings(newSettings);
        
        // Update global state
        this.appController.updateGlobalState({ settings: newSettings });
        
        // Apply settings changes
        this.applySettings(newSettings);
    }

    /**
     * Apply settings changes to the application
     * @param {object} settings - Settings to apply
     */
    applySettings(settings) {
        // Apply animation settings
        if (!settings.animationsEnabled) {
            document.body.classList.add('no-animations');
        } else {
            document.body.classList.remove('no-animations');
        }
        
        // Apply sound settings (placeholder for future implementation)
        if (settings.soundEnabled) {
            console.log('🔊 Sound enabled');
        } else {
            console.log('🔇 Sound disabled');
        }
        
        // Apply theme settings (placeholder for future themes)
        document.body.setAttribute('data-theme', settings.theme);
        
        console.log('🏠 MenuController: Settings applied');
    }

    /**
     * Check for first-time user
     * @returns {boolean} True if first-time user
     */
    isFirstTimeUser() {
        const allPlayers = PlayerModel.getAllPlayers();
        return allPlayers.length === 0;
    }

    /**
     * Show first-time user welcome
     */
    showFirstTimeWelcome() {
        if (this.isFirstTimeUser()) {
            setTimeout(() => {
                this.showWelcomeMessage(
                    'Welcome to Tic Tac Toe! Choose a game mode to get started.'
                );
            }, 1000);
        }
    }

    /**
     * Get menu state
     * @returns {object} Current menu state
     */
    getMenuState() {
        return {
            isActive: this.isActive,
            isFirstTimeUser: this.isFirstTimeUser(),
            overallStats: this.calculateOverallStats(PlayerModel.getAllPlayers()),
            analytics: this.loadAnalytics(),
            recentPlayers: storageModel.loadLastPlayers()
        };
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            isActive: this.isActive,
            menuState: this.getMenuState(),
            eventHandlers: ['navigation:game-mode-selected', 'popup:show-stats', 'popup:show-settings'],
            viewState: this.mainMenuView.getDebugInfo()
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MenuController;
} else {
    window.MenuController = MenuController;
}
