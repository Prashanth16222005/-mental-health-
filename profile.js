// Profile page logic

let profileChart;

document.addEventListener('DOMContentLoaded', function() {
    initProfileChart();
    loadProfileData();
    updateBadges();
    setupThemeToggle();

    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
});

function initProfileChart() {
    const ctx = document.getElementById('profileChart').getContext('2d');
    profileChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Average Mood Score',
                data: [3, 3.5, 2.8, 4, 3.2, 3.8],
                borderColor: 'var(--primary-color)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: 'Sentiment Score',
                data: [0.5, 0.6, 0.4, 0.7, 0.5, 0.65],
                borderColor: 'var(--success-color)',
                backgroundColor: 'rgba(78, 205, 196, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

function loadProfileData() {
    const username = getCurrentUser();
    document.getElementById('userName').textContent = username;

    // Calculate join date (simulated)
    const joinDate = new Date();
    joinDate.setDate(joinDate.getDate() - 30); // Assume joined 30 days ago
    document.getElementById('joinDate').textContent = joinDate.toLocaleDateString();

    // Load statistics
    const analyses = getUserData('analyses') || [];
    const moods = getUserData('moods') || [];
    const journals = getUserData('journals') || [];

    document.getElementById('totalAnalyses').textContent = analyses.length;
    document.getElementById('totalMoods').textContent = moods.length;
    document.getElementById('totalJournals').textContent = journals.length;

    // Calculate streak
    const streak = calculateStreak(moods);
    document.getElementById('streakDays').textContent = streak;

    // Update chart with real data
    updateProfileChart(moods, analyses);
}

function calculateStreak(moods) {
    if (moods.length === 0) return 0;

    const sortedMoods = moods.sort((a, b) => new Date(b.date) - new Date(a.date));
    let streak = 0;
    const today = new Date().toDateString();

    for (let i = 0; i < sortedMoods.length; i++) {
        const moodDate = new Date(sortedMoods[i].date).toDateString();
        if (moodDate === today || streak === 0) {
            streak++;
        } else {
            break;
        }
    }

    return streak;
}

function updateProfileChart(moods, analyses) {
    // Group data by month
    const monthlyData = {};
    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthKey = date.toLocaleString('default', { month: 'short' });
        monthlyData[monthKey] = { moods: [], sentiments: [] };
    }

    // Process mood data
    moods.forEach(mood => {
        const date = new Date(mood.date);
        const monthKey = date.toLocaleString('default', { month: 'short' });
        if (monthlyData[monthKey]) {
            monthlyData[monthKey].moods.push(mood.score);
        }
    });

    // Process sentiment data
    analyses.forEach(analysis => {
        const date = new Date(analysis.date);
        const monthKey = date.toLocaleString('default', { month: 'short' });
        if (monthlyData[monthKey]) {
            monthlyData[monthKey].sentiments.push(analysis.score);
        }
    });

    // Calculate averages
    const labels = Object.keys(monthlyData);
    const moodData = labels.map(month => {
        const moods = monthlyData[month].moods;
        return moods.length > 0 ? moods.reduce((a, b) => a + b, 0) / moods.length : 3;
    });

    const sentimentData = labels.map(month => {
        const sentiments = monthlyData[month].sentiments;
        return sentiments.length > 0 ? sentiments.reduce((a, b) => a + b, 0) / sentiments.length : 0.5;
    });

    profileChart.data.labels = labels;
    profileChart.data.datasets[0].data = moodData;
    profileChart.data.datasets[1].data = sentimentData;
    profileChart.update();
}

function updateBadges() {
    const container = document.getElementById('badgesContainer');
    const analyses = getUserData('analyses') || [];
    const moods = getUserData('moods') || [];
    const journals = getUserData('journals') || [];
    const goals = getUserData('goals') || [];

    const badges = [
        { name: 'First Steps', condition: analyses.length >= 1, icon: '👶', description: 'Completed your first analysis' },
        { name: 'Mood Master', condition: moods.length >= 7, icon: '🎭', description: 'Logged mood 7 times' },
        { name: 'Journal Keeper', condition: journals.length >= 5, icon: '📝', description: 'Wrote 5 journal entries' },
        { name: 'Consistent User', condition: calculateStreak(moods) >= 7, icon: '🔥', description: '7-day mood logging streak' },
        { name: 'Self Reflector', condition: analyses.length >= 10, icon: '🪞', description: 'Completed 10 analyses' },
        { name: 'Mindful', condition: journals.length >= 10, icon: '🧘', description: 'Wrote 10 journal entries' },
        { name: 'Goal Setter', condition: goals.length >= 3, icon: '🎯', description: 'Set 3 goals' },
        { name: 'Achiever', condition: goals.filter(g => g.status === 'completed').length >= 1, icon: '🏆', description: 'Completed your first goal' },
        { name: 'Dedicated', condition: calculateStreak(moods) >= 30, icon: '💪', description: '30-day mood logging streak' },
        { name: 'Wellness Warrior', condition: journals.length >= 25 && analyses.length >= 25, icon: '⚔️', description: '25+ entries and analyses' },
        { name: 'Data Exporter', condition: getUserData('dataExports') >= 1, icon: '💾', description: 'Exported your data' },
        { name: 'Emergency Prepared', condition: (getUserData('emergencyContacts') || []).length >= 1, icon: '🛡️', description: 'Added emergency contacts' }
    ];

    container.innerHTML = '';
    badges.forEach(badge => {
        const badgeElement = document.createElement('div');
        badgeElement.className = `badge ${badge.condition ? 'unlocked' : 'locked'}`;
        badgeElement.innerHTML = `${badge.icon} ${badge.name}`;
        badgeElement.title = badge.description; // Tooltip
        container.appendChild(badgeElement);
    });
}

function exportData() {
    const data = {
        user: getCurrentUser(),
        exportDate: new Date().toISOString(),
        analyses: getUserData('analyses') || [],
        moods: getUserData('moods') || [],
        journals: getUserData('journals') || [],
        goals: getUserData('goals') || [],
        emergencyContacts: getUserData('emergencyContacts') || [],
        correlations: getUserData('correlations') || {}
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `mental-health-data-${getCurrentUser()}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track data exports for badges
    const exports = getUserData('dataExports') || 0;
    setUserData('dataExports', exports + 1);

    showNotification('Data exported successfully!', 'success');
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
        const username = getCurrentUser();
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(`user_${username}_`)) {
                localStorage.removeItem(key);
            }
        });
        showNotification('All data cleared!', 'warning');
        loadProfileData();
        updateBadges();
    }
}

function setupThemeToggle() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        document.getElementById('themeToggle').textContent = '☀️';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}
