/**
 * COMPUTERSETUPVIEW.JS - AI Setup Interface
 * Handles player name input and AI difficulty selection
 */

class ComputerSetupView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.SCREENS.COMPUTER_SETUP);
        this.selectedDifficulty = GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM;
        this.playerName = '';
        this.isValid = false;
        
        console.log('🤖 ComputerSetupView: Created');
    }

    /**
     * Render the computer setup interface
     * @param {object} data - Setup data
     */
    render(data = {}) {
        this.loadLastPlayerName();

        const content = `
            <div class="computer-setup-container">
                <!-- Header -->
                <div class="setup-header animate-fade-in">
                    <h1>🤖 vs Computer</h1>
                    <p class="setup-subtitle">
                        Choose your opponent and test your skills!
                    </p>
                </div>

                <!-- Player Name Input -->
                <div class="player-section animate-slide-up animate-delay-200">
                    <div class="form-group">
                        <label for="player-name" class="form-label">
                            <span style="color: var(--player-x-color);">Your Name (X)</span>
                        </label>
                        <input 
                            type="text" 
                            id="player-name" 
                            class="form-input" 
                            placeholder="Enter your name"
                            value="${this.playerName}"
                            maxlength="20"
                            autocomplete="off"
                        >
                        <div id="name-error" class="validation-error hidden"></div>
                    </div>
                </div>

                <!-- AI Difficulty Selection -->
                <div class="difficulty-section animate-slide-up animate-delay-400">
                    <h3>🎯 Choose Your Opponent</h3>
                    <div class="difficulty-grid">
                        ${this.generateDifficultyCards()}
                    </div>
                </div>

                <!-- AI Info Panel -->
                <div class="ai-info-panel animate-slide-up animate-delay-600">
                    <div class="ai-avatar">
                        <div class="ai-face" id="ai-face">🤖</div>
                        <div class="ai-name" id="ai-name">${GAME_CONSTANTS.AI_PERSONALITIES.medium.name}</div>
                    </div>
                    <div class="ai-description" id="ai-description">
                        ${GAME_CONSTANTS.AI_PERSONALITIES.medium.description}
                    </div>
                    <div class="ai-taunt" id="ai-taunt">
                        "${GAME_CONSTANTS.AI_PERSONALITIES.medium.taunt}"
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="action-buttons animate-slide-up animate-delay-800">
                    <button type="button" id="back-btn" class="btn btn-secondary">
                        <i data-lucide="arrow-left"></i>
                        Back
                    </button>
                    
                    <button type="button" id="start-game-btn" class="btn btn-primary" disabled>
                        <i data-lucide="play"></i>
                        Start Battle
                    </button>
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.addComputerSetupStyles();
        this.updateAIInfo();
    }

    /**
     * Generate difficulty selection cards
     * @returns {string} HTML for difficulty cards
     */
    generateDifficultyCards() {
        const difficulties = Object.values(GAME_CONSTANTS.AI_DIFFICULTY);
        
        return difficulties.map(difficulty => {
            const personality = GAME_CONSTANTS.AI_PERSONALITIES[difficulty];
            const isSelected = difficulty === this.selectedDifficulty;
            
            return `
                <div class="difficulty-card ${isSelected ? 'selected' : ''}" 
                     data-difficulty="${difficulty}">
                    <div class="difficulty-header">
                        <div class="difficulty-icon">${this.getDifficultyIcon(difficulty)}</div>
                        <div class="difficulty-name">${this.getDifficultyLabel(difficulty)}</div>
                    </div>
                    <div class="difficulty-personality">${personality.name}</div>
                    <div class="difficulty-description">${personality.description}</div>
                    <div class="difficulty-bars">
                        ${this.generateDifficultyBars(difficulty)}
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Generate difficulty indicator bars
     * @param {string} difficulty - Difficulty level
     * @returns {string} HTML for difficulty bars
     */
    generateDifficultyBars(difficulty) {
        const levels = {
            [GAME_CONSTANTS.AI_DIFFICULTY.EASY]: 1,
            [GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM]: 2,
            [GAME_CONSTANTS.AI_DIFFICULTY.HARD]: 3
        };
        
        const level = levels[difficulty];
        let bars = '';
        
        for (let i = 1; i <= 3; i++) {
            const active = i <= level;
            bars += `<div class="difficulty-bar ${active ? 'active' : ''}"></div>`;
        }
        
        return bars;
    }

    /**
     * Get difficulty icon
     * @param {string} difficulty - Difficulty level
     * @returns {string} Difficulty icon
     */
    getDifficultyIcon(difficulty) {
        const icons = {
            [GAME_CONSTANTS.AI_DIFFICULTY.EASY]: '😊',
            [GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM]: '🧐',
            [GAME_CONSTANTS.AI_DIFFICULTY.HARD]: '😈'
        };
        return icons[difficulty];
    }

    /**
     * Get difficulty label
     * @param {string} difficulty - Difficulty level
     * @returns {string} Difficulty label
     */
    getDifficultyLabel(difficulty) {
        const labels = {
            [GAME_CONSTANTS.AI_DIFFICULTY.EASY]: 'Easy',
            [GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM]: 'Medium',
            [GAME_CONSTANTS.AI_DIFFICULTY.HARD]: 'Hard'
        };
        return labels[difficulty];
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Player name input
        const nameInput = this.findElement('#player-name');
        this.addEventListener(nameInput, 'input', () => {
            this.validateForm();
        });

        // Difficulty selection
        const difficultyCards = this.findElements('.difficulty-card');
        difficultyCards.forEach(card => {
            this.addEventListener(card, 'click', () => {
                const difficulty = card.dataset.difficulty;
                this.selectDifficulty(difficulty);
            });
        });

        // Navigation buttons
        this.addEventListener(
            this.findElement('#back-btn'), 
            'click', 
            () => this.goBack()
        );

        this.addEventListener(
            this.findElement('#start-game-btn'), 
            'click', 
            () => this.handleStartGame()
        );

        // Initial validation
        this.validateForm();
    }

    /**
     * Select AI difficulty
     * @param {string} difficulty - Selected difficulty
     */
    selectDifficulty(difficulty) {
        // Remove selection from all cards
        const cards = this.findElements('.difficulty-card');
        cards.forEach(card => card.classList.remove('selected'));

        // Add selection to clicked card
        const selectedCard = this.findElement(`[data-difficulty="${difficulty}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
            this.selectedDifficulty = difficulty;
            
            // Animate selection
            Animator.pulse(selectedCard);
            
            // Update AI info panel
            this.updateAIInfo();
            
            console.log(`🤖 ComputerSetupView: Difficulty selected - ${difficulty}`);
        }
    }

    /**
     * Update AI information panel
     */
    updateAIInfo() {
        const personality = GAME_CONSTANTS.AI_PERSONALITIES[this.selectedDifficulty];
        
        // Update AI face emoji
        const faces = {
            [GAME_CONSTANTS.AI_DIFFICULTY.EASY]: '😊',
            [GAME_CONSTANTS.AI_DIFFICULTY.MEDIUM]: '🧐', 
            [GAME_CONSTANTS.AI_DIFFICULTY.HARD]: '😈'
        };
        
        this.updateElement('ai-face', faces[this.selectedDifficulty]);
        this.updateElement('ai-name', personality.name);
        this.updateElement('ai-description', personality.description);
        this.updateElement('ai-taunt', `"${personality.taunt}"`);

        // Animate AI face
        const aiFace = this.findElement('#ai-face');
        if (aiFace) {
            Animator.wiggle(aiFace);
        }
    }

    /**
     * Load last player name
     */
    loadLastPlayerName() {
        const lastPlayers = storageModel.loadLastPlayers();
        if (lastPlayers.length > 0) {
            this.playerName = lastPlayers[0].name;
        }
    }

    /**
     * Validate form
     * @returns {boolean} True if form is valid
     */
    validateForm() {
        const nameInput = this.findElement('#player-name');
        const playerName = nameInput.value.trim();
        const startButton = this.findElement('#start-game-btn');
        
        this.playerName = playerName;

        // Validate player name
        const nameValidation = Validator.validatePlayerName(playerName);
        
        if (!nameValidation.isValid) {
            this.showFieldError('name-error', nameValidation.errors[0]);
            nameInput.classList.add('error');
            this.isValid = false;
        } else {
            this.hideFieldError('name-error');
            nameInput.classList.remove('error');
            this.isValid = true;
        }

        // Update button state
        startButton.disabled = !this.isValid;
        
        if (this.isValid) {
            startButton.classList.remove('opacity-50');
            startButton.classList.add('hover-lift');
        } else {
            startButton.classList.add('opacity-50');
            startButton.classList.remove('hover-lift');
        }

        return this.isValid;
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
     * Handle start game
     */
    async handleStartGame() {
        if (!this.validateForm()) {
            const nameInput = this.findElement('#player-name');
            await Animator.shake(nameInput);
            return;
        }

        // Create player and AI
        const player = PlayerModel.createPlayer(this.playerName, GAME_CONSTANTS.PLAYER_SYMBOLS.X);
        const ai = new AIModel(this.selectedDifficulty);

        // Save last player for quick access
        storageModel.saveLastPlayers([
            { name: player.name, symbol: player.symbol, id: player.id }
        ]);

        // Prepare game setup data
        const setupData = {
            gameMode: GAME_CONSTANTS.GAME_MODES.COMPUTER,
            players: [player],
            ai: ai,
            difficulty: this.selectedDifficulty
        };

        console.log('🤖 ComputerSetupView: Starting game vs AI:', setupData);

        // Animate success
        const startButton = this.findElement('#start-game-btn');
        await Animator.pulse(startButton);

        // Emit setup complete event
        eventBus.emit('computer-setup:complete', setupData);

        // Navigate to game board
        router.navigateTo(GAME_CONSTANTS.SCREENS.GAME_BOARD, setupData);
    }

    /**
     * Go back to main menu
     */
    goBack() {
        console.log('🤖 ComputerSetupView: Going back to main menu');
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
    }

    /**
     * Add computer setup specific styles
     */
    addComputerSetupStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .computer-setup-container {
                max-width: 600px;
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
            
            .player-section {
                background: var(--bg-glass);
                backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-xl);
                padding: var(--spacing-lg);
                margin-bottom: var(--spacing-xl);
            }
            
            .difficulty-section {
                margin-bottom: var(--spacing-xl);
            }
            
            .difficulty-section h3 {
                text-align: center;
                color: rgba(255, 255, 255, 0.9);
                margin-bottom: var(--spacing-lg);
            }
            
            .difficulty-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                gap: var(--spacing-md);
            }
            
            .difficulty-card {
                background: rgba(255, 255, 255, 0.1);
                border: 2px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-lg);
                padding: var(--spacing-lg);
                text-align: center;
                cursor: pointer;
                transition: all var(--transition-normal);
                position: relative;
                overflow: hidden;
            }
            
            .difficulty-card:hover {
                transform: translateY(-4px);
                border-color: rgba(255, 255, 255, 0.4);
                background: rgba(255, 255, 255, 0.15);
            }
            
            .difficulty-card.selected {
                border-color: var(--accent-color);
                background: rgba(16, 185, 129, 0.2);
                transform: translateY(-2px) scale(1.05);
                box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
            }
            
            .difficulty-header {
                display: flex;
                flex-direction: column;
                align-items: center;
                margin-bottom: var(--spacing-sm);
            }
            
            .difficulty-icon {
                font-size: 2.5rem;
                margin-bottom: var(--spacing-xs);
            }
            
            .difficulty-name {
                font-size: 1.2rem;
                font-weight: 600;
                color: var(--text-white);
            }
            
            .difficulty-personality {
                font-size: 0.9rem;
                color: rgba(255, 255, 255, 0.8);
                font-weight: 500;
                margin-bottom: var(--spacing-sm);
            }
            
            .difficulty-description {
                font-size: 0.85rem;
                color: rgba(255, 255, 255, 0.7);
                margin-bottom: var(--spacing-sm);
                line-height: 1.4;
            }
            
            .difficulty-bars {
                display: flex;
                gap: 4px;
                justify-content: center;
                margin-top: var(--spacing-sm);
            }
            
            .difficulty-bar {
                width: 24px;
                height: 4px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 2px;
                transition: all var(--transition-fast);
            }
            
            .difficulty-bar.active {
                background: var(--accent-color);
            }
            
            .difficulty-card.selected .difficulty-bar.active {
                background: var(--text-white);
                box-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
            }
            
            .ai-info-panel {
                background: var(--bg-glass);
                backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-xl);
                padding: var(--spacing-xl);
                text-align: center;
                margin-bottom: var(--spacing-lg);
            }
            
            .ai-avatar {
                margin-bottom: var(--spacing-md);
            }
            
            .ai-face {
                font-size: 4rem;
                margin-bottom: var(--spacing-sm);
                animation: float 3s ease-in-out infinite;
            }
            
            .ai-name {
                font-size: 1.5rem;
                font-weight: 600;
                color: var(--text-white);
                margin-bottom: var(--spacing-xs);
            }
            
            .ai-description {
                font-size: 1rem;
                color: rgba(255, 255, 255, 0.8);
                margin-bottom: var(--spacing-sm);
            }
            
            .ai-taunt {
                font-size: 1.1rem;
                color: var(--celebration-color);
                font-style: italic;
                font-weight: 500;
            }
            
            .action-buttons {
                display: flex;
                gap: var(--spacing-md);
                justify-content: space-between;
            }
            
            .action-buttons .btn {
                flex: 1;
            }
            
            /* Float animation for AI face */
            @keyframes float {
                0%, 100% {
                    transform: translateY(0);
                }
                50% {
                    transform: translateY(-10px);
                }
            }
            
            /* Mobile Responsive */
            @media (max-width: 768px) {
                .computer-setup-container {
                    padding: var(--spacing-md);
                }
                
                .difficulty-grid {
                    grid-template-columns: 1fr;
                }
                
                .action-buttons {
                    flex-direction: column;
                }
                
                .ai-face {
                    font-size: 3rem;
                }
            }
        `;
        
        if (!document.getElementById('computer-setup-styles')) {
            style.id = 'computer-setup-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        if (event.key >= '1' && event.key <= '3') {
            const difficulties = Object.values(GAME_CONSTANTS.AI_DIFFICULTY);
            const difficulty = difficulties[parseInt(event.key) - 1];
            if (difficulty) {
                this.selectDifficulty(difficulty);
            }
        } else if (event.key === 'Enter' && this.isValid) {
            this.handleStartGame();
        } else if (event.key === 'Escape') {
            this.goBack();
        }
    }

    /**
     * Demo AI personality animation
     */
    demoAIPersonality() {
        const aiFace = this.findElement('#ai-face');
        const aiTaunt = this.findElement('#ai-taunt');
        
        if (aiFace && aiTaunt) {
            // Animate face
            Animator.bounce(aiFace);
            
            // Typewriter effect for taunt
            const currentTaunt = GAME_CONSTANTS.AI_PERSONALITIES[this.selectedDifficulty].taunt;
            aiTaunt.textContent = '';
            setTimeout(() => {
                Animator.typeWriter(aiTaunt, `"${currentTaunt}"`, 30);
            }, 300);
        }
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

        // Focus name input
        setTimeout(() => {
            const nameInput = this.findElement('#player-name');
            if (nameInput) {
                nameInput.focus();
            }
        }, 500);

        // Demo AI personality after a moment
        setTimeout(() => {
            this.demoAIPersonality();
        }, 1000);
    }

    /**
     * Get setup state
     * @returns {object} Current setup state
     */
    getSetupState() {
        return {
            playerName: this.playerName,
            selectedDifficulty: this.selectedDifficulty,
            isValid: this.isValid,
            aiPersonality: GAME_CONSTANTS.AI_PERSONALITIES[this.selectedDifficulty]
        };
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            setupState: this.getSetupState(),
            validationStatus: this.isValid
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComputerSetupView;
} else {
    window.ComputerSetupView = ComputerSetupView;
}
