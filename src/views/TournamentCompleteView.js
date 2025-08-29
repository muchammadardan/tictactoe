/**
 * TOURNAMENTCOMPLETEVIEW.JS - Tournament Complete Interface
 * Displays championship results and celebration
 */

class TournamentCompleteView extends BaseView {
    constructor() {
        super(GAME_CONSTANTS.POPUPS.TOURNAMENT_COMPLETE);
        this.tournamentData = null;
        
        console.log('🏆 TournamentCompleteView: Created');
    }

    /**
     * Render the tournament complete screen
     * @param {object} data - Tournament completion data
     */
    render(data = {}) {
        this.tournamentData = data;
        const champion = data.champion;
        const isTied = champion?.isTied;

        const content = `
            <div class="popup-container tournament-complete-popup">
                <!-- Close Button -->
                <button class="close-btn" id="close-popup">
                    <i data-lucide="x"></i>
                </button>

                <!-- Championship Header -->
                <div class="championship-header animate-scale-in">
                    <div class="fireworks-emoji">🎆</div>
                    <h1 class="tournament-title">TOURNAMENT COMPLETE!</h1>
                    <div class="champion-announcement">
                        ${isTied ? 
                            `<h2 class="champion-name tied">Perfect Tie! 🤝</h2>` :
                            `<h2 class="champion-name">${champion.player.name} is the Champion! 👑</h2>`
                        }
                    </div>
                </div>

                <!-- Championship Trophy -->
                <div class="trophy-section animate-bounce animate-delay-300">
                    <div class="trophy-container">
                        <div class="trophy">${isTied ? '🤝' : '🏆'}</div>
                        <div class="trophy-glow"></div>
                    </div>
                    ${!isTied ? `
                        <div class="championship-stats">
                            <div class="champion-wins">${champion.wins} Wins</div>
                            ${champion.margin > 0 ? `<div class="win-margin">Won by ${champion.margin} game${champion.margin > 1 ? 's' : ''}</div>` : ''}
                        </div>
                    ` : ''}
                </div>

                <!-- Tournament Results Table -->
                <div class="results-section animate-slide-up animate-delay-500">
                    <h3>📋 Final Results</h3>
                    <div class="results-table">
                        ${this.generateResultsTable()}
                    </div>
                </div>

                <!-- Tournament Statistics -->
                <div class="tournament-stats animate-slide-up animate-delay-700">
                    <h3>📊 Tournament Statistics</h3>
                    <div class="stats-grid">
                        ${this.generateTournamentStats()}
                    </div>
                </div>

                <!-- Performance Summary -->
                <div class="performance-summary animate-fade-in animate-delay-900">
                    <h3>🎯 Performance Summary</h3>
                    <div class="performance-content">
                        ${this.generatePerformanceSummary()}
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="action-buttons animate-slide-up animate-delay-1100">
                    <button id="new-tournament-btn" class="btn btn-tournament">
                        <i data-lucide="trophy"></i>
                        New Tournament
                    </button>
                    <button id="quick-game-btn" class="btn btn-quick">
                        <i data-lucide="zap"></i>
                        Quick Game
                    </button>
                    <button id="main-menu-btn" class="btn btn-secondary">
                        <i data-lucide="home"></i>
                        Main Menu
                    </button>
                </div>
            </div>
        `;

        this.container.innerHTML = content;
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        this.addTournamentCompleteStyles();
        this.createGrandCelebration();
    }

    /**
     * Generate results table
     * @returns {string} HTML for results table
     */
    generateResultsTable() {
        const results = this.tournamentData.results;
        const leaderboard = results.players.sort((a, b) => {
            if (b.wins !== a.wins) return b.wins - a.wins;
            if (a.losses !== b.losses) return a.losses - b.losses;
            return b.draws - a.draws;
        });

        return leaderboard.map((player, index) => {
            const isChampion = index === 0 && !this.tournamentData.champion.isTied;
            return `
                <div class="result-row ${isChampion ? 'champion-row' : ''}" style="animation-delay: ${0.8 + index * 0.1}s">
                    <div class="player-rank">
                        ${index === 0 ? (this.tournamentData.champion.isTied ? '🤝' : '🥇') : 
                          index === 1 ? '🥈' : '🥉'}
                    </div>
                    <div class="player-info">
                        <span class="player-name" style="color: ${player.symbol === 'X' ? 'var(--player-x-color)' : 'var(--player-o-color)'}">
                            ${player.name}
                        </span>
                        <span class="player-symbol">(${player.symbol})</span>
                    </div>
                    <div class="player-record">
                        <span class="wins">${player.wins}W</span>
                        <span class="losses">${player.losses}L</span>
                        <span class="draws">${player.draws}D</span>
                    </div>
                    <div class="win-rate">${player.winRate}%</div>
                </div>
            `;
        }).join('');
    }

    /**
     * Generate tournament statistics
     * @returns {string} HTML for tournament stats
     */
    generateTournamentStats() {
        const stats = this.tournamentData.results.statistics;
        
        return `
            <div class="stat-card">
                <div class="stat-icon">🎮</div>
                <div class="stat-value">${stats.totalRoundsPlayed}</div>
                <div class="stat-label">Rounds Played</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">⏱️</div>
                <div class="stat-value">${this.tournamentData.results.duration}</div>
                <div class="stat-label">Total Time</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📈</div>
                <div class="stat-value">${stats.formattedAverageRoundDuration}</div>
                <div class="stat-label">Avg Round</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🤝</div>
                <div class="stat-value">${stats.draws}</div>
                <div class="stat-label">Total Draws</div>
            </div>
        `;
    }

    /**
     * Generate performance summary
     * @returns {string} HTML for performance summary
     */
    generatePerformanceSummary() {
        const champion = this.tournamentData.champion;
        const results = this.tournamentData.results;
        const stats = results.statistics;
        const performance = this.tournamentData.performance || {};
        
        if (champion.isTied) {
            return `
                <div class="tie-summary">
                    <p>🤝 <strong>Perfect Balance!</strong></p>
                    <p>Both players demonstrated excellent skills with identical performance. 
                    A true display of evenly matched competitors!</p>
                    ${performance.competitiveness ? `
                        <p>📊 <strong>Competitiveness:</strong> ${performance.competitiveness}</p>
                    ` : ''}
                </div>
            `;
        } else {
            const runnerUp = results.players.find(p => p.name !== champion.player.name);
            return `
                <div class="champion-summary">
                    <p>🏆 <strong>${champion.player.name}</strong> dominated with ${champion.wins} victories!</p>
                    <p>🥈 <strong>${runnerUp.name}</strong> put up a great fight with ${runnerUp.wins} wins.</p>
                    ${stats.draws > 0 ? `<p>🤝 ${stats.draws} rounds ended in draws, showing balanced competition!</p>` : ''}
                    
                    ${performance.competitiveness ? `
                        <div class="performance-details">
                            <p>📊 <strong>Competition Level:</strong> ${performance.competitiveness}</p>
                            ${performance.momentum ? `<p>⚡ <strong>Final Momentum:</strong> ${performance.momentum.analysis}</p>` : ''}
                        </div>
                    ` : ''}
                    
                    ${performance.highlights && performance.highlights.length > 0 ? `
                        <div class="tournament-highlights">
                            <h4>🌟 Tournament Highlights</h4>
                            ${performance.highlights.map(highlight => `
                                <div class="highlight-item">
                                    <span class="highlight-icon">${this.getHighlightIcon(highlight.type)}</span>
                                    <span class="highlight-text">${highlight.description}</span>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            `;
        }
    }

    /**
     * Get highlight icon based on type
     * @param {string} type - Highlight type
     * @returns {string} Icon for highlight
     */
    getHighlightIcon(type) {
        const icons = {
            fastest_win: '⚡',
            longest_game: '🕰️',
            win_streak: '🔥',
            comeback: '📈',
            dominant: '💪'
        };
        return icons[type] || '⭐';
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
        this.addEventListener(
            this.findElement('#new-tournament-btn'), 
            'click', 
            () => this.handleNewTournament()
        );

        this.addEventListener(
            this.findElement('#quick-game-btn'), 
            'click', 
            () => this.handleQuickGame()
        );

        this.addEventListener(
            this.findElement('#main-menu-btn'), 
            'click', 
            () => this.handleMainMenu()
        );

        // Close on escape
        this.addEventListener(document, 'keydown', (event) => {
            if (event.key === 'Escape' && this.isVisible) {
                this.closePopup();
            }
        });
    }

    /**
     * Handle new tournament
     */
    handleNewTournament() {
        console.log('🏆 TournamentCompleteView: New tournament requested');
        
        this.closePopup();
        router.navigateTo(GAME_CONSTANTS.SCREENS.PLAYER_SETUP, {
            gameMode: GAME_CONSTANTS.GAME_MODES.TOURNAMENT
        });
    }

    /**
     * Handle quick game
     */
    handleQuickGame() {
        console.log('🏆 TournamentCompleteView: Quick game requested');
        
        this.closePopup();
        router.navigateTo(GAME_CONSTANTS.SCREENS.PLAYER_SETUP, {
            gameMode: GAME_CONSTANTS.GAME_MODES.QUICK
        });
    }

    /**
     * Handle main menu
     */
    handleMainMenu() {
        console.log('🏆 TournamentCompleteView: Main menu requested');
        
        this.closePopup();
        router.navigateTo(GAME_CONSTANTS.SCREENS.MAIN_MENU);
    }

    /**
     * Close popup
     */
    closePopup() {
        eventBus.emit('popup:close', { type: 'tournament-complete' });
    }

    /**
     * Create grand celebration effects
     */
    createGrandCelebration() {
        if (this.tournamentData.champion.isTied) {
            // Muted celebration for tie
            this.createBalancedEffects();
        } else {
            // Full celebration for champion
            this.createChampionEffects();
        }
    }

    /**
     * Create champion celebration effects
     */
    createChampionEffects() {
        // Golden confetti
        this.createConfetti(80, ['#FFE259', '#FFA751', '#F59E0B', '#D97706']);
        
        // Fireworks
        setTimeout(() => this.createFireworks(), 500);
        setTimeout(() => this.createFireworks(), 1500);
        setTimeout(() => this.createFireworks(), 2500);
    }

    /**
     * Create balanced effects for tied tournament
     */
    createBalancedEffects() {
        // Balanced color confetti
        this.createConfetti(40, ['#10B981', '#3B82F6', '#8B5CF6', '#EC4899']);
    }

    /**
     * Add tournament complete styles
     */
    addTournamentCompleteStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .tournament-complete-popup {
                max-width: 600px;
                text-align: center;
                background: linear-gradient(135deg, var(--bg-card), #FEF3C7);
            }
            
            .championship-header {
                margin-bottom: var(--spacing-xl);
            }
            
            .fireworks-emoji {
                font-size: 3rem;
                animation: pulse 2s ease-in-out infinite;
                margin-bottom: var(--spacing-sm);
            }
            
            .tournament-title {
                font-size: 2.5rem !important;
                background: linear-gradient(135deg, #FFE259, #FFA751) !important;
                -webkit-background-clip: text !important;
                -webkit-text-fill-color: transparent !important;
                margin-bottom: var(--spacing-md) !important;
            }
            
            .champion-name {
                font-size: 2rem !important;
                color: var(--celebration-color) !important;
                margin-bottom: 0 !important;
                text-shadow: 0 0 20px rgba(245, 158, 11, 0.5);
            }
            
            .champion-name.tied {
                color: var(--stat-draw-color) !important;
                text-shadow: 0 0 20px rgba(107, 114, 128, 0.5);
            }
            
            .trophy-section {
                margin-bottom: var(--spacing-xl);
            }
            
            .trophy-container {
                position: relative;
                display: inline-block;
                margin-bottom: var(--spacing-md);
            }
            
            .trophy {
                font-size: 6rem;
                animation: float 3s ease-in-out infinite;
                filter: drop-shadow(0 0 20px rgba(245, 158, 11, 0.7));
            }
            
            .trophy-glow {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 150px;
                height: 150px;
                background: radial-gradient(circle, rgba(245, 158, 11, 0.3), transparent);
                border-radius: 50%;
                animation: glow 2s ease-in-out infinite;
            }
            
            .championship-stats {
                margin-top: var(--spacing-md);
            }
            
            .champion-wins {
                font-size: 1.3rem;
                font-weight: 700;
                color: var(--celebration-color);
                margin-bottom: var(--spacing-xs);
            }
            
            .win-margin {
                font-size: 1rem;
                color: var(--text-secondary);
            }
            
            .results-section {
                margin-bottom: var(--spacing-xl);
            }
            
            .results-section h3 {
                color: var(--text-secondary);
                margin-bottom: var(--spacing-md);
            }
            
            .results-table {
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-lg);
                padding: var(--spacing-md);
                margin-bottom: var(--spacing-lg);
            }
            
            .result-row {
                display: grid;
                grid-template-columns: 40px 1fr auto auto;
                gap: var(--spacing-sm);
                align-items: center;
                padding: var(--spacing-sm);
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                opacity: 0;
                animation: slideInLeft 0.3s ease-out forwards;
            }
            
            .result-row:last-child {
                border-bottom: none;
            }
            
            .result-row.champion-row {
                background: rgba(245, 158, 11, 0.2);
                border: 1px solid var(--celebration-color);
                border-radius: var(--radius-sm);
                font-weight: 600;
            }
            
            .player-rank {
                font-size: 1.5rem;
                text-align: center;
            }
            
            .player-info {
                text-align: left;
            }
            
            .player-name {
                font-weight: 600;
                font-size: 1.1rem;
            }
            
            .player-symbol {
                font-size: 0.9rem;
                color: var(--text-muted);
                margin-left: var(--spacing-xs);
            }
            
            .player-record {
                display: flex;
                gap: var(--spacing-xs);
                font-size: 0.9rem;
            }
            
            .wins { color: var(--stat-win-color); font-weight: 600; }
            .losses { color: var(--stat-loss-color); font-weight: 600; }
            .draws { color: var(--stat-draw-color); font-weight: 600; }
            
            .win-rate {
                font-size: 1.1rem;
                font-weight: 700;
                color: var(--text-primary);
            }
            
            .tournament-stats {
                margin-bottom: var(--spacing-lg);
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: var(--spacing-sm);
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
            
            .performance-summary {
                margin-bottom: var(--spacing-lg);
            }
            
            .performance-content {
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-lg);
                padding: var(--spacing-lg);
                line-height: 1.6;
            }
            
            .champion-summary p, .tie-summary p {
                margin-bottom: var(--spacing-sm);
                color: var(--text-secondary);
            }
            
            .champion-summary strong, .tie-summary strong {
                color: var(--text-primary);
            }
            
            .action-buttons {
                display: flex;
                gap: var(--spacing-sm);
                flex-wrap: wrap;
                justify-content: center;
            }
            
            .action-buttons .btn {
                flex: 1;
                min-width: 140px;
            }
            
            /* Animations */
            @keyframes float {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-10px); }
            }
            
            @keyframes glow {
                0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
                50% { opacity: 0.8; transform: translate(-50%, -50%) scale(1.1); }
            }
            
            @keyframes slideInLeft {
                from { opacity: 0; transform: translateX(-20px); }
                to { opacity: 1; transform: translateX(0); }
            }
            
            /* Mobile Responsive */
            @media (max-width: 768px) {
                .tournament-complete-popup {
                    max-width: 90vw;
                }
                
                .fireworks-emoji {
                    font-size: 2.5rem;
                }
                
                .tournament-title {
                    font-size: 2rem !important;
                }
                
                .champion-name {
                    font-size: 1.5rem !important;
                }
                
                .trophy {
                    font-size: 4rem;
                }
                
                .result-row {
                    grid-template-columns: 30px 1fr auto;
                    font-size: 0.9rem;
                }
                
                .player-record {
                    grid-column: span 1;
                }
                
                .win-rate {
                    grid-column: span 1;
                }
                
                .stats-grid {
                    grid-template-columns: repeat(2, 1fr);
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
        
        if (!document.getElementById('tournament-complete-styles')) {
            style.id = 'tournament-complete-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Create confetti and fireworks
     */
    createConfetti(count, colors) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                    position: fixed;
                    width: ${Math.random() * 15 + 10}px;
                    height: ${Math.random() * 15 + 10}px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: ${Math.random() * 100}vw;
                    top: -30px;
                    border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                    pointer-events: none;
                    z-index: 10000;
                    animation: confetti-fall ${Math.random() * 3 + 2}s ease-out forwards;
                `;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => confetti.remove(), 5000);
            }, i * 40);
        }
    }

    /**
     * Create fireworks
     */
    createFireworks() {
        const positions = [
            { left: '20%', top: '30%' },
            { left: '80%', top: '40%' },
            { left: '50%', top: '20%' }
        ];
        
        positions.forEach((pos, index) => {
            setTimeout(() => {
                const firework = document.createElement('div');
                firework.style.cssText = `
                    position: fixed;
                    width: 6px;
                    height: 6px;
                    background: #FFE259;
                    left: ${pos.left};
                    top: ${pos.top};
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 10000;
                    animation: firework-burst 1.2s ease-out forwards;
                `;
                
                document.body.appendChild(firework);
                
                setTimeout(() => firework.remove(), 1200);
            }, index * 200);
        });
    }

    /**
     * Show tournament complete popup
     * @param {object} tournamentData - Tournament completion data
     */
    showTournamentComplete(tournamentData) {
        this.tournamentData = tournamentData;
        this.render(tournamentData);
        this.show(tournamentData);
    }

    /**
     * Get debug information
     */
    getDebugInfo() {
        return {
            ...super.getState(),
            tournamentData: this.tournamentData,
            celebrationLevel: this.tournamentData?.champion?.isTied ? 'muted' : 'grand'
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TournamentCompleteView;
} else {
    window.TournamentCompleteView = TournamentCompleteView;
}
