/**
 * SETUPCONTROLLER.JS - Setup Screens Coordination
 * Manages player setup and computer setup screens
 */

class SetupController {
    constructor(playerSetupView, computerSetupView, appController) {
        this.playerSetupView = playerSetupView;
        this.computerSetupView = computerSetupView;
        this.appController = appController;
        this.currentSetupType = null;
        this.isActive = false;
        
        this.setupEventHandlers();
        console.log('⚙️ SetupController: Created');
    }

    /**
     * Setup event handlers
     */
    setupEventHandlers() {
        // Player setup screen events
        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.PLAYER_SETUP}:shown`, (data) => {
            this.handlePlayerSetupShown(data);
        });

        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.PLAYER_SETUP}:hidden`, () => {
            this.handlePlayerSetupHidden();
        });

        // Computer setup screen events
        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.COMPUTER_SETUP}:shown`, (data) => {
            this.handleComputerSetupShown(data);
        });

        eventBus.on(`screen:${GAME_CONSTANTS.SCREENS.COMPUTER_SETUP}:hidden`, () => {
            this.handleComputerSetupHidden();
        });

        // Setup completion events (these are emitted by views, handled here)
        eventBus.on('player-setup:complete', (data) => {
            this.handlePlayerSetupComplete(data);
        });

        eventBus.on('computer-setup:complete', (data) => {
            this.handleComputerSetupComplete(data);
        });

        // Form validation events
        eventBus.on('setup:validation-error', (data) => {
            this.handleValidationError(data);
        });

        eventBus.on('setup:form-changed', (data) => {
            this.handleFormChange(data);
        });
    }

    /**
     * Handle player setup screen shown
     * @param {object} data - Screen data
     */
    handlePlayerSetupShown(data) {
        console.log('⚙️ SetupController: Player setup shown', data);
        
        this.currentSetupType = 'player';
        this.isActive = true;
        
        // Show the player setup view (this will call render)
        this.playerSetupView.show(data);
        
        // Pre-populate form with saved data if available
        this.prepopulatePlayerSetup(data);
        
        // Setup keyboard shortcuts
        this.setupPlayerSetupKeyboard();
    }

    /**
     * Handle player setup screen hidden
     */
    handlePlayerSetupHidden() {
        console.log('⚙️ SetupController: Player setup hidden');
        
        this.currentSetupType = null;
        this.isActive = false;
    }

    /**
     * Handle computer setup screen shown
     * @param {object} data - Screen data
     */
    handleComputerSetupShown(data) {
        console.log('⚙️ SetupController: Computer setup shown', data);
        
        this.currentSetupType = 'computer';
        this.isActive = true;
        
        // Show the computer setup view (this will call render)
        this.computerSetupView.show(data);
        
        // Pre-populate form with saved data if available
        this.prepopulateComputerSetup(data);
        
        // Setup keyboard shortcuts
        this.setupComputerSetupKeyboard();
    }

    /**
     * Handle computer setup screen hidden
     */
    handleComputerSetupHidden() {
        console.log('⚙️ SetupController: Computer setup hidden');
        
        this.currentSetupType = null;
        this.isActive = false;
    }

    /**
     * Pre-populate player setup form
     * @param {object} data - Setup data
     */
    prepopulatePlayerSetup(data) {
        // Load last players for convenience
        const lastPlayers = storageModel.loadLastPlayers();
        
        if (lastPlayers.length > 0) {
            console.log('⚙️ SetupController: Pre-populating with last players');
            
            // The view will handle this, we just emit the data
            eventBus.emit('setup:prepopulate-players', {
                players: lastPlayers,
                gameMode: data.gameMode
            });
        }
        
        // Set tournament defaults if tournament mode
        if (data.gameMode === GAME_CONSTANTS.GAME_MODES.TOURNAMENT) {
            const lastTournament = storageModel.loadTournamentState();
            if (lastTournament && !lastTournament.isComplete) {
                // Offer to resume tournament
                this.offerTournamentResume(lastTournament);
            }
        }
    }

    /**
     * Pre-populate computer setup form
     * @param {object} data - Setup data
     */
    prepopulateComputerSetup(data) {
        // Load last player and AI difficulty
        const lastPlayers = storageModel.loadLastPlayers();
        const settings = storageModel.loadSettings();
        
        if (lastPlayers.length > 0 || settings.difficulty) {
            console.log('⚙️ SetupController: Pre-populating computer setup');
            
            eventBus.emit('setup:prepopulate-computer', {
                lastPlayer: lastPlayers[0] || null,
                difficulty: settings.difficulty || GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM
            });
        }
    }

    /**
     * Offer to resume incomplete tournament
     * @param {object} tournamentState - Saved tournament state
     */
    offerTournamentResume(tournamentState) {
        const currentRound = tournamentState.currentRound;
        const totalRounds = tournamentState.totalRounds;
        const players = tournamentState.players;
        const scores = this.getTournamentScoreSummary(tournamentState);
        
        const resumeDiv = document.createElement('div');
        resumeDiv.className = 'tournament-resume-modal';
        resumeDiv.innerHTML = `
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
                animation: fadeIn 0.3s ease-out;
            ">
                <div style="
                    background: var(--bg-card);
                    border-radius: var(--radius-xl);
                    padding: var(--spacing-xl);
                    max-width: 500px;
                    width: 90%;
                    text-align: center;
                    animation: scaleIn 0.3s ease-out;
                ">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">🏆</div>
                    <h2 style="margin-bottom: 1rem; color: var(--celebration-color);">Resume Tournament?</h2>
                    
                    <div style="
                        background: rgba(245, 158, 11, 0.1);
                        border: 1px solid var(--celebration-color);
                        border-radius: var(--radius-lg);
                        padding: var(--spacing-lg);
                        margin-bottom: var(--spacing-lg);
                        text-align: left;
                    ">
                        <div style="margin-bottom: var(--spacing-sm);">
                            <strong>Tournament Progress:</strong><br>
                            Round ${currentRound} of ${totalRounds}
                        </div>
                        <div style="margin-bottom: var(--spacing-sm);">
                            <strong>Current Score:</strong><br>
                            ${scores}
                        </div>
                        <div style="margin-bottom: var(--spacing-sm);">
                            <strong>Players:</strong><br>
                            ${players.map(p => `${p.name} (${p.symbol})`).join(' vs ')}
                        </div>
                        <div>
                            <strong>Remaining:</strong><br>
                            ${totalRounds - currentRound + 1} rounds left
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: var(--spacing-md); justify-content: center;">
                        <button onclick="resumeSavedTournament()" class="btn btn-tournament">
                            <i data-lucide="play"></i>
                            Resume Tournament
                        </button>
                        <button onclick="startNewTournament()" class="btn btn-secondary">
                            <i data-lucide="refresh-cw"></i>
                            New Tournament
                        </button>
                        <button onclick="cancelTournamentResume()" class="btn btn-danger">
                            <i data-lucide="x"></i>
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(resumeDiv);
        
        // Store tournament state for resume functions
        window.savedTournamentState = tournamentState;
        
        // Global functions for resume modal
        window.resumeSavedTournament = () => {
            console.log('⚙️ SetupController: Resuming saved tournament');
            
            const tournament = TournamentModel.fromSavedState(tournamentState);
            if (tournament) {
                eventBus.emit('tournament:resume', {
                    tournament: tournament.getState(),
                    players: tournament.players
                });
            }
            
            resumeDiv.remove();
        };
        
        window.startNewTournament = () => {
            console.log('⚙️ SetupController: Starting new tournament (clearing saved)');
            
            // Clear saved tournament
            storageModel.saveTournamentState(null);
            resumeDiv.remove();
        };
        
        window.cancelTournamentResume = () => {
            resumeDiv.remove();
        };
    }

    /**
     * Get tournament score summary
     * @param {object} tournamentState - Tournament state
     * @returns {string} Score summary
     */
    getTournamentScoreSummary(tournamentState) {
        const players = tournamentState.players;
        
        if (players.length >= 2) {
            const p1Wins = players[0].tournamentWins || 0;
            const p2Wins = players[1].tournamentWins || 0;
            const draws = players[0].tournamentDraws || 0;
            
            return `${players[0].name} ${p1Wins} - ${p2Wins} ${players[1].name}${draws > 0 ? ` (${draws} draws)` : ''}`;
        }
        
        return 'Score unavailable';
    }

    /**
     * Handle player setup completion
     * @param {object} setupData - Completed setup data
     */
    handlePlayerSetupComplete(setupData) {
        console.log('⚙️ SetupController: Player setup completed', setupData);
        
        // Validate setup data
        const validation = this.validatePlayerSetup(setupData);
        if (!validation.isValid) {
            console.error('❌ SetupController: Player setup validation failed:', validation.errors);
            this.showSetupError(validation.errors[0]);
            return;
        }

        // Save setup data for quick access
        this.savePlayerSetupData(setupData);
        
        // Emit completion event for AppController
        eventBus.emit('player-setup:validated', setupData);
    }

    /**
     * Handle computer setup completion
     * @param {object} setupData - Completed setup data
     */
    handleComputerSetupComplete(setupData) {
        console.log('⚙️ SetupController: Computer setup completed', setupData);
        
        // Validate setup data
        const validation = this.validateComputerSetup(setupData);
        if (!validation.isValid) {
            console.error('❌ SetupController: Computer setup validation failed:', validation.errors);
            this.showSetupError(validation.errors[0]);
            return;
        }

        // Save setup data
        this.saveComputerSetupData(setupData);
        
        // Emit completion event for AppController
        eventBus.emit('computer-setup:validated', setupData);
    }

    /**
     * Validate player setup data
     * @param {object} setupData - Setup data to validate
     * @returns {object} Validation result
     */
    validatePlayerSetup(setupData) {
        const errors = [];

        // Validate game mode
        const modeValidation = Validator.validateGameMode(setupData.gameMode);
        if (!modeValidation.isValid) {
            errors.push(...modeValidation.errors);
        }

        // Validate players
        if (!Array.isArray(setupData.players) || setupData.players.length !== 2) {
            errors.push('Exactly 2 players are required');
        } else {
            // Validate each player
            setupData.players.forEach((player, index) => {
                const nameValidation = Validator.validatePlayerName(player.name);
                if (!nameValidation.isValid) {
                    errors.push(`Player ${index + 1}: ${nameValidation.errors[0]}`);
                }
            });
            
            // Validate unique names
            if (setupData.players.length === 2) {
                const uniqueValidation = Validator.validateUniquePlayerNames(
                    setupData.players[0].name,
                    setupData.players[1].name
                );
                if (!uniqueValidation.isValid) {
                    errors.push(...uniqueValidation.errors);
                }
            }
        }

        // Validate tournament rounds if tournament mode
        if (setupData.gameMode === GAME_CONSTANTS.GAME_MODES.TOURNAMENT) {
            const roundsValidation = Validator.validateTournamentRounds(setupData.tournamentRounds);
            if (!roundsValidation.isValid) {
                errors.push(...roundsValidation.errors);
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate computer setup data
     * @param {object} setupData - Setup data to validate
     * @returns {object} Validation result
     */
    validateComputerSetup(setupData) {
        const errors = [];

        // Validate game mode
        if (setupData.gameMode !== GAME_CONSTANTS.GAME_MODES.COMPUTER) {
            errors.push('Invalid game mode for computer setup');
        }

        // Validate player
        if (!Array.isArray(setupData.players) || setupData.players.length !== 1) {
            errors.push('Exactly 1 player is required for computer games');
        } else {
            const nameValidation = Validator.validatePlayerName(setupData.players[0].name);
            if (!nameValidation.isValid) {
                errors.push(...nameValidation.errors);
            }
        }

        // Validate AI
        if (!setupData.ai) {
            errors.push('AI configuration is required');
        } else {
            const difficultyValidation = Validator.validateAIDifficulty(setupData.difficulty);
            if (!difficultyValidation.isValid) {
                errors.push(...difficultyValidation.errors);
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Save player setup data for future use
     * @param {object} setupData - Setup data to save
     */
    savePlayerSetupData(setupData) {
        try {
            // Save last players
            const playersData = setupData.players.map(player => ({
                name: player.name,
                symbol: player.symbol,
                id: player.id
            }));
            
            storageModel.saveLastPlayers(playersData);
            
            // Save tournament preferences if tournament
            if (setupData.gameMode === GAME_CONSTANTS.GAME_MODES.TOURNAMENT) {
                const settings = storageModel.loadSettings();
                settings.preferredTournamentRounds = setupData.tournamentRounds;
                storageModel.saveSettings(settings);
            }
            
            console.log('⚙️ SetupController: Player setup data saved');
            
        } catch (error) {
            console.error('❌ SetupController: Save player setup failed:', error);
        }
    }

    /**
     * Save computer setup data for future use
     * @param {object} setupData - Setup data to save
     */
    saveComputerSetupData(setupData) {
        try {
            // Save last player
            if (setupData.players.length > 0) {
                storageModel.saveLastPlayers([{
                    name: setupData.players[0].name,
                    symbol: setupData.players[0].symbol,
                    id: setupData.players[0].id
                }]);
            }
            
            // Save AI difficulty preference
            const settings = storageModel.loadSettings();
            settings.difficulty = setupData.difficulty;
            storageModel.saveSettings(settings);
            
            console.log('⚙️ SetupController: Computer setup data saved');
            
        } catch (error) {
            console.error('❌ SetupController: Save computer setup failed:', error);
        }
    }

    /**
     * Handle validation error
     * @param {object} data - Validation error data
     */
    handleValidationError(data) {
        console.log('⚙️ SetupController: Validation error', data);
        
        // Show error message to user
        this.showSetupError(data.message);
    }

    /**
     * Handle form change
     * @param {object} data - Form change data
     */
    handleFormChange(data) {
        // Real-time validation and suggestions
        if (this.currentSetupType === 'player') {
            this.handlePlayerFormChange(data);
        } else if (this.currentSetupType === 'computer') {
            this.handleComputerFormChange(data);
        }
    }

    /**
     * Handle player form changes
     * @param {object} data - Form change data
     */
    handlePlayerFormChange(data) {
        // Provide real-time suggestions for player names
        if (data.field === 'playerName' && data.value.length > 0) {
            const suggestions = this.getPlayerNameSuggestions(data.value);
            if (suggestions.length > 0) {
                eventBus.emit('setup:name-suggestions', {
                    field: data.field,
                    suggestions
                });
            }
        }
    }

    /**
     * Handle computer form changes
     * @param {object} data - Form change data
     */
    handleComputerFormChange(data) {
        // Update AI preview based on difficulty selection
        if (data.field === 'aiDifficulty') {
            eventBus.emit('setup:ai-preview-update', {
                difficulty: data.value,
                personality: GAME_CONSTANTS.AI_PERSONALITIES[data.value]
            });
        }
    }

    /**
     * Get player name suggestions
     * @param {string} partial - Partial name input
     * @returns {Array} Name suggestions
     */
    getPlayerNameSuggestions(partial) {
        const allPlayers = PlayerModel.getAllPlayers();
        const suggestions = [];
        
        // Filter existing players by partial match
        allPlayers.forEach(player => {
            if (player.name.toLowerCase().startsWith(partial.toLowerCase()) &&
                player.name.toLowerCase() !== partial.toLowerCase()) {
                suggestions.push({
                    name: player.name,
                    wins: player.wins,
                    gamesPlayed: player.gamesPlayed,
                    lastPlayed: player.lastPlayed
                });
            }
        });

        // Sort by recent activity and win rate
        return suggestions
            .sort((a, b) => {
                const aWinRate = a.gamesPlayed > 0 ? (a.wins / a.gamesPlayed) : 0;
                const bWinRate = b.gamesPlayed > 0 ? (b.wins / b.gamesPlayed) : 0;
                return bWinRate - aWinRate || b.lastPlayed - a.lastPlayed;
            })
            .slice(0, 5); // Limit to 5 suggestions
    }

    /**
     * Setup keyboard shortcuts for player setup
     */
    setupPlayerSetupKeyboard() {
        const keyHandler = (event) => {
            if (!this.isActive || this.currentSetupType !== 'player') return;
            
            if (event.ctrlKey && event.key === 'Enter') {
                // Ctrl+Enter to submit form
                event.preventDefault();
                this.triggerPlayerSetupSubmit();
            } else if (event.key === 'Tab' && event.shiftKey) {
                // Shift+Tab for quick demo fill (development helper)
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.fillDemoPlayers();
                }
            }
        };

        document.addEventListener('keydown', keyHandler);
        
        // Store handler for cleanup
        this.playerKeyHandler = keyHandler;
    }

    /**
     * Setup keyboard shortcuts for computer setup
     */
    setupComputerSetupKeyboard() {
        const keyHandler = (event) => {
            if (!this.isActive || this.currentSetupType !== 'computer') return;
            
            if (event.key >= '1' && event.key <= '3') {
                // Number keys to select difficulty
                const difficulties = Object.values(GAME_CONSTANTS.AI_DIFFICULTY);
                const difficulty = difficulties[parseInt(event.key) - 1];
                
                if (difficulty && this.computerSetupView.isVisible) {
                    this.computerSetupView.selectDifficulty(difficulty);
                }
            } else if (event.ctrlKey && event.key === 'Enter') {
                // Ctrl+Enter to start game
                event.preventDefault();
                this.triggerComputerSetupSubmit();
            }
        };

        document.addEventListener('keydown', keyHandler);
        
        // Store handler for cleanup
        this.computerKeyHandler = keyHandler;
    }

    /**
     * Trigger player setup form submission
     */
    triggerPlayerSetupSubmit() {
        if (this.playerSetupView.isVisible) {
            const form = this.playerSetupView.findElement('#player-setup-form');
            if (form) {
                form.dispatchEvent(new Event('submit'));
            }
        }
    }

    /**
     * Trigger computer setup submission
     */
    triggerComputerSetupSubmit() {
        if (this.computerSetupView.isVisible) {
            const startButton = this.computerSetupView.findElement('#start-game-btn');
            if (startButton && !startButton.disabled) {
                startButton.click();
            }
        }
    }

    /**
     * Fill demo players for testing
     */
    fillDemoPlayers() {
        const demoNames = [
            ['Alice', 'Bob'],
            ['Charlie', 'Diana'],
            ['Emma', 'Frank'],
            ['Grace', 'Henry']
        ];
        
        const randomPair = demoNames[Math.floor(Math.random() * demoNames.length)];
        
        eventBus.emit('setup:fill-demo-data', {
            player1Name: randomPair[0],
            player2Name: randomPair[1],
            tournamentRounds: Math.floor(Math.random() * 5) + 3 // 3-7 rounds
        });
        
        console.log('⚙️ SetupController: Demo players filled');
    }

    /**
     * Show setup error message
     * @param {string} message - Error message
     */
    showSetupError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'setup-error-notification';
        errorDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--danger-color);
                color: white;
                padding: 20px;
                border-radius: 12px;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
                z-index: 10000;
                animation: scaleIn 0.3s ease-out;
                text-align: center;
                max-width: 400px;
            ">
                <div style="font-size: 2rem; margin-bottom: 10px;">❌</div>
                <div style="font-weight: 600; margin-bottom: 5px;">Setup Error</div>
                <div>${message}</div>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: rgba(255, 255, 255, 0.2);
                    border: none;
                    color: white;
                    padding: 8px 16px;
                    border-radius: 6px;
                    cursor: pointer;
                    margin-top: 15px;
                ">
                    OK
                </button>
            </div>
        `;

        document.body.appendChild(errorDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.style.animation = 'scaleOut 0.3s ease-out forwards';
                setTimeout(() => errorDiv.remove(), 300);
            }
        }, 5000);
    }

    /**
     * Validate setup requirements
     * @param {string} setupType - Type of setup ('player' or 'computer')
     * @param {object} data - Setup data
     * @returns {object} Validation result
     */
    validateSetupRequirements(setupType, data) {
        const requirements = {
            player: {
                requiredFields: ['gameMode', 'players'],
                playerCount: 2,
                allowedModes: [GAME_CONSTANTS.GAME_MODES.QUICK, GAME_CONSTANTS.GAME_MODES.TOURNAMENT]
            },
            computer: {
                requiredFields: ['gameMode', 'players', 'ai', 'difficulty'],
                playerCount: 1,
                allowedModes: [GAME_CONSTANTS.GAME_MODES.COMPUTER]
            }
        };

        const req = requirements[setupType];
        const errors = [];

        // Check required fields
        req.requiredFields.forEach(field => {
            if (!(field in data) || data[field] === null || data[field] === undefined) {
                errors.push(`Missing required field: ${field}`);
            }
        });

        // Check player count
        if (data.players && data.players.length !== req.playerCount) {
            errors.push(`Expected ${req.playerCount} player(s), got ${data.players.length}`);
        }

        // Check allowed modes
        if (data.gameMode && !req.allowedModes.includes(data.gameMode)) {
            errors.push(`Game mode '${data.gameMode}' not allowed for ${setupType} setup`);
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Get setup recommendations
     * @param {string} setupType - Setup type
     * @returns {object} Setup recommendations
     */
    getSetupRecommendations(setupType) {
        const analytics = this.loadAnalytics();
        const allPlayers = PlayerModel.getAllPlayers();
        
        if (setupType === 'player') {
            // Recommend recent players and popular tournament settings
            return {
                recommendedPlayers: allPlayers.slice(0, 4),
                recommendedRounds: analytics.lastTournamentRounds || GAME_CONSTANTS.TOURNAMENT.DEFAULT_ROUNDS,
                popularMode: analytics.mostPopularMode || GAME_CONSTANTS.GAME_MODES.QUICK
            };
        } else if (setupType === 'computer') {
            // Recommend difficulty based on player performance
            const playerPerformance = this.calculatePlayerPerformance();
            return {
                recommendedDifficulty: this.recommendAIDifficulty(playerPerformance),
                lastPlayer: allPlayers[0] || null,
                performanceNote: this.getPerformanceNote(playerPerformance)
            };
        }
        
        return {};
    }

    /**
     * Calculate overall player performance
     * @returns {object} Performance metrics
     */
    calculatePlayerPerformance() {
        const allPlayers = PlayerModel.getAllPlayers();
        
        if (allPlayers.length === 0) {
            return { level: 'beginner', winRate: 0, totalGames: 0 };
        }

        const totalGames = allPlayers.reduce((sum, p) => sum + p.gamesPlayed, 0);
        const totalWins = allPlayers.reduce((sum, p) => sum + p.wins, 0);
        const overallWinRate = totalGames > 0 ? (totalWins / totalGames) * 100 : 0;
        
        let level;
        if (totalGames < 10) level = 'beginner';
        else if (overallWinRate >= 70) level = 'expert';
        else if (overallWinRate >= 50) level = 'intermediate';
        else level = 'novice';
        
        return {
            level,
            winRate: Math.round(overallWinRate),
            totalGames,
            totalWins
        };
    }

    /**
     * Recommend AI difficulty based on player performance
     * @param {object} performance - Player performance data
     * @returns {string} Recommended difficulty
     */
    recommendAIDifficulty(performance) {
        if (performance.level === 'beginner' || performance.winRate < 30) {
            return GAME_CONSTANTS.AI_DIFFICULTY.EASY;
        } else if (performance.level === 'expert' || performance.winRate > 70) {
            return GAME_CONSTANTS.AI_DIFFICULTY.HARD;
        } else {
            return GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM;
        }
    }

    /**
     * Get performance note for user
     * @param {object} performance - Performance data
     * @returns {string} Performance note
     */
    getPerformanceNote(performance) {
        if (performance.level === 'beginner') {
            return "Since you're new, we recommend starting with Easy AI to learn the ropes!";
        } else if (performance.level === 'expert') {
            return "Impressive! You might enjoy the challenge of Hard AI.";
        } else if (performance.winRate > 60) {
            return "You're doing well! Try Medium AI for a balanced challenge.";
        } else {
            return "Keep practicing! Easy or Medium AI will help you improve.";
        }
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
            console.error('❌ SetupController: Load analytics failed:', error);
            return {};
        }
    }

    /**
     * Reset controller state
     */
    reset() {
        console.log('⚙️ SetupController: Resetting');
        
        this.currentSetupType = null;
        this.isActive = false;
        
        // Remove event handlers
        if (this.playerKeyHandler) {
            document.removeEventListener('keydown', this.playerKeyHandler);
        }
        if (this.computerKeyHandler) {
            document.removeEventListener('keydown', this.computerKeyHandler);
        }
    }

    /**
     * Get controller state
     * @returns {object} Controller state
     */
    getState() {
        return {
            currentSetupType: this.currentSetupType,
            isActive: this.isActive,
            recommendations: this.getSetupRecommendations(this.currentSetupType),
            playerPerformance: this.calculatePlayerPerformance()
        };
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            ...this.getState(),
            eventHandlers: [
                'screen:player-setup:shown/hidden',
                'screen:computer-setup:shown/hidden',
                'player-setup:complete',
                'computer-setup:complete'
            ],
            views: {
                playerSetup: this.playerSetupView.getDebugInfo(),
                computerSetup: this.computerSetupView.getDebugInfo()
            }
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SetupController;
} else {
    window.SetupController = SetupController;
}
