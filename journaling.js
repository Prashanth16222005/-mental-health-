// Journaling functionality

let selectedMood = null;

document.addEventListener('DOMContentLoaded', function() {
    loadJournalEntries();
    updateJournalStats();
    setupMoodSelector();

    document.getElementById('journalForm').addEventListener('submit', saveJournalEntry);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
});

function setupMoodSelector() {
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            selectedMood = this.dataset.mood;
        });
    });
}

function saveJournalEntry(e) {
    e.preventDefault();

    const title = document.getElementById('journalTitle').value.trim();
    const content = document.getElementById('journalContent').value.trim();

    if (!content) {
        alert('Please write something in your journal entry.');
        return;
    }

    const entry = {
        id: Date.now(),
        date: new Date().toISOString(),
        title: title || 'Untitled',
        content: content,
        mood: selectedMood || 'neutral',
        sentiment: analyzeSentiment(content)
    };

    const journals = getUserData('journals') || [];
    journals.push(entry);
    setUserData('journals', journals);

    // Reset form
    document.getElementById('journalTitle').value = '';
    document.getElementById('journalContent').value = '';
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
    selectedMood = null;

    loadJournalEntries();
    updateJournalStats();
    showNotification('Journal entry saved!', 'success');
}

function loadJournalEntries() {
    const journals = getUserData('journals') || [];
    const container = document.getElementById('journalEntries');

    if (journals.length === 0) {
        container.innerHTML = '<p class="text-muted">No journal entries yet. Start writing your first entry!</p>';
        return;
    }

    container.innerHTML = '';
    journals.slice(-10).reverse().forEach(entry => {
        const entryDiv = document.createElement('div');
        entryDiv.className = `journal-entry sentiment-${entry.sentiment.sentiment}`;

        const date = new Date(entry.date).toLocaleDateString();
        const time = new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const moodEmoji = getMoodEmoji(entry.mood);

        entryDiv.innerHTML = `
            <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                    <h5 class="mb-1">${entry.title}</h5>
                    <small class="text-muted">${date} at ${time} • ${moodEmoji} ${entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}</small>
                </div>
                <div class="dropdown">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        ⋯
                    </button>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#" onclick="editEntry(${entry.id})">Edit</a></li>
                        <li><a class="dropdown-item text-danger" href="#" onclick="deleteEntry(${entry.id})">Delete</a></li>
                    </ul>
                </div>
            </div>
            <p class="mb-2">${entry.content.length > 200 ? entry.content.substring(0, 200) + '...' : entry.content}</p>
            <div class="d-flex justify-content-between align-items-center">
                <small class="text-muted">Sentiment: ${entry.sentiment.sentiment} (${Math.round(entry.sentiment.score * 100)}%)</small>
                <button class="btn btn-sm btn-outline-primary" onclick="viewFullEntry(${entry.id})">Read More</button>
            </div>
        `;

        container.appendChild(entryDiv);
    });
}

function updateJournalStats() {
    const journals = getUserData('journals') || [];

    // Total entries
    document.getElementById('totalEntries').textContent = journals.length;

    // Weekly entries
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyEntries = journals.filter(entry => new Date(entry.date) > weekAgo).length;
    document.getElementById('weeklyEntries').textContent = weeklyEntries;

    // Most common mood
    const moodCounts = {};
    journals.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });
    const commonMood = Object.keys(moodCounts).reduce((a, b) => moodCounts[a] > moodCounts[b] ? a : b, '-');
    document.getElementById('commonMood').textContent = commonMood.charAt(0).toUpperCase() + commonMood.slice(1);

    // Writing streak
    const streak = calculateWritingStreak(journals);
    document.getElementById('writingStreak').textContent = streak;
}

function calculateWritingStreak(journals) {
    if (journals.length === 0) return 0;

    const sortedJournals = journals.sort((a, b) => new Date(b.date) - new Date(a.date));
    let streak = 0;
    const today = new Date().toDateString();

    for (let i = 0; i < sortedJournals.length; i++) {
        const entryDate = new Date(sortedJournals[i].date).toDateString();
        if (entryDate === today || streak === 0) {
            streak++;
        } else {
            break;
        }
    }

    return streak;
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

function getNewPrompt() {
    const prompts = [
        "What made you smile today?",
        "What are you grateful for right now?",
        "Describe a challenge you overcame recently.",
        "What does self-care mean to you?",
        "How have you grown in the past month?",
        "What are your goals for tomorrow?",
        "What brings you peace?",
        "How do you handle stress?",
        "What are you looking forward to?",
        "What would you tell your younger self?"
    ];

    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    document.getElementById('currentPrompt').textContent = randomPrompt;
}

function exportJournal() {
    const journals = getUserData('journals') || [];
    const data = {
        user: getCurrentUser(),
        exportDate: new Date().toISOString(),
        entries: journals
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `journal-${getCurrentUser()}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotification('Journal exported!', 'success');
}

function viewSentimentTrends() {
    // This could open a modal or redirect to a trends page
    showNotification('Sentiment trends feature coming soon!', 'info');
}

function clearJournal() {
    if (confirm('Are you sure you want to delete all journal entries? This cannot be undone.')) {
        setUserData('journals', []);
        loadJournalEntries();
        updateJournalStats();
        showNotification('All journal entries cleared.', 'warning');
    }
}

function deleteEntry(entryId) {
    if (confirm('Delete this journal entry?')) {
        const journals = getUserData('journals') || [];
        const filteredJournals = journals.filter(entry => entry.id !== entryId);
        setUserData('journals', filteredJournals);
        loadJournalEntries();
        updateJournalStats();
        showNotification('Entry deleted.', 'warning');
    }
}

function editEntry(entryId) {
    // This would open an edit modal - simplified for now
    showNotification('Edit feature coming soon!', 'info');
}

function viewFullEntry(entryId) {
    const journals = getUserData('journals') || [];
    const entry = journals.find(e => e.id === entryId);

    if (entry) {
        // Create a modal to show full entry
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${entry.title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p><strong>Date:</strong> ${new Date(entry.date).toLocaleString()}</p>
                        <p><strong>Mood:</strong> ${getMoodEmoji(entry.mood)} ${entry.mood}</p>
                        <p><strong>Sentiment:</strong> ${entry.sentiment.sentiment} (${Math.round(entry.sentiment.score * 100)}%)</p>
                        <hr>
                        <p>${entry.content.replace(/\n/g, '<br>')}</p>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();

        modal.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modal);
        });
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
}
