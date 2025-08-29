/**
 * MAINMENUVIEW.JS - Main Menu Interface
 * Displays welcome screen with game mode selection and statistics
 */

class MainMenuView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.SCREENS.MAIN_MENU);
        this.playerStats = null;
        this.setupEventHandlers();
        
        console.log('🏠 MainMenuView: Created');
    }

    /**
     * Render the main menu content
     * @param {object} data - Data to render
     */
    render(data = {}) {
        this.playerStats = data.playerStats || this.loadPlayerStats();
        
        const content = `
            <div class="main-menu-container">
                <!-- Welcome Header -->
                <div class="welcome-section">
                    <h1 class="game-title animate-fade-in">🎮 Tic Tac Toe</h1>
                    <p class="game-subtitle animate-fade-in animate-delay-200">
                        Challenge friends or test your skills against AI!
                    </p>
                </div>

                <!-- Game Mode Buttons -->
                <div class="game-modes animate-slide-up animate-delay-400">
                    <button id="quick-game-btn" class="btn btn-quick hover-lift">
                        <i data-lucide="zap"></i>
                        Quick Game
                        <span class="btn-subtitle">Play a single round</span>
                    </button>

                    <button id="tournament-btn" class="btn btn-tournament hover-lift">
                        <i data-lucide="trophy"></i>
                        Tournament
                        <span class="btn-subtitle">Best of multiple rounds</span>
                    </button>

                    <button id="vs-computer-btn" class="btn btn-computer hover-lift">
                        <i data-lucide="cpu"></i>
                        vs Computer
                        <span class="btn-subtitle">Challenge AI opponent</span>
                    </button>
                </div>

                <!-- Statistics Panel -->
                <div class="stats-panel animate-slide-up animate-delay-600">
                    <h3>📊 Your Statistics</h3>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <div class="stat-icon">🏆</div>
                            <div class="stat-content">
                                <div class="stat-value" id="total-wins">${this.playerStats.totalWins}</div>
                                <div class="stat-label">Total Wins</div>
                            </div>
                        </div>

                        <div class="stat-item">
                            <div class="stat-icon">🎮</div>
                            <div class="stat-content">
                                <div class="stat-value" id="total-games">${this.playerStats.totalGames}</div>
                                <div class="stat-label">Games Played</div>
                            </div>
                        </div>

                        <div class="stat-item">
                            <div class="stat-icon">📈</div>
                            <div class="stat-content">
                                <div class="stat-value" id="win-rate">${this.playerStats.winRate}%</div>
                                <div class="stat-label">Win Rate</div>
                            </div>
                        </div>

                        <div class="stat-item">
                            <div class="stat-icon">🔥</div>
                            <div class="stat-content">
                                <div class="stat-value" id="best-streak">${this.playerStats.bestStreak}</div>
                                <div class="stat-label">Best Streak</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Additional Options -->
                <div class="additional-options animate-fade-in animate-delay-800">
                    <button id="stats-btn" class="btn btn-stats btn-secondary">
                        <i data-lucide="bar-chart"></i>
                        Detailed Stats
                    </button>
                    
                    <button id="settings-btn" class="btn btn-secondary">
                        <i data-lucide="settings"></i>
                        Settings
                    </button>
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        // Add button subtitle styling
        this.addButtonSubtitleStyles();
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Game mode buttons
        this.addEventListener(
            this.findElement('#quick-game-btn'), 
            'click', 
            () => this.handleGameModeSelection(GAME_CONSTANTS.GAME_MODES.QUICK)
        );

        this.addEventListener(
            this.findElement('#tournament-btn'), 
            'click', 
            () => this.handleGameModeSelection(GAME_CONSTANTS.GAME_MODES.TOURNAMENT)
        );

        this.addEventListener(
            this.findElement('#vs-computer-btn'), 
            'click', 
            () => this.handleGameModeSelection(GAME_CONSTANTS.GAME_MODES.COMPUTER)
        );

        // Additional options
        this.addEventListener(
            this.findElement('#stats-btn'), 
            'click', 
            () => this.showDetailedStats()
        );

        this.addEventListener(
            this.findElement('#settings-btn'), 
            'click', 
            () => this.showSettings()
        );

        // Add ripple effects to buttons
        this.addRippleEffects();
    }

    /**
     * Handle game mode selection
     * @param {string} mode - Selected game mode
     */
    handleGameModeSelection(mode) {
        console.log(`🏠 MainMenuView: Game mode selected - ${mode}`);
        
        // Emit navigation event
        eventBus.emit('navigation:game-mode-selected', {
            mode,
            timestamp: Date.now()
        });
        
        // Determine next screen based on mode
        let nextScreen;
        switch (mode) {
            case GAME_CONSTANTS.GAME_MODES.QUICK:
            case GAME_CONSTANTS.GAME_MODES.TOURNAMENT:
                nextScreen = GAME_CONSTANTS.SCREENS.PLAYER_SETUP;
                break;
            case GAME_CONSTANTS.GAME_MODES.COMPUTER:
                nextScreen = GAME_CONSTANTS.SCREENS.COMPUTER_SETUP;
                break;
            default:
                console.error('❌ MainMenuView: Unknown game mode:', mode);
                return;
        }

        // Navigate to appropriate setup screen
        router.navigateTo(nextScreen, { gameMode: mode });
    }

    /**
     * Show detailed statistics modal
     */
    showDetailedStats() {
        console.log('🏠 MainMenuView: Showing detailed stats');
        
        // Get all player data
        const allPlayers = PlayerModel.getAllPlayers();
        
        eventBus.emit('popup:show-stats', {
            players: allPlayers,
            overall: this.playerStats
        });
    }

    /**
     * Show settings modal
     */
    showSettings() {
        console.log('🏠 MainMenuView: Showing settings');
        
        const currentSettings = storageModel.loadSettings();
        
        eventBus.emit('popup:show-settings', {
            settings: currentSettings
        });
    }

    /**
     * Load player statistics from storage
     * @returns {object} Aggregated player statistics
     */
    loadPlayerStats() {
        const allPlayers = PlayerModel.getAllPlayers();
        
        if (allPlayers.length === 0) {
            return {
                totalWins: 0,
                totalGames: 0,
                winRate: 0,
                bestStreak: 0,
                totalDraws: 0,
                totalLosses: 0
            };
        }

        // Aggregate statistics from all players
        const stats = allPlayers.reduce((acc, player) => {
            acc.totalWins += player.wins || 0;
            acc.totalGames += player.gamesPlayed || 0;
            acc.totalDraws += player.draws || 0;
            acc.totalLosses += player.losses || 0;
            acc.bestStreak = Math.max(acc.bestStreak, player.maxWinStreak || 0);
            return acc;
        }, {
            totalWins: 0,
            totalGames: 0,
            totalDraws: 0,
            totalLosses: 0,
            bestStreak: 0
        });

        // Calculate win rate
        stats.winRate = stats.totalGames > 0 
            ? Math.round((stats.totalWins / stats.totalGames) * 100) 
            : 0;

        return stats;
    }

    /**
     * Update statistics display
     * @param {object} newStats - Updated statistics
     */
    updateStats(newStats = null) {
        if (newStats) {
            this.playerStats = newStats;
        } else {
            this.playerStats = this.loadPlayerStats();
        }

        // Update DOM elements
        this.updateElement('total-wins', this.playerStats.totalWins);
        this.updateElement('total-games', this.playerStats.totalGames);
        this.updateElement('win-rate', `${this.playerStats.winRate}%`);
        this.updateElement('best-streak', this.playerStats.bestStreak);

        // Animate stat updates
        this.animateStatUpdates();
    }

    /**
     * Animate statistics updates
     */
    animateStatUpdates() {
        const statValues = this.findElements('.stat-value');
        statValues.forEach((element, index) => {
            setTimeout(() => {
                Animator.pulse(element);
            }, index * 100);
        });
    }

    /**
     * Add button subtitle styling
     */
    addButtonSubtitleStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .btn-subtitle {
                display: block;
                font-size: 0.75rem;
                font-weight: 400;
                opacity: 0.8;
                margin-top: 4px;
            }
            
            .main-menu-container {
                max-width: 600px;
                width: 100%;
                text-align: center;
                padding: var(--spacing-lg);
            }
            
            .welcome-section {
                margin-bottom: var(--spacing-xl);
            }
            
            .game-title {
                font-size: 4rem !important;
                margin-bottom: var(--spacing-md) !important;
            }
            
            .game-subtitle {
                font-size: 1.2rem;
                color: rgba(255, 255, 255, 0.9);
                margin-bottom: var(--spacing-xl);
                font-weight: 300;
            }
            
            .game-modes {
                display: grid;
                gap: var(--spacing-lg);
                margin-bottom: var(--spacing-xl);
            }
            
            .game-modes .btn {
                flex-direction: column;
                min-height: 80px;
                padding: var(--spacing-lg);
                text-align: center;
            }
            
            .stats-panel {
                background: var(--bg-glass);
                backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: var(--radius-xl);
                padding: var(--spacing-xl);
                margin-bottom: var(--spacing-lg);
            }
            
            .stats-panel h3 {
                margin-bottom: var(--spacing-lg);
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: var(--spacing-md);
            }
            
            .stat-item {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: var(--spacing-md);
                background: rgba(255, 255, 255, 0.1);
                border-radius: var(--radius-md);
                transition: all var(--transition-normal);
            }
            
            .stat-item:hover {
                background: rgba(255, 255, 255, 0.15);
                transform: translateY(-2px);
            }
            
            .stat-icon {
                font-size: 2rem;
                margin-bottom: var(--spacing-xs);
            }
            
            .stat-value {
                font-size: 2rem;
                font-weight: 700;
                color: var(--text-white);
                line-height: 1;
            }
            
            .stat-label {
                font-size: 0.8rem;
                color: rgba(255, 255, 255, 0.7);
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-top: 4px;
            }
            
            .additional-options {
                display: flex;
                gap: var(--spacing-md);
                justify-content: center;
                flex-wrap: wrap;
            }
            
            .additional-options .btn {
                min-width: 150px;
                background: rgba(255, 255, 255, 0.1) !important;
                color: rgba(255, 255, 255, 0.9) !important;
                border: 1px solid rgba(255, 255, 255, 0.2) !important;
            }
            
            .additional-options .btn:hover {
                background: rgba(255, 255, 255, 0.2) !important;
                border-color: rgba(255, 255, 255, 0.4) !important;
            }
            
            /* Mobile responsive */
            @media (max-width: 768px) {
                .game-title {
                    font-size: 2.5rem !important;
                }
                
                .stats-grid {
                    grid-template-columns: repeat(2, 1fr);
                }
                
                .additional-options {
                    flex-direction: column;
                }
                
                .additional-options .btn {
                    min-width: 100%;
                }
            }
        `;
        
        if (!document.getElementById('main-menu-styles')) {
            style.id = 'main-menu-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Show main menu with animation
     */
    async animateIn() {
        // Staggered animation for different sections
        const sections = [
            '.welcome-section',
            '.game-modes',
            '.stats-panel',
            '.additional-options'
        ];

        for (let i = 0; i < sections.length; i++) {
            const section = this.findElement(sections[i]);
            if (section) {
                setTimeout(() => {
                    section.classList.add('animate-slide-up');
                }, i * 200);
            }
        }

        return this.delay(GAME_CONSTANTS.ANIMATIONS.SLOW);
    }

    /**
     * Hide main menu with animation
     */
    async animateOut() {
        const container = this.findElement('.main-menu-container');
        if (container) {
            await Animator.fadeOut(container, GAME_CONSTANTS.ANIMATIONS.NORMAL);
        }
        return Promise.resolve();
    }

    /**
     * Add ripple effects to buttons
     */
    addRippleEffects() {
        const buttons = this.findElements('.btn');
        buttons.forEach(button => {
            this.addEventListener(button, 'click', (event) => {
                Animator.createRipple(button, event);
            });
        });
    }

    /**
     * Setup event handlers for main menu
     */
    setupEventHandlers() {
        // Listen for player statistics updates
        this.subscribe(GAME_CONSTANTS.EVENTS.PLAYER_SCORE_UPDATED, () => {
            this.updateStats();
        });

        // Listen for screen shown event
        this.subscribe(`screen:${this.containerId}:shown`, (data) => {
            this.updateStats();
        });
    }

    /**
     * Show welcome back message for returning players
     */
    showWelcomeBack() {
        const lastPlayers = storageModel.loadLastPlayers();
        
        if (lastPlayers.length > 0) {
            const welcomeMessage = document.createElement('div');
            welcomeMessage.className = 'welcome-back-message';
            welcomeMessage.innerHTML = `
                <div style="
                    background: rgba(16, 185, 129, 0.1);
                    border: 1px solid var(--accent-color);
                    color: var(--accent-color);
                    padding: var(--spacing-sm);
                    border-radius: var(--radius-md);
                    margin-bottom: var(--spacing-lg);
                    animation: slideInDown 0.5s ease-out;
                ">
                    <i data-lucide="user-check" style="width: 16px; height: 16px; margin-right: 8px;"></i>
                    Welcome back, ${lastPlayers[0].name}!
                </div>
            `;
            
            const welcomeSection = this.findElement('.welcome-section');
            if (welcomeSection) {
                welcomeSection.appendChild(welcomeMessage);
                
                // Auto-hide after 3 seconds
                setTimeout(() => {
                    welcomeMessage.style.animation = 'fadeOut 0.5s ease-out forwards';
                    setTimeout(() => welcomeMessage.remove(), 500);
                }, 3000);
            }
        }
    }

    /**
     * Update display after returning from other screens
     */
    refresh() {
        this.updateStats();
        this.showWelcomeBack();
    }

    /**
     * Get main menu state
     * @returns {object} Current main menu state
     */
    getState() {
        return {
            ...super.getState(),
            playerStats: this.playerStats,
            lastRefresh: Date.now()
        };
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        switch (event.key) {
            case '1':
                this.handleGameModeSelection(GAME_CONSTANTS.GAME_MODES.QUICK);
                break;
            case '2':
                this.handleGameModeSelection(GAME_CONSTANTS.GAME_MODES.TOURNAMENT);
                break;
            case '3':
                this.handleGameModeSelection(GAME_CONSTANTS.GAME_MODES.COMPUTER);
                break;
            case 's':
                this.showDetailedStats();
                break;
            case 'Escape':
                // Could show exit confirmation
                break;
        }
    }

    /**
     * Show achievement notification
     * @param {object} achievement - Achievement data
     */
    showAchievement(achievement) {
        const achievementEl = document.createElement('div');
        achievementEl.className = 'achievement-notification';
        achievementEl.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #FFE259, #FFA751);
                color: var(--text-primary);
                padding: var(--spacing-md);
                border-radius: var(--radius-lg);
                box-shadow: var(--shadow-card);
                z-index: 1000;
                animation: slideInRight 0.5s ease-out;
                max-width: 300px;
            ">
                <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                    <div style="font-size: 1.5rem;">${achievement.icon}</div>
                    <div>
                        <div style="font-weight: 600;">${achievement.title}</div>
                        <div style="font-size: 0.9rem; opacity: 0.8;">${achievement.description}</div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(achievementEl);

        // Auto-remove after 4 seconds
        setTimeout(() => {
            achievementEl.style.animation = 'slideOutRight 0.5s ease-out forwards';
            setTimeout(() => achievementEl.remove(), 500);
        }, 4000);
    }

    /**
     * Setup keyboard event listeners
     */
    setupKeyboardListeners() {
        this.addEventListener(document, 'keydown', (event) => {
            if (this.isVisible) {
                this.handleKeyboardShortcuts(event);
            }
        });
    }

    /**
     * Override show method to add keyboard listeners
     */
    async show(data = {}) {
        await super.show(data);
        this.setupKeyboardListeners();
        this.showWelcomeBack();
    }

    /**
     * Create floating particles animation
     */
    createFloatingParticles() {
        const particleCount = 15;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 20 + 10}px;
                height: ${Math.random() * 20 + 10}px;
                background: rgba(255, 255, 255, ${Math.random() * 0.3 + 0.1});
                border-radius: 50%;
                pointer-events: none;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                animation: float ${Math.random() * 10 + 5}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;

            this.container.appendChild(particle);
            particles.push(particle);
        }

        // Clean up particles when view is hidden
        this.particles = particles;
    }

    /**
     * Clean up floating particles
     */
    cleanupParticles() {
        if (this.particles) {
            this.particles.forEach(particle => particle.remove());
            this.particles = [];
        }
    }

    /**
     * Override hide method to cleanup particles
     */
    async hide() {
        this.cleanupParticles();
        await super.hide();
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            playerStats: this.playerStats,
            particleCount: this.particles ? this.particles.length : 0,
            lastStatsUpdate: this.lastStatsUpdate
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MainMenuView;
} else {
    window.MainMenuView = MainMenuView;
}
