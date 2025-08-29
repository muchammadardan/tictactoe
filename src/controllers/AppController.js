/**
 * APPCONTROLLER.JS - Main Application Controller
 * Coordinates the entire MVC application and manages global state
 */

class AppController {
    constructor() {
        this.isInitialized = false;
        this.currentGameMode = null;
        this.lastGameEndTime = 0;
        this.globalState = {
            players: [],
            currentGame: null,
            tournament: null,
            settings: null
        };
        
        // MVC Components
        this.models = {};
        this.views = {};
        this.controllers = {};
        
        console.log('📱 AppController: Created');
    }

    /**
     * Initialize the complete application
     */
    async initialize() {
        try {
            console.log('📱 AppController: Initializing MVC application...');
            
            // Initialize in order: Router → Models → Views → Controllers
            await this.initializeRouter();
            await this.initializeModels();
            await this.initializeViews();
            await this.initializeControllers();
            await this.setupGlobalEventHandlers();
            
            // Show loading screen briefly
            await this.delay(1000);
            
            // Hide loading and show main menu
            await this.hideLoadingScreen();
            await this.showMainMenu();
            
            this.isInitialized = true;
            console.log('✅ AppController: Full MVC initialization complete');
            
        } catch (error) {
            console.error('❌ AppController: Initialization failed:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Initialize router
     */
    async initializeRouter() {
        router.initialize();
        console.log('📱 AppController: Router initialized');
    }

    /**
     * Initialize all models
     */
    async initializeModels() {
        // Load settings first
        this.globalState.settings = storageModel.loadSettings();
        
        console.log('📱 AppController: Models ready');
    }

    /**
     * Initialize all views
     */
    async initializeViews() {
        this.views.mainMenu = new MainMenuView();
        this.views.playerSetup = new PlayerSetupView();
        this.views.computerSetup = new ComputerSetupView();
        this.views.gameBoard = new GameBoardView();
        this.views.winPopup = new WinPopupView();
        this.views.drawPopup = new DrawPopupView();
        this.views.tournamentComplete = new TournamentCompleteView();
        
        console.log('📱 AppController: Views initialized');
    }

    /**
     * Initialize all controllers
     */
    async initializeControllers() {
        this.controllers.menu = new MenuController(this.views.mainMenu, this);
        this.controllers.setup = new SetupController(this.views.playerSetup, this.views.computerSetup, this);
        this.controllers.game = new GameController(this.views.gameBoard, this);
        this.controllers.popup = new PopupController(
            this.views.winPopup, 
            this.views.drawPopup, 
            this.views.tournamentComplete, 
            this
        );
        
        console.log('📱 AppController: Controllers initialized');
    }

    /**
     * Setup global event handlers
     */
    async setupGlobalEventHandlers() {
        // Navigation events
        eventBus.on('navigation:game-mode-selected', (data) => {
            this.handleGameModeSelection(data);
        });

        // Setup completion events
        eventBus.on('player-setup:complete', (data) => {
            this.handlePlayerSetupComplete(data);
        });

        eventBus.on('computer-setup:complete', (data) => {
            this.handleComputerSetupComplete(data);
        });

        // Game events
        eventBus.on('game:ended', (data) => {
            this.handleGameEnd(data);
        });

        // Tournament events
        eventBus.on('tournament:complete', (data) => {
            this.handleTournamentComplete(data);
        });

        // Popup events
        eventBus.on('popup:close', (data) => {
            this.handlePopupClose(data);
        });

        console.log('📱 AppController: Global event handlers setup');
    }

    /**
     * Hide loading screen
     */
    async hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.transition = 'opacity 0.5s ease-out';
            loadingScreen.style.opacity = '0';
            await this.delay(500);
            loadingScreen.style.display = 'none';
            loadingScreen.style.pointerEvents = 'none';
        }
    }

    /**
     * Show main menu
     */
    async showMainMenu() {
        await router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
    }

    /**
     * Handle game mode selection
     * @param {object} data - Game mode selection data
     */
    handleGameModeSelection(data) {
        this.currentGameMode = data.mode;
        console.log(`📱 AppController: Game mode selected - ${data.mode}`);
        
        // Navigate to appropriate setup screen
        switch (data.mode) {
            case GAME_CONSTANTS.GAME_MODES.QUICK:
            case GAME_CONSTANTS.GAME_MODES.TOURNAMENT:
                router.navigateTo(GAME_CONSTANTS.SCREENS.PLAYER_SETUP, { gameMode: data.mode });
                break;
            case GAME_CONSTANTS.GAME_MODES.COMPUTER:
                router.navigateTo(GAME_CONSTANTS.SCREENS.COMPUTER_SETUP, { gameMode: data.mode });
                break;
        }
    }

    /**
     * Handle player setup completion
     * @param {object} setupData - Player setup data
     */
    handlePlayerSetupComplete(setupData) {
        console.log('📱 AppController: Player setup complete', setupData);
        
        // Store players in global state
        this.globalState.players = setupData.players;
        
        // Create tournament if needed
        if (setupData.gameMode === GAME_CONSTANTS.GAME_MODES.TOURNAMENT) {
            this.globalState.tournament = new TournamentModel(
                setupData.tournamentRounds, 
                setupData.players.map(p => ({ name: p.name, symbol: p.symbol, id: p.id }))
            );
            this.globalState.tournament.startTournament();
        }
        
        // Start the game
        this.controllers.game.startGame(setupData);
    }

    /**
     * Handle computer setup completion
     * @param {object} setupData - Computer setup data
     */
    handleComputerSetupComplete(setupData) {
        console.log('📱 AppController: Computer setup complete', setupData);
        
        // Store players and AI in global state
        this.globalState.players = setupData.players;
        this.globalState.ai = setupData.ai;
        
        // Start AI game
        this.controllers.game.startGame(setupData);
    }

    /**
     * Handle game end
     * @param {object} data - Game end data
     */
    handleGameEnd(data) {
        console.log('📱 AppController: Game ended', data);
        
        // Debounce game end handling (prevent multiple rapid calls)
        const now = Date.now();
        if (now - this.lastGameEndTime < 1000) {
            console.log('📱 AppController: Game end debounced');
            return;
        }
        this.lastGameEndTime = now;
        
        // Update player statistics
        this.updatePlayerStatistics(data);
        
        // Handle tournament progression
        if (this.globalState.tournament) {
            this.handleTournamentRound(data);
        }
        
        // Show appropriate popup
        this.controllers.popup.showGameResult(data);
    }

    /**
     * Update player statistics
     * @param {object} gameData - Game result data
     */
    updatePlayerStatistics(gameData) {
        if (gameData.gameType === 'win') {
            // Update winner and loser stats
            this.globalState.players.forEach(player => {
                if (player.symbol === gameData.winner) {
                    player.updateScore('win', {
                        gameDuration: gameData.gameState.gameDuration,
                        movesCount: gameData.gameState.moveCount
                    });
                } else {
                    player.updateScore('loss', {
                        gameDuration: gameData.gameState.gameDuration,
                        movesCount: gameData.gameState.moveCount
                    });
                }
            });
        } else {
            // Update draw stats for all players
            this.globalState.players.forEach(player => {
                player.updateScore('draw', {
                    gameDuration: gameData.gameState.gameDuration,
                    movesCount: gameData.gameState.moveCount
                });
            });
        }
    }

    /**
     * Handle tournament round completion
     * @param {object} gameData - Game result data
     */
    handleTournamentRound(gameData) {
        if (!this.globalState.tournament) return;
        
        const tournament = this.globalState.tournament;
        const roundResult = tournament.completeRound(gameData.winner, {
            gameDuration: gameData.gameState.gameDuration,
            moveCount: gameData.gameState.moveCount,
            winningPattern: gameData.winningPattern
        });
        
        if (roundResult.isComplete) {
            // Tournament is complete
            setTimeout(() => {
                this.handleTournamentComplete(roundResult);
            }, 2000);
        }
    }

    /**
     * Handle tournament completion
     * @param {object} tournamentData - Tournament completion data
     */
    handleTournamentComplete(tournamentData) {
        console.log('📱 AppController: Tournament complete', tournamentData);
        
        // Show tournament complete popup
        this.controllers.popup.showTournamentComplete(tournamentData);
        
        // Clear tournament from global state
        this.globalState.tournament = null;
    }

    /**
     * Handle popup close
     * @param {object} data - Popup close data
     */
    handlePopupClose(data) {
        console.log('📱 AppController: Popup closed', data);
        // Popup controller will handle the actual closing
    }

    /**
     * Handle initialization error
     * @param {Error} error - Initialization error
     */
    handleInitializationError(error) {
        console.error('❌ AppController: Initialization failed:', error);
        
        // Show error screen
        document.body.innerHTML = `
            <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100vh;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-align: center;
                padding: 20px;
            ">
                <div>
                    <h1 style="font-size: 2rem; margin-bottom: 1rem;">❌ App Failed to Load</h1>
                    <p style="margin-bottom: 1rem;">There was an error initializing the game.</p>
                    <p style="font-size: 0.9rem; opacity: 0.8;">Error: ${error.message}</p>
                    <button onclick="location.reload()" style="
                        background: #4ECDC4;
                        color: white;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 8px;
                        cursor: pointer;
                        margin-top: 20px;
                        font-weight: 600;
                    ">
                        🔄 Reload Page
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Get global application state
     * @returns {object} Global state
     */
    getGlobalState() {
        return {
            ...this.globalState,
            currentScreen: router.getCurrentScreen(),
            isInitialized: this.isInitialized,
            currentGameMode: this.currentGameMode
        };
    }

    /**
     * Update global state
     * @param {object} updates - State updates
     */
    updateGlobalState(updates) {
        this.globalState = { ...this.globalState, ...updates };
        
        // Emit global state change event
        eventBus.emit('app:state-changed', this.getGlobalState());
        
        console.log('📱 AppController: Global state updated', updates);
    }

    /**
     * Reset application to initial state
     */
    resetApp() {
        console.log('📱 AppController: Resetting application');
        
        // Reset global state
        this.globalState = {
            players: [],
            currentGame: null,
            tournament: null,
            settings: storageModel.loadSettings()
        };
        
        this.currentGameMode = null;
        
        // Navigate to main menu
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
        
        // Emit reset event
        eventBus.emit('app:reset');
    }

    /**
     * Handle app visibility change (for pause/resume)
     */
    handleVisibilityChange() {
        if (document.hidden) {
            // App became hidden - pause if needed
            if (this.globalState.currentGame) {
                eventBus.emit('game:pause');
            }
        } else {
            // App became visible - resume if needed
            if (this.globalState.currentGame) {
                eventBus.emit('game:resume');
            }
        }
    }

    /**
     * Save current application state
     */
    saveAppState() {
        const appState = {
            globalState: this.globalState,
            currentScreen: router.getCurrentScreen(),
            timestamp: Date.now()
        };
        
        storageModel.saveGameState(appState);
        console.log('📱 AppController: Application state saved');
    }

    /**
     * Load saved application state
     * @returns {boolean} True if state was loaded
     */
    loadAppState() {
        try {
            const savedState = storageModel.loadGameState();
            if (!savedState) return false;
            
            // Restore global state
            this.globalState = savedState.globalState || this.globalState;
            
            // Restore screen if appropriate
            if (savedState.currentScreen && savedState.currentScreen !== GAME_CONSTANTS.SCREENS.LOADING) {
                setTimeout(() => {
                    router.navigateTo(savedState.currentScreen);
                }, 1000);
            }
            
            console.log('📱 AppController: Application state loaded');
            return true;
            
        } catch (error) {
            console.error('❌ AppController: Load app state failed:', error);
            return false;
        }
    }

    /**
     * Handle browser beforeunload (save state before close)
     */
    handleBeforeUnload() {
        if (this.globalState.currentGame || this.globalState.tournament) {
            this.saveAppState();
        }
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            isInitialized: this.isInitialized,
            currentGameMode: this.currentGameMode,
            globalState: this.getGlobalState(),
            models: Object.keys(this.models),
            views: Object.keys(this.views).map(key => ({
                name: key,
                isVisible: this.views[key].isVisible
            })),
            controllers: Object.keys(this.controllers),
            router: router.getDebugInfo(),
            storage: storageModel.getDebugInfo()
        };
    }

    /**
     * Utility delay function
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppController;
} else {
    window.AppController = AppController;
}
