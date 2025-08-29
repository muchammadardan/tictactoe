/**
 * TOURNAMENTANALYTICS.JS - Tournament Analytics and Statistics
 * Advanced analytics for tournament performance and insights
 */

class TournamentAnalytics {
    constructor() {
        this.analyticsKey = 'tictactoe_tournament_analytics';
        console.log('📊 TournamentAnalytics: Created');
    }

    /**
     * Track tournament completion
     * @param {object} tournamentData - Tournament completion data
     */
    trackTournamentCompletion(tournamentData) {
        try {
            const analytics = this.loadAnalytics();
            const completion = {
                id: this.generateTournamentId(),
                completedAt: Date.now(),
                duration: tournamentData.tournament.duration,
                totalRounds: tournamentData.tournament.totalRounds,
                champion: tournamentData.champion,
                players: tournamentData.results.players,
                competitiveness: tournamentData.performance?.competitiveness,
                highlights: tournamentData.performance?.highlights || []
            };
            
            analytics.completedTournaments = analytics.completedTournaments || [];
            analytics.completedTournaments.push(completion);
            
            // Keep only last 50 tournaments
            if (analytics.completedTournaments.length > 50) {
                analytics.completedTournaments = analytics.completedTournaments.slice(-50);
            }
            
            // Update aggregate stats
            this.updateAggregateStats(analytics, completion);
            
            this.saveAnalytics(analytics);
            
            console.log('📊 TournamentAnalytics: Tournament completion tracked');
            
        } catch (error) {
            console.error('❌ TournamentAnalytics: Track completion failed:', error);
        }
    }

    /**
     * Update aggregate statistics
     * @param {object} analytics - Analytics data
     * @param {object} completion - Tournament completion data
     */
    updateAggregateStats(analytics, completion) {
        // Initialize aggregate stats if needed
        if (!analytics.aggregate) {
            analytics.aggregate = {
                totalTournaments: 0,
                totalRounds: 0,
                totalDuration: 0,
                championCounts: {},
                competitivenessDistribution: {},
                averageRoundsPerTournament: 0,
                averageTournamentDuration: 0,
                mostPopularRoundCount: 5
            };
        }
        
        const agg = analytics.aggregate;
        
        // Update totals
        agg.totalTournaments++;
        agg.totalRounds += completion.totalRounds;
        agg.totalDuration += completion.duration;
        
        // Update champion counts
        const championName = completion.champion.player.name;
        agg.championCounts[championName] = (agg.championCounts[championName] || 0) + 1;
        
        // Update competitiveness distribution
        if (completion.competitiveness) {
            agg.competitivenessDistribution[completion.competitiveness] = 
                (agg.competitivenessDistribution[completion.competitiveness] || 0) + 1;
        }
        
        // Update averages
        agg.averageRoundsPerTournament = Math.round(agg.totalRounds / agg.totalTournaments);
        agg.averageTournamentDuration = Math.round(agg.totalDuration / agg.totalTournaments);
        
        // Find most popular round count
        const roundCounts = {};
        analytics.completedTournaments.forEach(t => {
            roundCounts[t.totalRounds] = (roundCounts[t.totalRounds] || 0) + 1;
        });
        
        agg.mostPopularRoundCount = Object.keys(roundCounts).reduce((a, b) => 
            roundCounts[a] > roundCounts[b] ? a : b
        );
    }

    /**
     * Get tournament insights
     * @returns {object} Tournament insights and recommendations
     */
    getTournamentInsights() {
        const analytics = this.loadAnalytics();
        const agg = analytics.aggregate;
        
        if (!agg || agg.totalTournaments < 3) {
            return {
                hasInsights: false,
                message: 'Play more tournaments to unlock insights!',
                recommendation: 'Complete at least 3 tournaments to see detailed analytics.'
            };
        }
        
        const insights = {
            hasInsights: true,
            overall: {
                totalTournaments: agg.totalTournaments,
                averageDuration: this.formatDuration(agg.averageTournamentDuration),
                favoriteRoundCount: agg.mostPopularRoundCount,
                competitivenessLevel: this.getMostCommonCompetitiveness(agg.competitivenessDistribution)
            },
            champions: this.getChampionInsights(agg.championCounts),
            recommendations: this.generateRecommendations(analytics),
            trends: this.analyzeTrends(analytics.completedTournaments),
            achievements: this.checkTournamentAchievements(analytics)
        };
        
        return insights;
    }

    /**
     * Get champion insights
     * @param {object} championCounts - Champion win counts
     * @returns {object} Champion insights
     */
    getChampionInsights(championCounts) {
        const champions = Object.entries(championCounts)
            .sort(([,a], [,b]) => b - a)
            .map(([name, wins]) => ({ name, wins }));
        
        const topChampion = champions[0];
        const totalChampionships = Object.values(championCounts).reduce((sum, wins) => sum + wins, 0);
        
        return {
            topChampion: topChampion ? {
                name: topChampion.name,
                wins: topChampion.wins,
                winRate: Math.round((topChampion.wins / totalChampionships) * 100)
            } : null,
            allChampions: champions,
            dominanceLevel: this.calculateDominanceLevel(champions, totalChampionships)
        };
    }

    /**
     * Calculate dominance level
     * @param {Array} champions - Sorted champions list
     * @param {number} totalChampionships - Total championships
     * @returns {string} Dominance level
     */
    calculateDominanceLevel(champions, totalChampionships) {
        if (champions.length === 0) return 'No data';
        
        const topWinRate = (champions[0].wins / totalChampionships) * 100;
        
        if (topWinRate >= 80) return 'Dominant Champion';
        if (topWinRate >= 60) return 'Strong Performer';
        if (topWinRate >= 40) return 'Competitive Balance';
        return 'Highly Competitive';
    }

    /**
     * Get most common competitiveness level
     * @param {object} distribution - Competitiveness distribution
     * @returns {string} Most common level
     */
    getMostCommonCompetitiveness(distribution) {
        const entries = Object.entries(distribution);
        if (entries.length === 0) return 'Unknown';
        
        return entries.reduce(([levelA, countA], [levelB, countB]) => 
            countB > countA ? [levelB, countB] : [levelA, countA]
        )[0];
    }

    /**
     * Generate recommendations based on analytics
     * @param {object} analytics - Analytics data
     * @returns {Array} Recommendations
     */
    generateRecommendations(analytics) {
        const recommendations = [];
        const agg = analytics.aggregate;
        const recent = analytics.completedTournaments.slice(-5);
        
        // Tournament length recommendations
        if (agg.averageRoundsPerTournament < 5) {
            recommendations.push({
                type: 'tournament_length',
                title: 'Try Longer Tournaments',
                description: 'Consider 7-10 round tournaments for more competitive battles!',
                icon: '🏆'
            });
        }
        
        // Competitiveness recommendations
        const recentCompetitiveness = recent.map(t => t.competitiveness).filter(Boolean);
        const dominantGames = recentCompetitiveness.filter(c => c.includes('Dominant')).length;
        
        if (dominantGames >= 3) {
            recommendations.push({
                type: 'challenge_level',
                title: 'Increase Challenge',
                description: 'Recent games have been one-sided. Try vs Computer on Hard difficulty!',
                icon: '🤖'
            });
        }
        
        // Player variety recommendations
        const uniquePlayers = new Set();
        recent.forEach(t => {
            t.players.forEach(p => uniquePlayers.add(p.name));
        });
        
        if (uniquePlayers.size < 3) {
            recommendations.push({
                type: 'player_variety',
                title: 'Invite More Players',
                description: 'Playing with different opponents improves your skills!',
                icon: '👥'
            });
        }
        
        return recommendations;
    }

    /**
     * Analyze trends in recent tournaments
     * @param {Array} tournaments - Tournament history
     * @returns {object} Trend analysis
     */
    analyzeTrends(tournaments) {
        if (tournaments.length < 5) {
            return { hasData: false, message: 'Need more tournament data for trend analysis' };
        }
        
        const recent = tournaments.slice(-10);
        
        // Analyze duration trends
        const durations = recent.map(t => t.duration);
        const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        const durationTrend = this.calculateTrend(durations);
        
        // Analyze competitiveness trends
        const competitivenessScores = recent.map(t => this.competitivenessToScore(t.competitiveness));
        const competitivenessTrend = this.calculateTrend(competitivenessScores);
        
        return {
            hasData: true,
            duration: {
                average: this.formatDuration(avgDuration),
                trend: durationTrend,
                analysis: this.getDurationTrendAnalysis(durationTrend)
            },
            competitiveness: {
                trend: competitivenessTrend,
                analysis: this.getCompetitivenessTrendAnalysis(competitivenessTrend)
            }
        };
    }

    /**
     * Convert competitiveness to numeric score
     * @param {string} competitiveness - Competitiveness level
     * @returns {number} Numeric score
     */
    competitivenessToScore(competitiveness) {
        const scores = {
            'Perfectly Balanced': 5,
            'Extremely Close': 4,
            'Competitive': 3,
            'One-Sided': 2,
            'Dominant Performance': 1
        };
        return scores[competitiveness] || 3;
    }

    /**
     * Calculate trend direction
     * @param {Array} values - Values to analyze
     * @returns {string} Trend direction
     */
    calculateTrend(values) {
        if (values.length < 3) return 'stable';
        
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        
        const firstAvg = firstHalf.reduce((sum, v) => sum + v, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, v) => sum + v, 0) / secondHalf.length;
        
        const difference = secondAvg - firstAvg;
        const threshold = firstAvg * 0.1; // 10% threshold
        
        if (difference > threshold) return 'increasing';
        if (difference < -threshold) return 'decreasing';
        return 'stable';
    }

    /**
     * Get duration trend analysis
     * @param {string} trend - Trend direction
     * @returns {string} Analysis text
     */
    getDurationTrendAnalysis(trend) {
        const analyses = {
            increasing: 'Your games are getting longer - more strategic thinking!',
            decreasing: 'You\'re making faster decisions - efficiency improving!',
            stable: 'Consistent game pace - good strategic rhythm!'
        };
        return analyses[trend] || 'No clear pattern detected.';
    }

    /**
     * Get competitiveness trend analysis
     * @param {string} trend - Trend direction
     * @returns {string} Analysis text
     */
    getCompetitivenessTrendAnalysis(trend) {
        const analyses = {
            increasing: 'Games are becoming more competitive - great improvement!',
            decreasing: 'Recent games have been one-sided - time for new challenges!',
            stable: 'Consistent competition level - well-matched opponents!'
        };
        return analyses[trend] || 'Competition level varies.';
    }

    /**
     * Check for tournament achievements
     * @param {object} analytics - Analytics data
     * @returns {Array} Unlocked achievements
     */
    checkTournamentAchievements(analytics) {
        const achievements = [];
        const agg = analytics.aggregate;
        
        // Tournament count achievements
        if (agg.totalTournaments >= 50) {
            achievements.push({
                title: 'Tournament Master',
                description: 'Complete 50 tournaments',
                icon: '🏆',
                level: 'legendary'
            });
        } else if (agg.totalTournaments >= 25) {
            achievements.push({
                title: 'Tournament Veteran',
                description: 'Complete 25 tournaments',
                icon: '🥇',
                level: 'epic'
            });
        } else if (agg.totalTournaments >= 10) {
            achievements.push({
                title: 'Tournament Regular',
                description: 'Complete 10 tournaments',
                icon: '🏅',
                level: 'rare'
            });
        } else if (agg.totalTournaments >= 5) {
            achievements.push({
                title: 'Tournament Enthusiast',
                description: 'Complete 5 tournaments',
                icon: '🎖️',
                level: 'common'
            });
        }
        
        // Champion achievements
        const topChampion = this.getTopChampion(agg.championCounts);
        if (topChampion && topChampion.wins >= 10) {
            achievements.push({
                title: 'Dominant Champion',
                description: `${topChampion.name} won 10+ tournaments`,
                icon: '👑',
                level: 'legendary'
            });
        }
        
        // Competitiveness achievements
        const balanced = analytics.completedTournaments.filter(t => 
            t.competitiveness === 'Perfectly Balanced').length;
        
        if (balanced >= 5) {
            achievements.push({
                title: 'Perfect Balance',
                description: 'Participate in 5 perfectly balanced tournaments',
                icon: '⚖️',
                level: 'epic'
            });
        }
        
        return achievements;
    }

    /**
     * Get top champion
     * @param {object} championCounts - Champion counts
     * @returns {object} Top champion data
     */
    getTopChampion(championCounts) {
        const entries = Object.entries(championCounts);
        if (entries.length === 0) return null;
        
        const [name, wins] = entries.reduce(([nameA, winsA], [nameB, winsB]) => 
            winsB > winsA ? [nameB, winsB] : [nameA, winsA]
        );
        
        return { name, wins };
    }

    /**
     * Get tournament leaderboard
     * @param {number} limit - Number of top players to return
     * @returns {Array} Tournament leaderboard
     */
    getTournamentLeaderboard(limit = 10) {
        const analytics = this.loadAnalytics();
        const playerStats = {};
        
        // Aggregate player performance across all tournaments
        analytics.completedTournaments?.forEach(tournament => {
            tournament.players.forEach(player => {
                if (!playerStats[player.name]) {
                    playerStats[player.name] = {
                        name: player.name,
                        tournaments: 0,
                        wins: 0,
                        totalGames: 0,
                        championships: 0
                    };
                }
                
                const stats = playerStats[player.name];
                stats.tournaments++;
                stats.wins += player.wins || 0;
                stats.totalGames += (player.wins || 0) + (player.losses || 0) + (player.draws || 0);
                
                // Check if this player was champion
                if (tournament.champion.player.name === player.name && !tournament.champion.isTied) {
                    stats.championships++;
                }
            });
        });
        
        // Convert to array and calculate derived stats
        const leaderboard = Object.values(playerStats).map(player => ({
            ...player,
            winRate: player.totalGames > 0 ? Math.round((player.wins / player.totalGames) * 100) : 0,
            championshipRate: player.tournaments > 0 ? Math.round((player.championships / player.tournaments) * 100) : 0,
            score: (player.championships * 100) + (player.wins * 3) + (player.tournaments * 1)
        }));
        
        // Sort by score and return top players
        return leaderboard
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }

    /**
     * Get recent tournament summary
     * @param {number} count - Number of recent tournaments
     * @returns {object} Recent tournament summary
     */
    getRecentTournamentSummary(count = 5) {
        const analytics = this.loadAnalytics();
        const recent = analytics.completedTournaments?.slice(-count) || [];
        
        if (recent.length === 0) {
            return { hasData: false, message: 'No recent tournaments found' };
        }
        
        const summary = {
            hasData: true,
            tournaments: recent.map(t => ({
                date: new Date(t.completedAt).toLocaleDateString(),
                champion: t.champion.player.name,
                rounds: t.totalRounds,
                duration: this.formatDuration(t.duration),
                competitiveness: t.competitiveness,
                highlights: t.highlights.slice(0, 2) // Top 2 highlights
            })),
            trends: {
                averageDuration: this.formatDuration(
                    recent.reduce((sum, t) => sum + t.duration, 0) / recent.length
                ),
                mostActivePlayer: this.getMostActivePlayer(recent),
                competitivenessImprovement: this.hasCompetitivenessImproved(recent)
            }
        };
        
        return summary;
    }

    /**
     * Get most active player in recent tournaments
     * @param {Array} recent - Recent tournaments
     * @returns {string} Most active player name
     */
    getMostActivePlayer(recent) {
        const playerCounts = {};
        
        recent.forEach(tournament => {
            tournament.players.forEach(player => {
                playerCounts[player.name] = (playerCounts[player.name] || 0) + 1;
            });
        });
        
        const entries = Object.entries(playerCounts);
        if (entries.length === 0) return 'Unknown';
        
        return entries.reduce(([nameA, countA], [nameB, countB]) => 
            countB > countA ? [nameB, countB] : [nameA, countA]
        )[0];
    }

    /**
     * Check if competitiveness has improved
     * @param {Array} recent - Recent tournaments
     * @returns {boolean} True if competitiveness improved
     */
    hasCompetitivenessImproved(recent) {
        if (recent.length < 3) return false;
        
        const scores = recent.map(t => this.competitivenessToScore(t.competitiveness));
        const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
        const secondHalf = scores.slice(Math.floor(scores.length / 2));
        
        const firstAvg = firstHalf.reduce((sum, s) => sum + s, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, s) => sum + s, 0) / secondHalf.length;
        
        return secondAvg > firstAvg;
    }

    /**
     * Export tournament analytics
     * @returns {string} JSON export string
     */
    exportAnalytics() {
        const analytics = this.loadAnalytics();
        const exportData = {
            ...analytics,
            exportedAt: Date.now(),
            version: '1.0.0'
        };
        
        return JSON.stringify(exportData, null, 2);
    }

    /**
     * Load analytics data
     * @returns {object} Analytics data
     */
    loadAnalytics() {
        try {
            const data = localStorage.getItem(this.analyticsKey);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('❌ TournamentAnalytics: Load failed:', error);
            return {};
        }
    }

    /**
     * Save analytics data
     * @param {object} analytics - Analytics data
     */
    saveAnalytics(analytics) {
        try {
            localStorage.setItem(this.analyticsKey, JSON.stringify(analytics));
        } catch (error) {
            console.error('❌ TournamentAnalytics: Save failed:', error);
        }
    }

    /**
     * Generate unique tournament ID
     * @returns {string} Unique tournament ID
     */
    generateTournamentId() {
        return `tournament_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Format duration in milliseconds
     * @param {number} ms - Duration in milliseconds
     * @returns {string} Formatted duration
     */
    formatDuration(ms) {
        if (!ms) return '0:00';
        
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Clear all analytics data
     */
    clearAnalytics() {
        localStorage.removeItem(this.analyticsKey);
        console.log('📊 TournamentAnalytics: Analytics data cleared');
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        const analytics = this.loadAnalytics();
        
        return {
            totalTournaments: analytics.aggregate?.totalTournaments || 0,
            storageSize: JSON.stringify(analytics).length,
            lastTournament: analytics.completedTournaments?.slice(-1)[0] || null,
            insights: this.getTournamentInsights(),
            leaderboard: this.getTournamentLeaderboard(5)
        };
    }
}

// Create global tournament analytics instance
const tournamentAnalytics = new TournamentAnalytics();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TournamentAnalytics, tournamentAnalytics };
} else {
    window.TournamentAnalytics = TournamentAnalytics;
    window.tournamentAnalytics = tournamentAnalytics;
}
