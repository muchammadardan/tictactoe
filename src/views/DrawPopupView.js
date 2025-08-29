/**
 * DRAWPOPUPVIEW.JS - Draw Popup Interface
 * Displays tie game notification and options
 */

class DrawPopupView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.POPUPS.DRAW);
        this.drawData = null;
        
        console.log('🤝 DrawPopupView: Created');
    }

    /**
     * Render the draw popup
     * @param {object} data - Draw data
     */
    render(data = {}) {
        this.drawData = data;

        const content = `
            <div class="popup-container draw-popup">
                <!-- Close Button -->
                <button class="close-btn" id="close-popup">
                    <i data-lucide="x"></i>
                </button>

                <!-- Draw Header -->
                <div class="draw-header animate-bounce">
                    <div class="draw-emoji">🤝</div>
                    <h1 class="draw-title">DRAW!</h1>
                    <h2 class="draw-subtitle">It's a Tie!</h2>
                </div>

                <!-- Mini Board Display -->
                <div class="mini-board-section animate-scale-in animate-delay-300">
                    <div class="mini-board" id="mini-board">
                        ${this.generateMiniBoard()}
                    </div>
                </div>

                <!-- Encouraging Message -->
                <div class="draw-message animate-fade-in animate-delay-500">
                    <p class="primary-message">No winner this time!</p>
                    <p class="secondary-message">Better luck next round</p>
                </div>

                <!-- Updated Scores -->
                <div class="updated-scores animate-slide-up animate-delay-700">
                    <h3>📊 Current Scores</h3>
                    <div class="scores-container">
                        ${this.generateUpdatedScores()}
                    </div>
                </div>

                <!-- Tournament Progress (if applicable) -->
                ${this.drawData.tournament ? this.generateTournamentProgress() : ''}

                <!-- Action Buttons -->
                <div class="action-buttons animate-slide-up animate-delay-900">
                    ${this.generateActionButtons()}
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.addDrawPopupStyles();
        this.createMutedCelebration();
    }

    /**
     * Generate mini board display
     * @returns {string} HTML for mini board
     */
    generateMiniBoard() {
        const board = this.drawData.gameState?.board || Array(9).fill(null);
        
        return board.map((cell, index) => `
            <div class="mini-cell ${cell ? cell.toLowerCase() : ''}">
                ${cell || ''}
            </div>
        `).join('');
    }

    /**
     * Generate updated scores display
     * @returns {string} HTML for updated scores
     */
    generateUpdatedScores() {
        if (this.drawData.isAIGame) {
            const player = this.drawData.players[0];
            return `
                <div class="score-item">
                    <span style="color: var(--player-x-color);">
                        <span class="player-symbol">X</span>
                        ${player.name}
                    </span>
                    <span class="score-value stat-win">${player.wins || 0}</span>
                </div>
                <div class="score-item">
                    <span style="color: var(--player-o-color);">
                        <span class="player-symbol">O</span>
                        Computer
                    </span>
                    <span class="score-value stat-loss">${player.losses || 0}</span>
                </div>
                <div class="score-item draw-highlight">
                    <span>
                        <span class="emoji">🤝</span>
                        Draws
                    </span>
                    <span class="score-value stat-draw">${player.draws || 0}</span>
                </div>
            `;
        } else {
            const player1 = this.drawData.players[0];
            const player2 = this.drawData.players[1];
            
            return `
                <div class="score-item">
                    <span style="color: var(--player-x-color);">
                        <span class="player-symbol">X</span>
                        ${player1.name}
                    </span>
                    <span class="score-value stat-win">${player1.wins || 0}</span>
                </div>
                <div class="score-item">
                    <span style="color: var(--player-o-color);">
                        <span class="player-symbol">O</span>
                        ${player2.name}
                    </span>
                    <span class="score-value stat-win">${player2.wins || 0}</span>
                </div>
                <div class="score-item draw-highlight">
                    <span>
                        <span class="emoji">🤝</span>
                        Draws
                    </span>
                    <span class="score-value stat-draw">${player1.draws || 0}</span>
                </div>
            `;
        }
    }

    /**
     * Generate tournament progress section
     * @returns {string} HTML for tournament progress
     */
    generateTournamentProgress() {
        const tournament = this.drawData.tournament;
        
        return `
            <div class="tournament-progress animate-slide-up animate-delay-800">
                <div class="tournament-info">
                    🏆 Tournament: Round ${tournament.currentRound} of ${tournament.totalRounds}
                </div>
            </div>
        `;
    }

    /**
     * Generate action buttons
     * @returns {string} HTML for action buttons
     */
    generateActionButtons() {
        const isTournament = !!this.drawData.tournament;
        const isComplete = this.drawData.tournament?.isComplete;
        
        if (isTournament && !isComplete) {
            return `
                <button id="next-round-btn" class="btn btn-tournament">
                    <i data-lucide="play"></i>
                    Next Round
                </button>
                <button id="main-menu-btn" class="btn btn-secondary">
                    <i data-lucide="home"></i>
                    Main Menu
                </button>
                <button id="quit-tournament-btn" class="btn btn-danger">
                    <i data-lucide="x-circle"></i>
                    Quit Tournament
                </button>
            `;
        } else {
            return `
                <button id="play-again-btn" class="btn btn-primary">
                    <i data-lucide="refresh-cw"></i>
                    Play Again
                </button>
                <button id="main-menu-btn" class="btn btn-secondary">
                    <i data-lucide="home"></i>
                    Main Menu
                </button>
            `;
        }
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Close popup
        this.addEventListener(
            this.findElement('#close-popup'), 
            'click', 
            () => this.closePopup()
        );

        // Action buttons
        const nextRoundBtn = this.findElement('#next-round-btn');
        const playAgainBtn = this.findElement('#play-again-btn');
        const mainMenuBtn = this.findElement('#main-menu-btn');
        const quitTournamentBtn = this.findElement('#quit-tournament-btn');

        if (nextRoundBtn) {
            this.addEventListener(nextRoundBtn, 'click', () => this.handleNextRound());
        }

        if (playAgainBtn) {
            this.addEventListener(playAgainBtn, 'click', () => this.handlePlayAgain());
        }

        this.addEventListener(mainMenuBtn, 'click', () => this.handleMainMenu());

        if (quitTournamentBtn) {
            this.addEventListener(quitTournamentBtn, 'click', () => this.handleQuitTournament());
        }

        // Close on escape or overlay click
        this.addEventListener(document, 'keydown', (event) => {
            if (event.key === 'Escape' && this.isVisible) {
                this.closePopup();
            }
        });
    }

    /**
     * Create muted celebration for draw
     */
    createMutedCelebration() {
        // Gentle particle effect for draws
        const colors = ['#CBD5E1', '#94A3B8', '#64748B'];
        
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'draw-particle';
                particle.style.cssText = `
                    position: fixed;
                    width: ${Math.random() * 8 + 4}px;
                    height: ${Math.random() * 8 + 4}px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: ${Math.random() * 100}vw;
                    top: -20px;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 10000;
                    animation: gentle-fall ${Math.random() * 2 + 1.5}s ease-out forwards;
                `;
                
                document.body.appendChild(particle);
                
                setTimeout(() => particle.remove(), 3000);
            }, i * 100);
        }
    }

    /**
     * Add draw popup styles
     */
    addDrawPopupStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .draw-popup {
                max-width: 450px;
                text-align: center;
                background: linear-gradient(135deg, var(--bg-card), #F1F5F9);
            }
            
            .draw-header {
                margin-bottom: var(--spacing-xl);
            }
            
            .draw-emoji {
                font-size: 4rem;
                animation: wiggle 2s ease-in-out infinite;
                margin-bottom: var(--spacing-sm);
            }
            
            .draw-title {
                font-size: 2.5rem !important;
                color: var(--stat-draw-color) !important;
                margin-bottom: var(--spacing-xs) !important;
            }
            
            .draw-subtitle {
                font-size: 1.5rem !important;
                color: var(--text-secondary) !important;
                margin-bottom: 0 !important;
            }
            
            .mini-board-section {
                margin-bottom: var(--spacing-lg);
            }
            
            .mini-board {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 2px;
                background: var(--grid-line-color);
                border-radius: var(--radius-sm);
                padding: 6px;
                max-width: 180px;
                margin: 0 auto;
            }
            
            .mini-cell {
                background: var(--bg-card);
                aspect-ratio: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1rem;
                font-weight: 700;
                border-radius: 3px;
                opacity: 0;
                animation: cellFadeIn 0.2s ease-out forwards;
            }
            
            .mini-cell.x { color: var(--player-x-color); }
            .mini-cell.o { color: var(--player-o-color); }
            
            .draw-message {
                margin-bottom: var(--spacing-lg);
            }
            
            .primary-message {
                font-size: 1.3rem;
                color: var(--text-primary);
                font-weight: 600;
                margin-bottom: var(--spacing-xs);
            }
            
            .secondary-message {
                font-size: 1rem;
                color: var(--text-secondary);
                font-style: italic;
            }
            
            .updated-scores {
                margin-bottom: var(--spacing-lg);
            }
            
            .updated-scores h3 {
                color: var(--text-secondary);
                margin-bottom: var(--spacing-md);
            }
            
            .scores-container {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-sm);
            }
            
            .score-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: var(--spacing-sm);
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-sm);
                transition: all var(--transition-fast);
            }
            
            .score-item.draw-highlight {
                background: rgba(107, 114, 128, 0.2);
                border: 1px solid var(--stat-draw-color);
                animation: drawHighlight 0.5s ease-out 1s;
            }
            
            .tournament-progress {
                background: rgba(245, 158, 11, 0.1);
                border: 1px solid var(--celebration-color);
                border-radius: var(--radius-lg);
                padding: var(--spacing-md);
                margin-bottom: var(--spacing-lg);
            }
            
            .tournament-info {
                color: var(--celebration-color);
                font-weight: 600;
                font-size: 1.1rem;
            }
            
            .action-buttons {
                display: flex;
                gap: var(--spacing-sm);
                flex-wrap: wrap;
                justify-content: center;
            }
            
            .action-buttons .btn {
                flex: 1;
                min-width: 120px;
            }
            
            /* Animations */
            @keyframes cellFadeIn {
                0% { opacity: 0; transform: scale(0.8); }
                100% { opacity: 1; transform: scale(1); }
            }
            
            @keyframes drawHighlight {
                0%, 100% { background: rgba(107, 114, 128, 0.2); }
                50% { background: rgba(107, 114, 128, 0.4); transform: scale(1.05); }
            }
            
            @keyframes gentle-fall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
            
            @keyframes wiggle {
                0%, 100% { transform: rotate(0deg); }
                25% { transform: rotate(-10deg); }
                75% { transform: rotate(10deg); }
            }
            
            /* Cell animation delays */
            .mini-cell:nth-child(1) { animation-delay: 0.1s; }
            .mini-cell:nth-child(2) { animation-delay: 0.2s; }
            .mini-cell:nth-child(3) { animation-delay: 0.3s; }
            .mini-cell:nth-child(4) { animation-delay: 0.4s; }
            .mini-cell:nth-child(5) { animation-delay: 0.5s; }
            .mini-cell:nth-child(6) { animation-delay: 0.6s; }
            .mini-cell:nth-child(7) { animation-delay: 0.7s; }
            .mini-cell:nth-child(8) { animation-delay: 0.8s; }
            .mini-cell:nth-child(9) { animation-delay: 0.9s; }
            
            /* Mobile Responsive */
            @media (max-width: 768px) {
                .draw-emoji {
                    font-size: 3rem;
                }
                
                .draw-title {
                    font-size: 2rem !important;
                }
                
                .draw-subtitle {
                    font-size: 1.25rem !important;
                }
                
                .action-buttons {
                    flex-direction: column;
                }
                
                .action-buttons .btn {
                    width: 100%;
                    min-width: auto;
                }
            }
        `;
        
        if (!document.getElementById('draw-popup-styles')) {
            style.id = 'draw-popup-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Handle next round
     */
    handleNextRound() {
        console.log('🤝 DrawPopupView: Next round requested');
        
        eventBus.emit('tournament:next-round', {
            winner: null, // Draw
            gameData: this.drawData.gameState
        });
        
        this.closePopup();
    }

    /**
     * Handle play again
     */
    handlePlayAgain() {
        console.log('🤝 DrawPopupView: Play again requested');
        
        eventBus.emit('game:play-again', {
            mode: this.drawData.gameMode,
            players: this.drawData.players
        });
        
        this.closePopup();
    }

    /**
     * Handle main menu
     */
    handleMainMenu() {
        console.log('🤝 DrawPopupView: Main menu requested');
        
        this.closePopup();
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
    }

    /**
     * Handle quit tournament
     */
    handleQuitTournament() {
        const confirmed = confirm('Are you sure you want to quit the tournament? All progress will be saved.');
        
        if (confirmed) {
            console.log('🤝 DrawPopupView: Tournament quit requested');
            
            eventBus.emit('tournament:quit', {
                reason: 'user_quit',
                currentState: this.drawData.tournament
            });
            
            this.closePopup();
            router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
        }
    }

    /**
     * Close popup
     */
    closePopup() {
        eventBus.emit('popup:close', { type: 'draw' });
    }

    /**
     * Create muted celebration effects
     */
    createMutedCelebration() {
        this.createMutedParticles();
    }

    /**
     * Create muted particle effects
     */
    createMutedParticles() {
        const colors = ['#CBD5E1', '#94A3B8', '#64748B'];
        
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.style.cssText = `
                    position: fixed;
                    width: ${Math.random() * 6 + 4}px;
                    height: ${Math.random() * 6 + 4}px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: ${Math.random() * 100}vw;
                    top: -20px;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 10000;
                    animation: gentle-fall ${Math.random() * 1.5 + 1}s ease-out forwards;
                `;
                
                document.body.appendChild(particle);
                
                setTimeout(() => particle.remove(), 2500);
            }, i * 80);
        }
    }

    /**
     * Show draw popup with data
     * @param {object} drawData - Draw data
     */
    showDraw(drawData) {
        this.drawData = drawData;
        this.render(drawData);
        this.show(drawData);
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            drawData: this.drawData
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DrawPopupView;
} else {
    window.DrawPopupView = DrawPopupView;
}
