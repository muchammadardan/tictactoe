/**
 * POPUPCONTROLLER.JS - Modal Management
 * Controls all popup windows and modal interactions
 */

class PopupController {
    constructor(winPopupView, drawPopupView, tournamentCompleteView, appController) {
        this.winPopupView = winPopupView;
        this.drawPopupView = drawPopupView;
        this.tournamentCompleteView = tournamentCompleteView;
        this.appController = appController;
        
        this.activePopup = null;
        this.popupQueue = [];
        this.isShowingPopup = false;
        this.lastPopupTime = 0;
        this.popupDebounceTime = 1000;
        
        this.setupEventHandlers();
        console.log('🎭 PopupController: Created');
    }

    /**
     * Setup event handlers
     */
    setupEventHandlers() {
        // Popup show events
        eventBus.on('popup:show-win', (data) => {
            this.showWinPopup(data);
        });

        eventBus.on('popup:show-draw', (data) => {
            this.showDrawPopup(data);
        });

        eventBus.on('popup:show-tournament-complete', (data) => {
            this.showTournamentCompletePopup(data);
        });

        // Custom popup events
        eventBus.on('popup:show-detailed-stats', (data) => {
            this.showDetailedStatsPopup(data);
        });

        eventBus.on('popup:show-app-settings', (data) => {
            this.showAppSettingsPopup(data);
        });

        eventBus.on('popup:show-help', (data) => {
            this.showHelpPopup(data);
        });

        // Popup close events
        eventBus.on('popup:close', (data) => {
            this.handlePopupClose(data);
        });

        // Global close handlers
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.activePopup) {
                this.closeCurrentPopup();
            }
        });
    }

    /**
     * Show win popup
     * @param {object} data - Win data
     */
    async showWinPopup(data) {
        console.log('🎭 PopupController: Showing win popup', data);
        
        await this.queuePopup('win', data, async () => {
            await this.showPopupOverlay();
            await this.winPopupView.show(data);
            this.activePopup = 'win';
        });
    }

    /**
     * Show draw popup
     * @param {object} data - Draw data
     */
    async showDrawPopup(data) {
        console.log('🎭 PopupController: Showing draw popup', data);
        
        await this.queuePopup('draw', data, async () => {
            await this.showPopupOverlay();
            await this.drawPopupView.show(data);
            this.activePopup = 'draw';
        });
    }

    /**
     * Show tournament complete popup
     * @param {object} data - Tournament data
     */
    async showTournamentCompletePopup(data) {
        console.log('🎭 PopupController: Showing tournament complete popup', data);
        
        await this.queuePopup('tournament-complete', data, async () => {
            await this.showPopupOverlay();
            await this.tournamentCompleteView.show(data);
            this.activePopup = 'tournament-complete';
        });
    }

    /**
     * Show detailed statistics popup
     * @param {object} data - Statistics data
     */
    async showDetailedStatsPopup(data) {
        console.log('🎭 PopupController: Showing detailed stats popup');
        
        const statsContent = this.generateStatsPopupContent(data);
        await this.showCustomPopup('detailed-stats', 'Detailed Statistics', statsContent);
    }

    /**
     * Show app settings popup
     * @param {object} data - Settings data
     */
    async showAppSettingsPopup(data) {
        console.log('🎭 PopupController: Showing app settings popup');
        
        const settingsContent = this.generateSettingsPopupContent(data);
        await this.showCustomPopup('app-settings', 'Game Settings', settingsContent);
        
        // Setup event handlers after popup is shown
        setTimeout(() => {
            this.setupSettingsEventHandlers();
        }, 100);
    }

    /**
     * Show help popup
     * @param {object} data - Help data
     */
    async showHelpPopup(data) {
        console.log('🎭 PopupController: Showing help popup');
        
        const helpContent = this.generateHelpPopupContent(data);
        await this.showCustomPopup('help', data.title, helpContent);
    }

    /**
     * Show custom popup
     * @param {string} id - Popup ID
     * @param {string} title - Popup title
     * @param {string} content - Popup content HTML
     */
    async showCustomPopup(id, title, content) {
        await this.queuePopup(id, { title, content }, async () => {
            await this.showPopupOverlay();
            
            // Create custom popup
            const customPopup = document.createElement('div');
            customPopup.id = `${id}-popup`;
            customPopup.className = 'popup custom-popup';
            customPopup.innerHTML = `
                <button class="close-btn" onclick="eventBus.emit('popup:close', {type: '${id}'})">
                    <i data-lucide="x"></i>
                </button>
                <h2 style="margin-bottom: var(--spacing-lg); text-align: center;">${title}</h2>
                ${content}
            `;
            
            const overlay = document.getElementById('popup-overlay');
            overlay.appendChild(customPopup);
            
            // Initialize icons
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
            
            // Animate in
            customPopup.style.opacity = '0';
            customPopup.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                customPopup.style.transition = 'all 0.3s ease-out';
                customPopup.style.opacity = '1';
                customPopup.style.transform = 'scale(1)';
            }, 50);
            
            this.activePopup = id;
        });
    }

    /**
     * Queue popup for display
     * @param {string} type - Popup type
     * @param {object} data - Popup data
     * @param {function} showFunction - Function to show popup
     */
    async queuePopup(type, data, showFunction) {
        // Debounce to prevent multiple rapid popup calls
        const now = Date.now();
        if (now - this.lastPopupTime < this.popupDebounceTime) {
            console.log(`🎭 PopupController: Popup debounced - ${type}`);
            return;
        }
        this.lastPopupTime = now;

        if (this.isShowingPopup) {
            // Add to queue
            this.popupQueue.push({ type, data, showFunction });
            console.log(`🎭 PopupController: Popup queued - ${type}`);
            return;
        }

        this.isShowingPopup = true;
        
        try {
            await showFunction();
            console.log(`🎭 PopupController: Popup shown - ${type}`);
        } catch (error) {
            console.error(`❌ PopupController: Show popup failed - ${type}:`, error);
            this.isShowingPopup = false;
        }
    }

    /**
     * Show popup overlay
     */
    async showPopupOverlay() {
        const overlay = document.getElementById('popup-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
            await this.delay(50);
            overlay.classList.add('active');
        }
    }

    /**
     * Hide popup overlay
     */
    async hidePopupOverlay() {
        const overlay = document.getElementById('popup-overlay');
        if (overlay) {
            overlay.classList.remove('active');
            await this.delay(300);
            overlay.classList.add('hidden');
            
            // Clear overlay content
            const customPopups = overlay.querySelectorAll('.custom-popup');
            customPopups.forEach(popup => popup.remove());
        }
    }

    /**
     * Handle popup close
     * @param {object} data - Close data
     */
    async handlePopupClose(data) {
        console.log('🎭 PopupController: Closing popup', data);
        
        await this.closeCurrentPopup();
        
        // Process next popup in queue
        if (this.popupQueue.length > 0) {
            const nextPopup = this.popupQueue.shift();
            setTimeout(async () => {
                await this.queuePopup(nextPopup.type, nextPopup.data, nextPopup.showFunction);
            }, 300);
        }
    }

    /**
     * Close current popup
     */
    async closeCurrentPopup() {
        if (!this.activePopup) return;
        
        console.log(`🎭 PopupController: Closing active popup - ${this.activePopup}`);
        
        // Hide specific popup view
        switch (this.activePopup) {
            case 'win':
                await this.winPopupView.hide();
                break;
            case 'draw':
                await this.drawPopupView.hide();
                break;
            case 'tournament-complete':
                await this.tournamentCompleteView.hide();
                break;
        }
        
        // Hide overlay
        await this.hidePopupOverlay();
        
        this.activePopup = null;
        this.isShowingPopup = false;
    }

    /**
     * Show game result popup (win or draw)
     * @param {object} data - Game result data
     */
    showGameResult(data) {
        if (data.gameType === 'win') {
            this.showWinPopup(data);
        } else if (data.gameType === 'draw') {
            this.showDrawPopup(data);
        }
    }

    /**
     * Show tournament complete
     * @param {object} data - Tournament data
     */
    showTournamentComplete(data) {
        this.showTournamentCompletePopup(data);
    }

    /**
     * Generate stats popup content
     * @param {object} data - Stats data
     * @returns {string} HTML content
     */
    generateStatsPopupContent(data) {
        const { players, overall, achievements = [], analytics = {} } = data;
        
        return `
            <div class="stats-content">
                <!-- Overall Statistics -->
                <div class="stats-section">
                    <h3>📊 Overall Statistics</h3>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <div class="stat-value">${overall.totalGames}</div>
                            <div class="stat-label">Games Played</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${overall.totalWins}</div>
                            <div class="stat-label">Total Wins</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${overall.winRate}%</div>
                            <div class="stat-label">Win Rate</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${overall.bestStreak}</div>
                            <div class="stat-label">Best Streak</div>
                        </div>
                    </div>
                </div>

                <!-- Top Players -->
                ${players.length > 0 ? `
                    <div class="stats-section">
                        <h3>👥 Player Leaderboard</h3>
                        <div class="players-list">
                            ${players.slice(0, 5).map((player, index) => `
                                <div class="player-item">
                                    <div class="player-rank">${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}</div>
                                    <div class="player-info">
                                        <div class="player-name">${player.name}</div>
                                        <div class="player-record">${player.wins}W-${player.losses || 0}L-${player.draws || 0}D</div>
                                    </div>
                                    <div class="player-winrate">${player.winRate}%</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Recent Achievements -->
                ${achievements.length > 0 ? `
                    <div class="stats-section">
                        <h3>🏆 Recent Achievements</h3>
                        <div class="achievements-list">
                            ${achievements.slice(0, 3).map(achievement => `
                                <div class="achievement-item">
                                    <div class="achievement-icon">${achievement.icon}</div>
                                    <div class="achievement-info">
                                        <div class="achievement-title">${achievement.title}</div>
                                        <div class="achievement-desc">${achievement.description}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Actions -->
                <div class="stats-actions">
                    <button onclick="storageModel.downloadBackup()" class="btn btn-secondary">
                        <i data-lucide="download"></i>
                        Export Data
                    </button>
                    <button onclick="eventBus.emit('popup:close', {type: 'detailed-stats'})" class="btn btn-primary">
                        <i data-lucide="check"></i>
                        Close
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Generate settings popup content
     * @param {object} data - Settings data
     * @returns {string} HTML content
     */
    generateSettingsPopupContent(data) {
        const { settings, storageInfo } = data;
        
        return `
            <div class="settings-content">
                <!-- Game Settings -->
                <div class="settings-section">
                    <h3>🎮 Game Settings</h3>
                    <div class="settings-grid">
                        <div class="setting-item">
                            <label for="sound-enabled" class="setting-label">
                                <input type="checkbox" id="sound-enabled" ${settings.soundEnabled ? 'checked' : ''}>
                                🔊 Sound Effects
                            </label>
                        </div>
                        <div class="setting-item">
                            <label for="animations-enabled" class="setting-label">
                                <input type="checkbox" id="animations-enabled" ${settings.animationsEnabled ? 'checked' : ''}>
                                ✨ Animations
                            </label>
                        </div>
                        <div class="setting-item">
                            <label for="auto-save" class="setting-label">
                                <input type="checkbox" id="auto-save" ${settings.autoSave ? 'checked' : ''}>
                                💾 Auto-save Progress
                            </label>
                        </div>
                        <div class="setting-item">
                            <label for="show-hints" class="setting-label">
                                <input type="checkbox" id="show-hints" ${settings.showHints ? 'checked' : ''}>
                                💡 Show Hints
                            </label>
                        </div>
                    </div>
                </div>



                <!-- Storage Info -->
                <div class="settings-section">
                    <h3>💾 Storage Information</h3>
                    <div class="storage-info">
                        <div class="storage-item">
                            <span>Total Usage:</span>
                            <span>${storageInfo.totalSizeKB || 0} KB</span>
                        </div>
                        <div class="storage-item">
                            <span>Player Data:</span>
                            <span>${storageInfo.breakdown?.playerData?.sizeKB || 0} KB</span>
                        </div>
                        <div class="storage-item">
                            <span>Players Count:</span>
                            <span>${storageInfo.playerCount || 0}</span>
                        </div>
                    </div>
                </div>

                <!-- Data Management -->
                <div class="settings-section">
                    <h3>🗂️ Data Management</h3>
                    <div class="data-actions">
                        <button id="export-backup-btn" class="btn btn-secondary">
                            <i data-lucide="download"></i>
                            Export Backup
                        </button>
                        <button id="reset-data-btn" class="btn btn-danger">
                            <i data-lucide="trash-2"></i>
                            Reset All Data
                        </button>
                    </div>
                </div>

                <!-- Actions -->
                <div class="settings-actions">
                    <button id="save-settings-btn" class="btn btn-primary">
                        <i data-lucide="save"></i>
                        Save Settings
                    </button>
                    <button id="cancel-settings-btn" class="btn btn-secondary">
                        <i data-lucide="x"></i>
                        Cancel
                    </button>
                </div>
            </div>


        `;
    }

    /**
     * Setup event handlers for settings popup
     */
    setupSettingsEventHandlers() {
        // Save settings button
        const saveBtn = document.getElementById('save-settings-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.handleSaveSettings();
            });
        }

        // Cancel button
        const cancelBtn = document.getElementById('cancel-settings-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                eventBus.emit('popup:close', {type: 'app-settings'});
            });
        }

        // Export backup button
        const exportBtn = document.getElementById('export-backup-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.handleExportBackup();
            });
        }

        // Reset data button
        const resetBtn = document.getElementById('reset-data-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.handleResetData();
            });
        }
    }

    /**
     * Handle save settings
     */
    handleSaveSettings() {
        try {
            const newSettings = {
                soundEnabled: document.getElementById('sound-enabled')?.checked || false,
                animationsEnabled: document.getElementById('animations-enabled')?.checked || false,
                autoSave: document.getElementById('auto-save')?.checked || false,
                showHints: document.getElementById('show-hints')?.checked || false,
                theme: 'vintage'
            };
            
            storageModel.saveSettings(newSettings);
            eventBus.emit('settings:changed', newSettings);
            eventBus.emit('popup:close', {type: 'app-settings'});
            
            console.log('💾 PopupController: Settings saved successfully');
            
        } catch (error) {
            console.error('❌ PopupController: Save settings failed:', error);
        }
    }

    /**
     * Handle export backup
     */
    handleExportBackup() {
        try {
            storageModel.downloadBackup();
            console.log('📦 PopupController: Backup exported');
        } catch (error) {
            console.error('❌ PopupController: Export backup failed:', error);
        }
    }

    /**
     * Handle reset all data
     */
    handleResetData() {
        const confirmFirst = confirm('Are you sure you want to reset ALL game data? This cannot be undone.');
        if (!confirmFirst) return;
        
        const confirmSecond = confirm('This will permanently delete all statistics and achievements. Continue?');
        if (!confirmSecond) return;
        
        try {
            storageModel.clearAllData(true);
            eventBus.emit('popup:close', {type: 'app-settings'});
            
            setTimeout(() => {
                location.reload();
            }, 500);
            
            console.log('🗑️ PopupController: All data reset');
            
        } catch (error) {
            console.error('❌ PopupController: Reset data failed:', error);
        }
    }

    /**
     * Generate help popup content
     * @param {object} data - Help data
     * @returns {string} HTML content
     */
    generateHelpPopupContent(data) {
        return `
            <div class="help-content">
                ${data.sections.map(section => `
                    <div class="help-section">
                        <h4>${section.title}</h4>
                        <ul class="help-list">
                            ${section.content.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>
                `).join('')}
                
                <div class="help-actions">
                    <button onclick="eventBus.emit('popup:close', {type: 'help'})" class="btn btn-primary">
                        <i data-lucide="check"></i>
                        Got it!
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Show popup overlay
     */
    async showPopupOverlay() {
        const overlay = document.getElementById('popup-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
            await this.delay(50);
            overlay.classList.add('active');
        }
    }

    /**
     * Close all popups
     */
    async closeAllPopups() {
        console.log('🎭 PopupController: Closing all popups');
        
        await this.winPopupView.hide();
        await this.drawPopupView.hide();
        await this.tournamentCompleteView.hide();
        await this.hidePopupOverlay();
        
        this.activePopup = null;
        this.isShowingPopup = false;
        this.popupQueue = [];
    }

    /**
     * Show notification popup
     * @param {object} notification - Notification data
     */
    showNotification(notification) {
        const { title, message, type = 'info', duration = 3000 } = notification;
        
        const notificationDiv = document.createElement('div');
        notificationDiv.className = `notification notification-${type}`;
        notificationDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'error' ? 'var(--danger-color)' : 
                           type === 'success' ? 'var(--accent-color)' : 
                           type === 'warning' ? 'var(--warning-color)' :
                           'var(--text-primary)'};
                color: white;
                padding: 15px 20px;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                z-index: 10000;
                animation: slideInRight 0.3s ease-out;
                max-width: 350px;
            ">
                <div style="font-weight: 600; margin-bottom: 5px;">${title}</div>
                <div style="font-size: 0.9rem; opacity: 0.9;">${message}</div>
            </div>
        `;

        document.body.appendChild(notificationDiv);

        // Auto-remove
        setTimeout(() => {
            notificationDiv.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => notificationDiv.remove(), 300);
        }, duration);
    }

    /**
     * Show confirmation dialog
     * @param {object} options - Confirmation options
     * @returns {Promise<boolean>} User's choice
     */
    async showConfirmation(options) {
        const { title, message, confirmText = 'Confirm', cancelText = 'Cancel' } = options;
        
        return new Promise((resolve) => {
            const confirmationDiv = document.createElement('div');
            confirmationDiv.className = 'confirmation-overlay';
            confirmationDiv.innerHTML = `
                <div style="
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.7);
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
                        max-width: 400px;
                        width: 90%;
                        text-align: center;
                        animation: scaleIn 0.3s ease-out;
                    ">
                        <h3 style="margin-bottom: var(--spacing-md);">${title}</h3>
                        <p style="margin-bottom: var(--spacing-lg); color: var(--text-secondary);">${message}</p>
                        <div style="display: flex; gap: var(--spacing-sm); justify-content: center;">
                            <button id="cancel-btn" class="btn btn-secondary">${cancelText}</button>
                            <button id="confirm-btn" class="btn btn-danger">${confirmText}</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(confirmationDiv);

            // Handle button clicks
            confirmationDiv.querySelector('#confirm-btn').onclick = () => {
                confirmationDiv.remove();
                resolve(true);
            };

            confirmationDiv.querySelector('#cancel-btn').onclick = () => {
                confirmationDiv.remove();
                resolve(false);
            };

            // Handle overlay click
            confirmationDiv.onclick = (event) => {
                if (event.target === confirmationDiv) {
                    confirmationDiv.remove();
                    resolve(false);
                }
            };
        });
    }

    /**
     * Show loading popup
     * @param {string} message - Loading message
     * @returns {object} Loading control object
     */
    showLoading(message = 'Loading...') {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'loading-overlay';
        loadingDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.3s ease-out;
            ">
                <div style="
                    background: var(--bg-card);
                    border-radius: var(--radius-lg);
                    padding: var(--spacing-xl);
                    text-align: center;
                    min-width: 200px;
                ">
                    <div class="loading-spinner" style="
                        width: 40px;
                        height: 40px;
                        border: 4px solid var(--text-muted);
                        border-top: 4px solid var(--accent-color);
                        border-radius: 50%;
                        margin: 0 auto var(--spacing-md);
                        animation: spin 1s linear infinite;
                    "></div>
                    <div style="color: var(--text-primary); font-weight: 500;">${message}</div>
                </div>
            </div>
        `;

        document.body.appendChild(loadingDiv);

        // Return control object
        return {
            hide: () => {
                loadingDiv.style.animation = 'fadeOut 0.3s ease-out forwards';
                setTimeout(() => loadingDiv.remove(), 300);
            },
            updateMessage: (newMessage) => {
                const messageEl = loadingDiv.querySelector('div:last-child');
                if (messageEl) {
                    messageEl.textContent = newMessage;
                }
            }
        };
    }

    /**
     * Check if any popup is currently active
     * @returns {boolean} True if popup is active
     */
    isPopupActive() {
        return this.isShowingPopup || this.activePopup !== null;
    }

    /**
     * Get popup queue status
     * @returns {object} Queue status
     */
    getQueueStatus() {
        return {
            queueLength: this.popupQueue.length,
            isShowingPopup: this.isShowingPopup,
            activePopup: this.activePopup,
            nextInQueue: this.popupQueue.length > 0 ? this.popupQueue[0].type : null
        };
    }

    /**
     * Clear popup queue
     */
    clearQueue() {
        console.log('🎭 PopupController: Clearing popup queue');
        this.popupQueue = [];
    }

    /**
     * Add popup styles
     */
    addPopupStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .custom-popup {
                max-width: 600px;
                max-height: 80vh;
                overflow-y: auto;
            }
            
            .stats-content, .settings-content, .help-content {
                text-align: left;
            }
            
            .stats-section, .settings-section, .help-section {
                margin-bottom: var(--spacing-lg);
                padding-bottom: var(--spacing-md);
                border-bottom: 1px solid rgba(0, 0, 0, 0.1);
            }
            
            .stats-section:last-child, .settings-section:last-child, .help-section:last-child {
                border-bottom: none;
                margin-bottom: 0;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
                gap: var(--spacing-sm);
            }
            
            .stat-item {
                text-align: center;
                padding: var(--spacing-sm);
                background: rgba(102, 126, 234, 0.1);
                border-radius: var(--radius-sm);
            }
            
            .stat-value {
                font-size: 1.5rem;
                font-weight: 700;
                color: var(--text-primary);
            }
            
            .stat-label {
                font-size: 0.8rem;
                color: var(--text-secondary);
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .players-list {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-xs);
            }
            
            .player-item {
                display: flex;
                align-items: center;
                gap: var(--spacing-sm);
                padding: var(--spacing-sm);
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-sm);
            }
            
            .player-rank {
                font-size: 1.2rem;
                min-width: 30px;
                text-align: center;
            }
            
            .player-info {
                flex: 1;
            }
            
            .player-name {
                font-weight: 600;
                color: var(--text-primary);
            }
            
            .player-record {
                font-size: 0.8rem;
                color: var(--text-secondary);
            }
            
            .player-winrate {
                font-weight: 600;
                color: var(--accent-color);
            }
            
            .achievements-list {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-sm);
            }
            
            .achievement-item {
                display: flex;
                align-items: center;
                gap: var(--spacing-sm);
                padding: var(--spacing-sm);
                background: rgba(245, 158, 11, 0.1);
                border-radius: var(--radius-sm);
            }
            
            .achievement-icon {
                font-size: 1.5rem;
                min-width: 30px;
                text-align: center;
            }
            
            .achievement-title {
                font-weight: 600;
                color: var(--celebration-color);
            }
            
            .achievement-desc {
                font-size: 0.9rem;
                color: var(--text-secondary);
            }
            
            .settings-grid {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-sm);
            }
            
            .setting-item {
                display: flex;
                align-items: center;
                padding: var(--spacing-sm);
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-sm);
            }
            
            .setting-label {
                display: flex;
                align-items: center;
                gap: var(--spacing-sm);
                cursor: pointer;
                font-weight: 500;
                width: 100%;
            }
            
            .storage-info, .data-actions, .stats-actions, .settings-actions, .help-actions {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-sm);
            }
            
            .storage-item {
                display: flex;
                justify-content: space-between;
                padding: var(--spacing-xs);
                background: rgba(255, 255, 255, 0.05);
                border-radius: var(--radius-xs);
            }
            
            .data-actions, .stats-actions, .settings-actions, .help-actions {
                flex-direction: row;
                justify-content: center;
                margin-top: var(--spacing-md);
            }
            
            .help-list {
                list-style: none;
                padding: 0;
            }
            
            .help-list li {
                padding: var(--spacing-xs) 0;
                color: var(--text-secondary);
                border-bottom: 1px solid rgba(0, 0, 0, 0.05);
            }
            
            .help-list li:last-child {
                border-bottom: none;
            }
            
            .help-list li::before {
                content: '• ';
                color: var(--accent-color);
                font-weight: bold;
                margin-right: var(--spacing-xs);
            }
        `;
        
        if (!document.getElementById('popup-styles')) {
            style.id = 'popup-styles';
            document.head.appendChild(style);
        }
    }

    /**
     * Utility delay function
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            activePopup: this.activePopup,
            isShowingPopup: this.isShowingPopup,
            queueStatus: this.getQueueStatus(),
            views: {
                win: this.winPopupView.getDebugInfo(),
                draw: this.drawPopupView.getDebugInfo(),
                tournamentComplete: this.tournamentCompleteView.getDebugInfo()
            }
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PopupController;
} else {
    window.PopupController = PopupController;
}
