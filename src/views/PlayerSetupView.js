/**
 * PLAYERSETUPVIEW.JS - Player Setup Interface
 * Handles player name input and tournament configuration
 */

class PlayerSetupView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.SCREENS.PLAYER_SETUP);
        this.gameMode = GAME_CONSTANTS.GAME_MODES.QUICK;
        this.formData = {
            player1Name: '',
            player2Name: '',
            tournamentRounds: GAME_CONSTANTS.TOURNAMENT.DEFAULT_ROUNDS
        };
        this.validationErrors = {};
        
        console.log('⚙️ PlayerSetupView: Created');
    }

    /**
     * Render the player setup form
     * @param {object} data - Data including game mode
     */
    render(data = {}) {
        this.gameMode = data.gameMode || GAME_CONSTANTS.GAME_MODES.QUICK;
        this.loadLastPlayers();

        const isTournament = this.gameMode === GAME_CONSTANTS.GAME_MODES.TOURNAMENT;
        
        const content = `
            <div class="player-setup-container">
                <!-- Header -->
                <div class="setup-header animate-fade-in">
                    <h1>⚙️ Player Setup</h1>
                    <p class="setup-subtitle">
                        ${isTournament ? 'Configure tournament players and rounds' : 'Enter player names for the game'}
                    </p>
                </div>

                <!-- Game Mode Indicator -->
                <div class="mode-indicator animate-slide-up animate-delay-200">
                    <div class="mode-badge ${this.gameMode}">
                        ${this.getModeIcon()} ${this.getModeLabel()}
                    </div>
                </div>

                <!-- Player Setup Form -->
                <form id="player-setup-form" class="setup-form animate-slide-up animate-delay-400">
                    
                    <!-- Player 1 Input -->
                    <div class="form-group">
                        <label for="player1-name" class="form-label">
                            <span style="color: var(--player-x-color);">Player 1 (X)</span>
                        </label>
                        <input 
                            type="text" 
                            id="player1-name" 
                            name="player1Name"
                            class="form-input" 
                            placeholder="Enter Player 1 name"
                            value="${this.formData.player1Name}"
                            maxlength="20"
                            autocomplete="off"
                        >
                        <div id="player1-error" class="validation-error hidden"></div>
                    </div>

                    <!-- Player 2 Input -->
                    <div class="form-group">
                        <label for="player2-name" class="form-label">
                            <span style="color: var(--player-o-color);">Player 2 (O)</span>
                        </label>
                        <input 
                            type="text" 
                            id="player2-name" 
                            name="player2Name"
                            class="form-input" 
                            placeholder="Enter Player 2 name"
                            value="${this.formData.player2Name}"
                            maxlength="20"
                            autocomplete="off"
                        >
                        <div id="player2-error" class="validation-error hidden"></div>
                    </div>

                    <!-- Tournament Rounds (only for tournament mode) -->
                    ${isTournament ? `
                        <div class="form-group tournament-only">
                            <label for="tournament-rounds" class="form-label">
                                🏆 Tournament Rounds
                            </label>
                            <select id="tournament-rounds" name="tournamentRounds" class="form-select">
                                ${this.generateRoundsOptions()}
                            </select>
                            <div class="form-hint">
                                First to win the most rounds becomes champion!
                            </div>
                        </div>
                    ` : ''}

                    <!-- Quick Access Players -->
                    <div class="quick-players animate-slide-up animate-delay-600">
                        <h4>🚀 Quick Start</h4>
                        <div class="quick-players-grid">
                            ${this.generateQuickPlayersButtons()}
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="action-buttons animate-slide-up animate-delay-800">
                        <button type="button" id="back-btn" class="btn btn-secondary">
                            <i data-lucide="arrow-left"></i>
                            Back
                        </button>
                        
                        <button type="submit" id="start-game-btn" class="btn btn-primary" disabled>
                            <i data-lucide="play"></i>
                            ${isTournament ? 'Start Tournament' : 'Start Game'}
                        </button>
                    </div>

                </form>

                <!-- Live Preview -->
                <div class="live-preview animate-fade-in animate-delay-1000">
                    <h4>📋 Game Preview</h4>
                    <div class="preview-content">
                        <div class="preview-item">
                            <strong>Mode:</strong> 
                            <span id="preview-mode">${this.getModeLabel()}</span>
                        </div>
                        <div class="preview-item">
                            <strong>Players:</strong> 
                            <span id="preview-players">Enter player names</span>
                        </div>
                        ${isTournament ? `
                            <div class="preview-item">
                                <strong>Rounds:</strong> 
                                <span id="preview-rounds">${this.formData.tournamentRounds}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.addPlayerSetupStyles();
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        const form = this.findElement('#player-setup-form');
        const player1Input = this.findElement('#player1-name');
        const player2Input = this.findElement('#player2-name');
        const roundsSelect = this.findElement('#tournament-rounds');
        const startButton = this.findElement('#start-game-btn');
        const backButton = this.findElement('#back-btn');

        // Form submission
        this.addEventListener(form, 'submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // Input validation (real-time)
        this.addEventListener(player1Input, 'input', () => {
            this.validateForm();
            this.updateLivePreview();
        });

        this.addEventListener(player2Input, 'input', () => {
            this.validateForm();
            this.updateLivePreview();
        });

        if (roundsSelect) {
            this.addEventListener(roundsSelect, 'change', () => {
                this.updateLivePreview();
            });
        }

        // Navigation buttons
        this.addEventListener(backButton, 'click', () => {
            this.goBack();
        });

        // Quick player buttons
        const quickButtons = this.findElements('.quick-player-btn');
        quickButtons.forEach(button => {
            this.addEventListener(button, 'click', (e) => {
                const playerData = JSON.parse(e.target.dataset.player);
                this.fillQuickPlayer(playerData);
            });
        });

        // Initial validation
        this.validateForm();
        this.updateLivePreview();
    }

    /**
     * Load last played players for quick access
     */
    loadLastPlayers() {
        const lastPlayers = storageModel.loadLastPlayers();
        
        // Pre-fill form if available
        if (lastPlayers.length >= 1) {
            this.formData.player1Name = lastPlayers[0].name;
        }
        if (lastPlayers.length >= 2) {
            this.formData.player2Name = lastPlayers[1].name;
        }
    }

    /**
     * Generate tournament rounds options
     * @returns {string} HTML options string
     */
    generateRoundsOptions() {
        let options = '';
        for (let i = GAME_CONSTANTS.TOURNAMENT.MIN_ROUNDS; i <= GAME_CONSTANTS.TOURNAMENT.MAX_ROUNDS; i++) {
            const selected = i === this.formData.tournamentRounds ? 'selected' : '';
            options += `<option value="${i}" ${selected}>${i} Round${i > 1 ? 's' : ''}</option>`;
        }
        return options;
    }

    /**
     * Generate quick players buttons
     * @returns {string} HTML buttons string
     */
    generateQuickPlayersButtons() {
        const recentPlayers = PlayerModel.getAllPlayers().slice(0, 4);
        
        if (recentPlayers.length === 0) {
            return `
                <div class="no-recent-players">
                    <i data-lucide="users" style="opacity: 0.5;"></i>
                    <span>No recent players</span>
                </div>
            `;
        }

        return recentPlayers.map(player => `
            <button type="button" class="quick-player-btn" data-player='${JSON.stringify(player)}'>
                <div class="quick-player-info">
                    <div class="quick-player-name">${player.name}</div>
                    <div class="quick-player-stats">${player.wins}W - ${player.winRate}%</div>
                </div>
            </button>
        `).join('');
    }

    /**
     * Fill form with quick player data
     * @param {object} playerData - Player data to fill
     */
    fillQuickPlayer(playerData) {
        const player1Input = this.findElement('#player1-name');
        const player2Input = this.findElement('#player2-name');

        // Smart filling logic
        if (!player1Input.value.trim()) {
            player1Input.value = playerData.name;
            this.formData.player1Name = playerData.name;
        } else if (!player2Input.value.trim() && player1Input.value.trim() !== playerData.name) {
            player2Input.value = playerData.name;
            this.formData.player2Name = playerData.name;
        } else {
            // Swap if same name or both filled
            player2Input.value = player1Input.value;
            player1Input.value = playerData.name;
            this.formData.player2Name = this.formData.player1Name;
            this.formData.player1Name = playerData.name;
        }

        // Trigger validation and preview update
        this.validateForm();
        this.updateLivePreview();
        
        // Visual feedback
        Animator.pulse(player1Input);
        if (player2Input.value) {
            setTimeout(() => Animator.pulse(player2Input), 200);
        }
    }

    /**
     * Validate form inputs
     * @returns {boolean} True if form is valid
     */
    validateForm() {
        const player1Name = this.findElement('#player1-name').value.trim();
        const player2Name = this.findElement('#player2-name').value.trim();
        
        this.formData.player1Name = player1Name;
        this.formData.player2Name = player2Name;
        
        const startButton = this.findElement('#start-game-btn');
        this.validationErrors = {};

        // Validate player 1 name
        const player1Validation = Validator.validatePlayerName(player1Name);
        if (!player1Validation.isValid) {
            this.validationErrors.player1 = player1Validation.errors;
            this.showFieldError('player1-error', player1Validation.errors[0]);
        } else {
            this.hideFieldError('player1-error');
        }

        // Validate player 2 name
        const player2Validation = Validator.validatePlayerName(player2Name);
        if (!player2Validation.isValid) {
            this.validationErrors.player2 = player2Validation.errors;
            this.showFieldError('player2-error', player2Validation.errors[0]);
        } else {
            this.hideFieldError('player2-error');
        }

        // Validate unique names
        if (player1Validation.isValid && player2Validation.isValid) {
            const uniqueValidation = Validator.validateUniquePlayerNames(player1Name, player2Name);
            if (!uniqueValidation.isValid) {
                this.validationErrors.unique = uniqueValidation.errors;
                this.showFieldError('player2-error', uniqueValidation.errors[0]);
            }
        }

        // Update button state
        const isValid = Object.keys(this.validationErrors).length === 0;
        startButton.disabled = !isValid;
        
        if (isValid) {
            startButton.classList.remove('opacity-50');
            startButton.classList.add('hover-lift');
        } else {
            startButton.classList.add('opacity-50');
            startButton.classList.remove('hover-lift');
        }

        return isValid;
    }

    /**
     * Show field error
     * @param {string} errorId - Error element ID
     * @param {string} message - Error message
     */
    showFieldError(errorId, message) {
        const errorElement = this.findElement(`#${errorId}`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.remove('hidden');
        }
    }

    /**
     * Hide field error
     * @param {string} errorId - Error element ID
     */
    hideFieldError(errorId) {
        const errorElement = this.findElement(`#${errorId}`);
        if (errorElement) {
            errorElement.classList.add('hidden');
        }
    }

    /**
     * Update live preview
     */
    updateLivePreview() {
        const player1Name = this.formData.player1Name || 'Player 1';
        const player2Name = this.formData.player2Name || 'Player 2';
        const rounds = this.findElement('#tournament-rounds')?.value || this.formData.tournamentRounds;

        this.updateElement('preview-mode', this.getModeLabel());
        this.updateElement('preview-players', `${player1Name} vs ${player2Name}`);
        
        if (this.gameMode === GAME_CONSTANTS.GAME_MODES.TOURNAMENT) {
            this.updateElement('preview-rounds', rounds);
        }
    }

    /**
     * Handle form submission
     */
    async handleFormSubmit() {
        if (!this.validateForm()) {
            // Shake form on invalid submission
            const form = this.findElement('#player-setup-form');
            await Animator.shake(form);
            return;
        }

        // Get form data
        const player1Name = this.findElement('#player1-name').value.trim();
        const player2Name = this.findElement('#player2-name').value.trim();
        const tournamentRounds = this.findElement('#tournament-rounds')?.value || 
                                GAME_CONSTANTS.TOURNAMENT.DEFAULT_ROUNDS;

        // Create player models
        const player1 = PlayerModel.createPlayer(player1Name, GAME_CONSTANTS.PLAYER_SYMBOLS.X);
        const player2 = PlayerModel.createPlayer(player2Name, GAME_CONSTANTS.PLAYER_SYMBOLS.O);

        // Save last players for quick access
        storageModel.saveLastPlayers([
            { name: player1.name, symbol: player1.symbol, id: player1.id },
            { name: player2.name, symbol: player2.symbol, id: player2.id }
        ]);

        // Prepare game setup data
        const setupData = {
            gameMode: this.gameMode,
            players: [player1, player2],
            tournamentRounds: parseInt(tournamentRounds)
        };

        console.log('⚙️ PlayerSetupView: Form submitted with data:', setupData);

        // Animate success
        const startButton = this.findElement('#start-game-btn');
        await Animator.pulse(startButton);

        // Emit setup complete event
        eventBus.emit('player-setup:complete', setupData);

        // Navigate to game board
        router.navigateTo(GAME_CONSTANTS.SCREENS.GAME_BOARD, setupData);
    }

    /**
     * Go back to main menu
     */
    goBack() {
        console.log('⚙️ PlayerSetupView: Going back to main menu');
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
    }

    /**
     * Get mode icon
     * @returns {string} Mode icon
     */
    getModeIcon() {
        const icons = {
            [GAME_CONSTANTS.GAME_MODES.QUICK]: '⚡',
            [GAME_CONSTANTS.GAME_MODES.TOURNAMENT]: '🏆',
            [GAME_CONSTANTS.GAME_MODES.COMPUTER]: '🤖'
        };
        return icons[this.gameMode] || '🎮';
    }

    /**
     * Get mode label
     * @returns {string} Mode label
     */
    getModeLabel() {
        const labels = {
            [GAME_CONSTANTS.GAME_MODES.QUICK]: 'Quick Game',
            [GAME_CONSTANTS.GAME_MODES.TOURNAMENT]: 'Tournament Mode',
            [GAME_CONSTANTS.GAME_MODES.COMPUTER]: 'vs Computer'
        };
        return labels[this.gameMode] || 'Unknown Mode';
    }

    /**
     * Add player setup specific styles
     */
    addPlayerSetupStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .player-setup-container {
                max-width: 500px;
                width: 100%;
                padding: var(--spacing-lg);
            }
            
            .setup-header {
                text-align: center;
                margin-bottom: var(--spacing-xl);
            }
            
            .setup-subtitle {
                font-size: 1.1rem;
                color: rgba(255, 255, 255, 0.8);
                margin-top: var(--spacing-sm);
            }
            
            .mode-indicator {
                display: flex;
                justify-content: center;
                margin-bottom: var(--spacing-xl);
            }
            
            .mode-badge {
                padding: var(--spacing-sm) var(--spacing-lg);
                border-radius: var(--radius-full);
                font-weight: 600;
                font-size: 1.1rem;
                display: flex;
                align-items: center;
                gap: var(--spacing-xs);
            }
            
            .mode-badge.quick {
                background: var(--btn-quick);
                color: var(--text-white);
            }
            
            .mode-badge.tournament {
                background: var(--btn-tournament);
                color: var(--text-white);
            }
            
            .mode-badge.computer {
                background: var(--btn-computer);
                color: var(--text-primary);
            }
            
            .setup-form {
                background: var(--bg-glass);
                backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-xl);
                padding: var(--spacing-xl);
                margin-bottom: var(--spacing-lg);
            }
            
            .form-hint {
                font-size: 0.85rem;
                color: rgba(255, 255, 255, 0.7);
                margin-top: var(--spacing-xs);
                text-align: center;
                font-style: italic;
            }
            
            .quick-players {
                margin: var(--spacing-lg) 0;
            }
            
            .quick-players h4 {
                color: rgba(255, 255, 255, 0.9);
                margin-bottom: var(--spacing-sm);
                font-size: 1rem;
                text-align: center;
            }
            
            .quick-players-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: var(--spacing-xs);
            }
            
            .quick-player-btn {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-sm);
                padding: var(--spacing-sm);
                cursor: pointer;
                transition: all var(--transition-fast);
                text-align: center;
            }
            
            .quick-player-btn:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: scale(1.05);
            }
            
            .quick-player-name {
                font-weight: 600;
                color: var(--text-white);
                font-size: 0.9rem;
            }
            
            .quick-player-stats {
                font-size: 0.75rem;
                color: rgba(255, 255, 255, 0.7);
                margin-top: 2px;
            }
            
            .no-recent-players {
                text-align: center;
                color: rgba(255, 255, 255, 0.5);
                padding: var(--spacing-lg);
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: var(--spacing-xs);
            }
            
            .action-buttons {
                display: flex;
                gap: var(--spacing-md);
                justify-content: space-between;
            }
            
            .action-buttons .btn {
                flex: 1;
            }
            
            .live-preview {
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: var(--radius-lg);
                padding: var(--spacing-lg);
            }
            
            .live-preview h4 {
                color: rgba(255, 255, 255, 0.9);
                margin-bottom: var(--spacing-sm);
                text-align: center;
            }
            
            .preview-content {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-xs);
            }
            
            .preview-item {
                display: flex;
                justify-content: space-between;
                color: rgba(255, 255, 255, 0.8);
                font-size: 0.9rem;
            }
            
            .preview-item strong {
                color: var(--text-white);
            }
            
            /* Form Input Styling */
            .form-input:focus {
                transform: scale(1.02) !important;
                box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.3) !important;
            }
            
            .form-input.error {
                border-color: var(--danger-color) !important;
                box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.3) !important;
            }
            
            /* Mobile Responsive */
            @media (max-width: 768px) {
                .player-setup-container {
                    padding: var(--spacing-md);
                }
                
                .quick-players-grid {
                    grid-template-columns: repeat(2, 1fr);
                }
                
                .action-buttons {
                    flex-direction: column;
                }
            }
        `;
        
        if (!document.getElementById('player-setup-styles')) {
            style.id = 'player-setup-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        if (event.key === 'Enter' && event.ctrlKey) {
            // Ctrl+Enter to submit form
            event.preventDefault();
            this.handleFormSubmit();
        } else if (event.key === 'Escape') {
            // Escape to go back
            this.goBack();
        }
    }

    /**
     * Auto-fill demo players for testing
     */
    fillDemoPlayers() {
        const demoPlayers = [
            ['Alice', 'Bob'],
            ['Charlie', 'Diana'],
            ['Player1', 'Player2']
        ];
        
        const randomPair = demoPlayers[Math.floor(Math.random() * demoPlayers.length)];
        
        this.findElement('#player1-name').value = randomPair[0];
        this.findElement('#player2-name').value = randomPair[1];
        this.formData.player1Name = randomPair[0];
        this.formData.player2Name = randomPair[1];
        
        this.validateForm();
        this.updateLivePreview();
        
        // Visual feedback
        Animator.bounce(this.findElement('#player1-name'));
        setTimeout(() => Animator.bounce(this.findElement('#player2-name')), 200);
    }

    /**
     * Override show method to setup keyboard listeners
     */
    async show(data = {}) {
        await super.show(data);
        
        // Setup keyboard listeners
        this.addEventListener(document, 'keydown', (event) => {
            if (this.isVisible) {
                this.handleKeyboardShortcuts(event);
            }
        });

        // Focus first input
        setTimeout(() => {
            const firstInput = this.findElement('#player1-name');
            if (firstInput) {
                firstInput.focus();
            }
        }, 500);
    }

    /**
     * Get current form state
     * @returns {object} Current form state
     */
    getFormState() {
        return {
            ...this.formData,
            gameMode: this.gameMode,
            isValid: Object.keys(this.validationErrors).length === 0,
            validationErrors: { ...this.validationErrors }
        };
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            gameMode: this.gameMode,
            formData: this.formData,
            validationErrors: this.validationErrors,
            formState: this.getFormState()
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PlayerSetupView;
} else {
    window.PlayerSetupView = PlayerSetupView;
}
