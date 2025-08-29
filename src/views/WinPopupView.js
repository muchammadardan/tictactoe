/**
 * WINPOPUPVIEW.JS - Win Popup Interface
 * Displays victory celebration and game results
 */

class WinPopupView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.POPUPS.WIN);
        this.winData = null;
        
        console.log('🏆 WinPopupView: Created');
    }

    /**
     * Render the win popup
     * @param {object} data - Win data
     */
    render(data = {}) {
        this.winData = data;
        const winner = data.winner;
        const winnerName = this.getWinnerName(winner);
        const isAIWin = this.isAIVictory(winner);

        const content = `
            <div class="popup-container win-popup">
                <!-- Close Button -->
                <button class="close-btn" id="close-popup">
                    <i data-lucide="x"></i>
                </button>

                <!-- Victory Header -->
                <div class="victory-header">
                    <div class="victory-emoji">${isAIWin ? '🤖' : '🏆'}</div>
                    <h1 class="victory-title">VICTORY!</h1>
                    <h2 class="winner-name">${winnerName} Wins!</h2>
                </div>

                <!-- Mini Board Display -->
                <div class="mini-board-section">
                    <h3>🎯 Winning Board</h3>
                    <div class="mini-board" id="mini-board">
                        ${this.generateMiniBoard()}
                    </div>
                </div>

                <!-- Victory Stats -->
                <div class="victory-stats">
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-icon">⏱️</div>
                            <div class="stat-value">${this.formatGameDuration()}</div>
                            <div class="stat-label">Game Time</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">🎯</div>
                            <div class="stat-value">${data.gameState?.moveCount || 0}</div>
                            <div class="stat-label">Total Moves</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">📈</div>
                            <div class="stat-value">${this.getWinnerMoveCount()}</div>
                            <div class="stat-label">Winner Moves</div>
                        </div>
                    </div>
                </div>

                <!-- Updated Scores -->
                <div class="updated-scores animate-slide-up animate-delay-700">
                    <h3>📊 Updated Scores</h3>
                    <div class="scores-container">
                        ${this.generateUpdatedScores()}
                    </div>
                </div>

                <!-- Tournament Progress (if applicable) -->
                ${this.winData.tournament ? this.generateTournamentProgress() : ''}

                <!-- Action Buttons -->
                <div class="action-buttons animate-slide-up animate-delay-900">
                    ${this.generateActionButtons()}
                </div>

                <!-- Celebration Message -->
                <div class="celebration-message animate-fade-in animate-delay-1100">
                    <p>${this.getCelebrationMessage()}</p>
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.addWinPopupStyles();
        this.createCelebrationEffects();
    }

    /**
     * Generate mini board display
     * @returns {string} HTML for mini board
     */
    generateMiniBoard() {
        const board = this.winData.gameState?.board || Array(9).fill(null);
        
        return board.map((cell, index) => {
            const isWinningCell = this.winData.winningPattern?.includes(index);
            return `
                <div class="mini-cell ${cell ? cell.toLowerCase() : ''} ${isWinningCell ? 'winning' : ''}">
                    ${cell || ''}
                </div>
            `;
        }).join('');
    }

    /**
     * Generate updated scores display
     * @returns {string} HTML for updated scores
     */
    generateUpdatedScores() {
        if (this.winData.isAIGame) {
            const player = this.winData.players[0];
            return `
                <div class="score-item ${this.winData.winner === 'X' ? 'winner' : ''}">
                    <span style="color: var(--player-x-color);">
                        <span class="player-symbol">X</span>
                        ${player.name}
                    </span>
                    <span class="score-value stat-win">${player.wins || 0}</span>
                </div>
                <div class="score-item ${this.winData.winner === 'O' ? 'winner' : ''}">
                    <span style="color: var(--player-o-color);">
                        <span class="player-symbol">O</span>
                        Computer
                    </span>
                    <span class="score-value stat-loss">${player.losses || 0}</span>
                </div>
                <div class="score-item">
                    <span>
                        <span class="emoji">🤝</span>
                        Draws
                    </span>
                    <span class="score-value stat-draw">${player.draws || 0}</span>
                </div>
            `;
        } else {
            const player1 = this.winData.players[0];
            const player2 = this.winData.players[1];
            
            return `
                <div class="score-item ${this.winData.winner === 'X' ? 'winner' : ''}">
                    <span style="color: var(--player-x-color);">
                        <span class="player-symbol">X</span>
                        ${player1.name}
                    </span>
                    <span class="score-value stat-win">${player1.wins || 0}</span>
                </div>
                <div class="score-item ${this.winData.winner === 'O' ? 'winner' : ''}">
                    <span style="color: var(--player-o-color);">
                        <span class="player-symbol">O</span>
                        ${player2.name}
                    </span>
                    <span class="score-value stat-win">${player2.wins || 0}</span>
                </div>
                <div class="score-item">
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
        const tournament = this.winData.tournament;
        const progress = ((tournament.currentRound - 1) / tournament.totalRounds) * 100;
        
        return `
            <div class="tournament-progress animate-slide-up animate-delay-800">
                <h3>🏆 Tournament Progress</h3>
                <div class="progress-info">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="progress-text">
                        Round ${tournament.currentRound - 1} of ${tournament.totalRounds} completed
                    </div>
                    ${tournament.isComplete ? `
                        <div class="tournament-complete">
                            🎉 Tournament Complete! 🎉
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    /**
     * Generate action buttons
     * @returns {string} HTML for action buttons
     */
    generateActionButtons() {
        const isTournament = !!this.winData.tournament;
        const isComplete = this.winData.tournament?.isComplete;
        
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

        this.addEventListener(this.container.parentElement, 'click', (event) => {
            if (event.target === event.currentTarget) {
                this.closePopup();
            }
        });
    }

    /**
     * Get winner name
     * @param {string} winner - Winner symbol
     * @returns {string} Winner name
     */
    getWinnerName(winner) {
        if (this.winData.isAIGame) {
            return winner === 'X' ? this.winData.players[0].name : 'Computer';
        } else {
            const winnerPlayer = this.winData.players.find(p => p.symbol === winner);
            return winnerPlayer ? winnerPlayer.name : `Player ${winner}`;
        }
    }

    /**
     * Check if AI won
     * @param {string} winner - Winner symbol
     * @returns {boolean} True if AI won
     */
    isAIVictory(winner) {
        return this.winData.isAIGame && winner === 'O';
    }

    /**
     * Format game duration
     * @returns {string} Formatted duration
     */
    formatGameDuration() {
        const duration = this.winData.gameState?.gameDuration || 0;
        const minutes = Math.floor(duration / 60000);
        const seconds = Math.floor((duration % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Get winner move count
     * @returns {number} Number of moves by winner
     */
    getWinnerMoveCount() {
        const moveHistory = this.winData.gameState?.moveHistory || [];
        return moveHistory.filter(move => move.player === this.winData.winner).length;
    }

    /**
     * Get celebration message
     * @returns {string} Celebration message
     */
    getCelebrationMessage() {
        const isAI = this.isAIVictory(this.winData.winner);
        const winnerName = this.getWinnerName(this.winData.winner);
        
        if (isAI) {
            return "The AI has claimed victory! Better luck next time! 🤖";
        } else if (this.winData.tournament) {
            return `${winnerName} takes this round! Who will be the ultimate champion? 🏆`;
        } else {
            return `Congratulations ${winnerName}! Excellent strategy and execution! 🎉`;
        }
    }

    /**
     * Handle next round (tournament)
     */
    handleNextRound() {
        console.log('🏆 WinPopupView: Next round requested');
        
        eventBus.emit('tournament:next-round', {
            winner: this.winData.winner,
            gameData: this.winData.gameState
        });
        
        this.closePopup();
    }

    /**
     * Handle play again
     */
    handlePlayAgain() {
        console.log('🏆 WinPopupView: Play again requested');
        
        eventBus.emit('game:play-again', {
            mode: this.winData.gameMode,
            players: this.winData.players
        });
        
        this.closePopup();
    }

    /**
     * Handle main menu navigation
     */
    handleMainMenu() {
        console.log('🏆 WinPopupView: Main menu requested');
        
        // Save current progress
        if (this.winData.tournament) {
            storageModel.saveTournamentState(this.winData.tournament);
        }
        
        this.closePopup();
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
    }

    /**
     * Handle quit tournament
     */
    handleQuitTournament() {
        const confirmed = confirm('Are you sure you want to quit the tournament? All progress will be saved.');
        
        if (confirmed) {
            console.log('🏆 WinPopupView: Tournament quit requested');
            
            eventBus.emit('tournament:quit', {
                reason: 'user_quit',
                currentState: this.winData.tournament
            });
            
            this.closePopup();
            router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
        }
    }

    /**
     * Close popup
     */
    closePopup() {
        eventBus.emit('popup:close', { type: 'win' });
    }

    /**
     * Create celebration effects
     */
    createCelebrationEffects() {
        // Check if animations are enabled
        const settings = storageModel.loadSettings();
        if (!settings.animationsEnabled) {
            console.log('🎉 WinPopupView: Animations disabled - no effects');
            return;
        }
        
        console.log('🎉 WinPopupView: Simple celebration - no animations');
    }

    /**
     * Cleanup all animations and particles
     */
    cleanupAnimations() {
        // Remove all confetti and particles
        const particles = document.querySelectorAll('.confetti-piece, .spark, .firework');
        particles.forEach(particle => particle.remove());
        
        // Stop infinite animations by removing animated elements
        const animatedElements = this.container.querySelectorAll('[style*="animation"]');
        animatedElements.forEach(element => {
            element.style.animation = 'none';
        });
    }

    /**
     * Override hide method to cleanup animations
     */
    async hide() {
        this.cleanupAnimations();
        await super.hide();
    }

    /**
     * Create confetti animation
     * @param {number} count - Number of confetti pieces
     * @param {Array} colors - Confetti colors
     */
    createConfetti(count, colors) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti-piece';
                confetti.style.cssText = `
                    position: fixed;
                    width: ${Math.random() * 12 + 8}px;
                    height: ${Math.random() * 12 + 8}px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: ${Math.random() * 100}vw;
                    top: -20px;
                    border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
                    pointer-events: none;
                    z-index: 10000;
                    animation: confetti-fall ${Math.random() * 2 + 2}s ease-out forwards;
                `;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => confetti.remove(), 4000);
            }, i * 50);
        }
    }

    /**
     * Create sparks for AI win
     * @param {number} count - Number of sparks
     * @param {Array} colors - Spark colors
     */
    createSparks(count, colors) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const spark = document.createElement('div');
                spark.className = 'spark';
                spark.style.cssText = `
                    position: fixed;
                    width: 4px;
                    height: 4px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: 50%;
                    top: 50%;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 10000;
                    animation: spark-burst ${Math.random() * 1 + 1}s ease-out forwards;
                `;
                
                document.body.appendChild(spark);
                
                setTimeout(() => spark.remove(), 2000);
            }, i * 30);
        }
    }

    /**
     * Create fireworks effect
     */
    createFireworks() {
        const fireworkCount = 3;
        
        for (let i = 0; i < fireworkCount; i++) {
            setTimeout(() => {
                const firework = document.createElement('div');
                firework.className = 'firework';
                firework.style.cssText = `
                    position: fixed;
                    width: 4px;
                    height: 4px;
                    background: #FFE259;
                    left: ${Math.random() * 80 + 10}%;
                    top: ${Math.random() * 60 + 20}%;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 10000;
                    animation: firework-burst 1s ease-out forwards;
                `;
                
                document.body.appendChild(firework);
                
                setTimeout(() => firework.remove(), 1000);
            }, i * 500);
        }
    }

    /**
     * Add win popup styles
     */
    addWinPopupStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .win-popup {
                max-width: 500px;
                text-align: center;
                background: linear-gradient(135deg, var(--bg-card), #F8FAFC);
                position: relative;
                overflow: visible;
            }
            
            .victory-header {
                margin-bottom: var(--spacing-xl);
            }
            
            .victory-emoji {
                font-size: 5rem;
                margin-bottom: var(--spacing-sm);
            }
            
            .victory-title {
                font-size: 2.5rem !important;
                color: var(--celebration-color) !important;
                text-shadow: 0 0 20px rgba(245, 158, 11, 0.5);
                margin-bottom: var(--spacing-xs) !important;
            }
            
            .winner-name {
                font-size: 1.8rem !important;
                color: var(--accent-color) !important;
                margin-bottom: 0 !important;
            }
            
            .mini-board-section {
                margin-bottom: var(--spacing-xl);
            }
            
            .mini-board-section h3 {
                color: var(--text-secondary);
                margin-bottom: var(--spacing-md);
            }
            
            .mini-board {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 3px;
                background: var(--grid-line-color);
                border-radius: var(--radius-sm);
                padding: 8px;
                max-width: 200px;
                margin: 0 auto;
            }
            
            .mini-cell {
                background: var(--bg-card);
                aspect-ratio: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.2rem;
                font-weight: 700;
                border-radius: 4px;
                opacity: 0;
                animation: cellFadeIn 0.2s ease-out forwards;
            }
            
            .mini-cell.x { color: var(--player-x-color); }
            .mini-cell.o { color: var(--player-o-color); }
            .mini-cell.winning {
                background: var(--winning-line-color) !important;
                color: var(--text-white) !important;
            }
            
            .victory-stats {
                margin-bottom: var(--spacing-xl);
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: var(--spacing-sm);
                margin-top: var(--spacing-md);
            }
            
            .stat-card {
                background: rgba(102, 126, 234, 0.1);
                border-radius: var(--radius-md);
                padding: var(--spacing-md);
                transition: all var(--transition-normal);
            }
            
            .stat-card:hover {
                background: rgba(102, 126, 234, 0.15);
                transform: scale(1.05);
            }
            
            .stat-icon {
                font-size: 1.5rem;
                margin-bottom: var(--spacing-xs);
            }
            
            .stat-value {
                font-size: 1.5rem;
                font-weight: 700;
                color: var(--text-primary);
                margin-bottom: 4px;
            }
            
            .stat-label {
                font-size: 0.8rem;
                color: var(--text-secondary);
                text-transform: uppercase;
                letter-spacing: 0.5px;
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
            
            .score-item.winner {
                background: rgba(16, 185, 129, 0.2);
                border: 1px solid var(--accent-color);
                animation: scoreHighlight 0.5s ease-out 0.5s;
            }
            
            .score-item:hover {
                background: rgba(255, 255, 255, 0.1);
            }
            
            .tournament-progress {
                margin-bottom: var(--spacing-lg);
                padding: var(--spacing-lg);
                background: rgba(245, 158, 11, 0.1);
                border-radius: var(--radius-lg);
                border: 1px solid var(--celebration-color);
            }
            
            .tournament-complete {
                color: var(--celebration-color);
                font-weight: 600;
                font-size: 1.1rem;
                margin-top: var(--spacing-sm);
            }
            
            .action-buttons {
                display: flex;
                gap: var(--spacing-sm);
                flex-wrap: wrap;
                justify-content: center;
                margin-bottom: var(--spacing-lg);
            }
            
            .action-buttons .btn {
                flex: 1;
                min-width: 120px;
            }
            
            .celebration-message {
                color: var(--text-secondary);
                font-style: italic;
                font-size: 1.1rem;
                line-height: 1.6;
            }
            
            /* Animations */
            @keyframes cellFadeIn {
                0% { opacity: 0; transform: scale(0.8); }
                100% { opacity: 1; transform: scale(1); }
            }
            
            @keyframes scoreHighlight {
                0%, 100% { background: rgba(16, 185, 129, 0.2); }
                50% { background: rgba(16, 185, 129, 0.4); transform: scale(1.05); }
            }
            
            @keyframes confetti-fall {
                to {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
            
            @keyframes spark-burst {
                0% {
                    transform: translate(0, 0) scale(1);
                    opacity: 1;
                }
                100% {
                    transform: translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px) scale(0);
                    opacity: 0;
                }
            }
            
            @keyframes firework-burst {
                0% {
                    transform: scale(0);
                    opacity: 1;
                }
                50% {
                    transform: scale(20);
                    opacity: 0.8;
                }
                100% {
                    transform: scale(40);
                    opacity: 0;
                }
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
                .victory-emoji {
                    font-size: 4rem;
                }
                
                .victory-title {
                    font-size: 2rem !important;
                }
                
                .winner-name {
                    font-size: 1.5rem !important;
                }
                
                .stats-grid {
                    grid-template-columns: 1fr;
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
        
        if (!document.getElementById('win-popup-styles')) {
            style.id = 'win-popup-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Show win popup with data
     * @param {object} winData - Win data
     */
    showWin(winData) {
        this.winData = winData;
        this.render(winData);
        this.show(winData);
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            winData: this.winData,
            celebrationEffects: {
                isAIWin: this.isAIVictory(this.winData?.winner),
                winnerName: this.getWinnerName(this.winData?.winner),
                celebrationMessage: this.getCelebrationMessage()
            }
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WinPopupView;
} else {
    window.WinPopupView = WinPopupView;
}
