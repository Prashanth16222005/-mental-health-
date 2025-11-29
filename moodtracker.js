// Mood tracker logic and chart rendering

let moodChart;
let selectedMood = null;

document.addEventListener('DOMContentLoaded', function() {
    initMoodChart();
    loadMoodData();

    // Mood button selection
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            selectedMood = this.dataset.mood;
        });
    });

    document.getElementById('saveMoodBtn').addEventListener('click', saveMood);
});

function initMoodChart() {
    const ctx = document.getElementById('moodChart').getContext('2d');
    moodChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Mood Score',
                data: [3, 3, 3, 3, 3, 3, 3], // Default neutral
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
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
                    max: 5,
                    ticks: {
                        callback: function(value) {
                            const moods = ['', 'Very Sad', 'Sad', 'Neutral', 'Happy', 'Very Happy'];
                            return moods[value] || '';
                        }
                    }
                }
            }
        }
    });
}

function saveMood() {
    if (!selectedMood) {
        alert('Please select a mood.');
        return;
    }

    const note = document.getElementById('moodNote').value;
    const moodScore = getMoodScore(selectedMood);
    const moodEntry = {
        date: new Date().toISOString(),
        mood: selectedMood,
        score: moodScore,
        note: note
    };

    // Save to localStorage
    const moods = getUserData('moods') || [];
    moods.push(moodEntry);
    setUserData('moods', moods);

    // Update UI
    updateTodayMood(moodEntry);
    updateMoodChart();
    updateMoodHistory();

    // Reset form
    selectedMood = null;
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('moodNote').value = '';

    alert('Mood saved successfully!');
}

function getMoodScore(mood) {
    const scores = {
        'happy': 5,
        'neutral': 3,
        'sad': 2,
        'anxious': 1,
        'angry': 1
    };
    return scores[mood] || 3;
}

function updateTodayMood(entry) {
    const emoji = getMoodEmoji(entry.mood);
    document.getElementById('currentMoodEmoji').textContent = emoji;
    document.getElementById('currentMoodText').textContent = entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1);
    document.getElementById('currentMoodNote').textContent = entry.note || 'No note added';
}

function getMoodEmoji(mood) {
    const emojis = {
        'happy': '😊',
        'neutral': '😐',
        'sad': '😢',
        'anxious': '😰',
        'angry': '😠'
    };
    return emojis[mood] || '😐';
}

function updateMoodChart() {
    const moods = getUserData('moods') || [];
    const last7Days = getLast7Days();

    const data = last7Days.map(date => {
        const dayMoods = moods.filter(m => m.date.startsWith(date));
        if (dayMoods.length === 0) return 3; // Default neutral
        const avgScore = dayMoods.reduce((sum, m) => sum + m.score, 0) / dayMoods.length;
        return Math.round(avgScore);
    });

    moodChart.data.datasets[0].data = data;
    moodChart.update();
}

function updateMoodHistory() {
    const moods = getUserData('moods') || [];
    const historyDiv = document.getElementById('moodHistory');
    historyDiv.innerHTML = '';

    moods.slice(-10).reverse().forEach(mood => {
        const date = new Date(mood.date).toLocaleDateString();
        const emoji = getMoodEmoji(mood.mood);
        const item = document.createElement('div');
        item.className = 'list-group-item';
        item.innerHTML = `
            <div class="d-flex w-100 justify-content-between">
                <h5 class="mb-1">${emoji} ${mood.mood.charAt(0).toUpperCase() + mood.mood.slice(1)}</h5>
                <small>${date}</small>
            </div>
            ${mood.note ? `<p class="mb-1">${mood.note}</p>` : ''}
        `;
        historyDiv.appendChild(item);
    });
}

function getLast7Days() {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
}

function loadMoodData() {
    const moods = getUserData('moods') || [];
    if (moods.length > 0) {
        const today = new Date().toISOString().split('T')[0];
        const todayMoods = moods.filter(m => m.date.startsWith(today));
        if (todayMoods.length > 0) {
            updateTodayMood(todayMoods[todayMoods.length - 1]);
        }
    }
    updateMoodChart();
    updateMoodHistory();
}
