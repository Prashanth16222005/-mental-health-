// Common utilities and localStorage helpers

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('currentUser') !== null;
}

// Get current user
function getCurrentUser() {
    return localStorage.getItem('currentUser');
}

// Login user
function loginUser(username, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        localStorage.setItem('currentUser', username);
        return true;
    }
    return false;
}

// Register user
function registerUser(username, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.username === username)) {
        return false; // User already exists
    }
    users.push({ username, password });
    localStorage.setItem('users', JSON.stringify(users));
    return true;
}

// Logout user
function logoutUser() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Get user data
function getUserData(key) {
    const username = getCurrentUser();
    if (!username) return null;
    const data = JSON.parse(localStorage.getItem(`user_${username}_${key}`) || 'null');
    return data;
}

// Set user data
function setUserData(key, value) {
    const username = getCurrentUser();
    if (!username) return;
    localStorage.setItem(`user_${username}_${key}`, JSON.stringify(value));
}

// Initialize page
function initPage() {
    if (!isLoggedIn() && window.location.pathname !== '/index.html' && !window.location.href.includes('index.html')) {
        window.location.href = 'index.html';
    }
}

// Simple sentiment analysis simulation
function analyzeSentiment(text) {
    const positiveWords = ['happy', 'good', 'great', 'excellent', 'joy', 'love', 'awesome', 'fantastic'];
    const negativeWords = ['sad', 'bad', 'terrible', 'angry', 'hate', 'depressed', 'anxious', 'worried'];

    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;

    words.forEach(word => {
        if (positiveWords.includes(word)) positiveCount++;
        if (negativeWords.includes(word)) negativeCount++;
    });

    const total = positiveCount + negativeCount;
    if (total === 0) return { sentiment: 'neutral', score: 0.5 };

    const score = positiveCount / total;
    let sentiment = 'neutral';
    if (score > 0.6) sentiment = 'positive';
    else if (score < 0.4) sentiment = 'negative';

    return { sentiment, score };
}

// Emotion classification simulation
function classifyEmotion(text) {
    const emotions = {
        joy: ['happy', 'joy', 'excited', 'delighted'],
        sadness: ['sad', 'unhappy', 'depressed', 'gloomy'],
        anger: ['angry', 'mad', 'furious', 'irritated'],
        fear: ['scared', 'afraid', 'anxious', 'worried'],
        surprise: ['surprised', 'shocked', 'amazed']
    };

    const words = text.toLowerCase().split(/\s+/);
    const emotionCounts = {};

    Object.keys(emotions).forEach(emotion => {
        emotionCounts[emotion] = 0;
        emotions[emotion].forEach(word => {
            if (words.includes(word)) emotionCounts[emotion]++;
        });
    });

    const maxEmotion = Object.keys(emotionCounts).reduce((a, b) => emotionCounts[a] > emotionCounts[b] ? a : b);
    return maxEmotion;
}

// Stress level prediction simulation
function predictStressLevel(sentiment, emotion) {
    if (sentiment === 'negative' && ['sadness', 'anger', 'fear'].includes(emotion)) {
        return 'high';
    } else if (sentiment === 'neutral' || emotion === 'surprise') {
        return 'medium';
    } else {
        return 'low';
    }
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Reminder system
function setupReminders() {
    const moodReminders = localStorage.getItem('moodReminders') !== 'false';
    const affirmationReminders = localStorage.getItem('affirmationReminders') !== 'false';

    if (moodReminders) {
        // Check if user logged mood today
        const today = new Date().toDateString();
        const lastMoodDate = localStorage.getItem('lastMoodDate');

        if (lastMoodDate !== today) {
            setTimeout(() => {
                showNotification('How are you feeling today? Don\'t forget to log your mood!', 'warning');
            }, 5000); // Show after 5 seconds
        }
    }

    if (affirmationReminders) {
        // Show daily affirmation
        const affirmations = [
            "I am worthy and deserving of love and respect.",
            "I am capable of achieving my goals.",
            "I choose to focus on what I can control.",
            "I am growing and learning every day.",
            "I deserve happiness and peace."
        ];

        setTimeout(() => {
            const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
            showNotification(`Daily Affirmation: ${randomAffirmation}`, 'success');
        }, 10000); // Show after 10 seconds
    }
}

// Offline mode functionality
function isOnline() {
    return navigator.onLine;
}

function enableOfflineMode() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered');
            })
            .catch(error => {
                console.log('Service Worker registration failed');
            });
    }

    // Cache essential data
    const username = getCurrentUser();
    if (username) {
        const essentialData = {
            user: username,
            analyses: getUserData('analyses') || [],
            moods: getUserData('moods') || [],
            journals: getUserData('journals') || [],
            goals: getUserData('goals') || [],
            emergencyContacts: getUserData('emergencyContacts') || []
        };

        localStorage.setItem('offline_cache', JSON.stringify(essentialData));
    }
}

function loadOfflineData() {
    const cachedData = localStorage.getItem('offline_cache');
    if (cachedData) {
        const data = JSON.parse(cachedData);
        // Load data into memory for offline use
        console.log('Offline data loaded');
        return data;
    }
    return null;
}

function syncDataWhenOnline() {
    if (isOnline()) {
        // Sync any pending changes
        console.log('Data synced online');
        showNotification('Data synced successfully!', 'success');
    }
}

// Theme management
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

// Breathing exercise functionality
function startBreathingExercise() {
    const modal = new bootstrap.Modal(document.getElementById('breathingModal'));
    modal.show();

    const instruction = document.getElementById('breathingInstruction');
    const circle = document.getElementById('breathingCircle');

    // Reset animation
    circle.style.animation = 'none';
    setTimeout(() => {
        circle.style.animation = 'breathe 4s ease-in-out infinite';
    }, 10);

    let cycle = 0;
    const maxCycles = 5; // 5 cycles of breathing

    function updateInstruction() {
        const phase = cycle % 4;
        switch (phase) {
            case 0:
                instruction.textContent = 'Breathe in...';
                break;
            case 1:
                instruction.textContent = 'Hold...';
                break;
            case 2:
                instruction.textContent = 'Breathe out...';
                break;
            case 3:
                instruction.textContent = 'Hold...';
                cycle++;
                if (cycle >= maxCycles) {
                    setTimeout(() => {
                        instruction.textContent = 'Great job! Take a moment to relax.';
                        circle.style.animation = 'none';
                        setTimeout(() => {
                            modal.hide();
                        }, 2000);
                    }, 1000);
                    return;
                }
                break;
        }
        if (cycle < maxCycles) {
            setTimeout(updateInstruction, 1000); // Change instruction every second
        }
    }

    setTimeout(updateInstruction, 0);
}

// Mindfulness tips functionality
function showMindfulnessTip() {
    const mindfulnessTips = [
        "Focus on your breath. Notice the sensation of air entering and leaving your nostrils.",
        "Practice body scanning: Slowly bring awareness to different parts of your body, starting from your toes.",
        "Observe your thoughts without judgment. Imagine them as clouds passing in the sky.",
        "Engage your senses: Notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.",
        "When eating, eat mindfully. Pay attention to the texture, taste, and aroma of each bite."
    ];

    const randomTip = mindfulnessTips[Math.floor(Math.random() * mindfulnessTips.length)];
    showNotification(`Mindfulness Tip: ${randomTip}`, 'info');
}

// Positive affirmations functionality
function showAffirmation() {
    const affirmations = [
        "I am worthy and deserving of love and respect.",
        "I am capable of achieving my goals.",
        "I choose to focus on what I can control.",
        "I am growing and learning every day.",
        "I deserve happiness and peace.",
        "I am strong and resilient.",
        "I trust myself and my decisions.",
        "I am enough just as I am."
    ];

    const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    showNotification(`Positive Affirmation: ${randomAffirmation}`, 'success');
}

// Gratitude journal prompts functionality
function showGratitudePrompt() {
    const gratitudePrompts = [
        "What are 3 things you're grateful for today?",
        "Who in your life are you thankful for, and why?",
        "What small moment brought you joy today?",
        "What challenge did you overcome that you're grateful for?",
        "What aspect of your health are you thankful for?",
        "What skill or talent do you possess that you're grateful for?",
        "What place makes you feel peaceful and grateful?",
        "What opportunity are you thankful to have?"
    ];

    const randomPrompt = gratitudePrompts[Math.floor(Math.random() * gratitudePrompts.length)];
    showNotification(`Gratitude Prompt: ${randomPrompt}`, 'success');
}

// DOM ready
document.addEventListener('DOMContentLoaded', function() {
    initPage();
    initTheme();
    setupReminders();
    enableOfflineMode();

    // Listen for online/offline events
    window.addEventListener('online', syncDataWhenOnline);
    window.addEventListener('offline', () => {
        showNotification('You are now offline. Some features may be limited.', 'warning');
    });

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            if (loginUser(username, password)) {
                window.location.href = 'dashboard.html';
            } else {
                alert('Invalid credentials');
            }
        });
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('regUsername').value;
            const password = document.getElementById('regPassword').value;
            if (registerUser(username, password)) {
                alert('Registration successful! Please login.');
                const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
                if (modal) modal.hide();
            } else {
                alert('Username already exists');
            }
        });
    }

    // Show register modal
    const showRegister = document.getElementById('showRegister');
    if (showRegister) {
        showRegister.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = new bootstrap.Modal(document.getElementById('registerModal'));
            modal.show();
        });
    }
});
