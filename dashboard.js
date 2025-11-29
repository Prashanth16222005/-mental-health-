// Dashboard analysis logic and chart rendering

let sentimentChart, emotionChart, trendChart;

document.addEventListener('DOMContentLoaded', function() {
    initCharts();
    loadUserData();

    document.getElementById('analyzeBtn').addEventListener('click', analyzeText);
});

function initCharts() {
    // Sentiment Chart
    const sentimentCtx = document.getElementById('sentimentChart').getContext('2d');
    sentimentChart = new Chart(sentimentCtx, {
        type: 'doughnut',
        data: {
            labels: ['Positive', 'Neutral', 'Negative'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: ['#28a745', '#ffc107', '#dc3545']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Emotion Chart
    const emotionCtx = document.getElementById('emotionChart').getContext('2d');
    emotionChart = new Chart(emotionCtx, {
        type: 'bar',
        data: {
            labels: ['Joy', 'Sadness', 'Anger', 'Fear', 'Surprise'],
            datasets: [{
                label: 'Emotion Count',
                data: [0, 0, 0, 0, 0],
                backgroundColor: ['#ffc107', '#6c757d', '#dc3545', '#6f42c1', '#17a2b8']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Trend Chart
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Sentiment Score',
                data: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }
    });
}

function analyzeText() {
    const text = document.getElementById('textInput').value.trim();
    if (!text) {
        alert('Please enter some text to analyze.');
        return;
    }

    const sentimentResult = analyzeSentiment(text);
    const emotion = classifyEmotion(text);
    const stress = predictStressLevel(sentimentResult.sentiment, emotion);

    // Update results
    document.getElementById('sentiment').textContent = sentimentResult.sentiment;
    document.getElementById('emotion').textContent = emotion;
    document.getElementById('stress').textContent = stress;
    document.getElementById('risk').textContent = stress === 'high' ? 'High' : stress === 'medium' ? 'Medium' : 'Low';

    // Update charts
    updateSentimentChart(sentimentResult);
    updateEmotionChart(emotion);
    updateTrendChart(sentimentResult.score);

    // Save analysis to user data
    saveAnalysis(sentimentResult, emotion, stress);
}

function updateSentimentChart(result) {
    let positive = 0, neutral = 0, negative = 0;
    if (result.sentiment === 'positive') positive = 1;
    else if (result.sentiment === 'negative') negative = 1;
    else neutral = 1;

    sentimentChart.data.datasets[0].data = [positive, neutral, negative];
    sentimentChart.update();
}

function updateEmotionChart(emotion) {
    const emotions = ['joy', 'sadness', 'anger', 'fear', 'surprise'];
    const data = emotions.map(e => e === emotion ? 1 : 0);
    emotionChart.data.datasets[0].data = data;
    emotionChart.update();
}

function updateTrendChart(score) {
    const data = trendChart.data.datasets[0].data;
    data.shift();
    data.push(score);
    trendChart.update();
}

function saveAnalysis(sentiment, emotion, stress) {
    const analyses = getUserData('analyses') || [];
    analyses.push({
        date: new Date().toISOString(),
        sentiment: sentiment.sentiment,
        score: sentiment.score,
        emotion,
        stress
    });
    setUserData('analyses', analyses);

    // Update correlations for enhanced analytics
    updateCorrelations(sentiment, emotion);
}

function updateCorrelations(sentiment, emotion) {
    const correlations = getUserData('correlations') || {
        sentimentEmotion: {},
        moodSentiment: {},
        timePatterns: {}
    };

    // Sentiment-Emotion correlation
    if (!correlations.sentimentEmotion[sentiment.sentiment]) {
        correlations.sentimentEmotion[sentiment.sentiment] = {};
    }
    correlations.sentimentEmotion[sentiment.sentiment][emotion] =
        (correlations.sentimentEmotion[sentiment.sentiment][emotion] || 0) + 1;

    // Time-based patterns
    const hour = new Date().getHours();
    const timeSlot = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    if (!correlations.timePatterns[timeSlot]) {
        correlations.timePatterns[timeSlot] = { positive: 0, negative: 0, neutral: 0 };
    }
    correlations.timePatterns[timeSlot][sentiment.sentiment]++;

    setUserData('correlations', correlations);
}

function loadUserData() {
    const analyses = getUserData('analyses') || [];
    if (analyses.length > 0) {
        const latest = analyses[analyses.length - 1];
        document.getElementById('sentiment').textContent = latest.sentiment;
        document.getElementById('emotion').textContent = latest.emotion;
        document.getElementById('stress').textContent = latest.stress;
        document.getElementById('risk').textContent = latest.stress === 'high' ? 'High' : latest.stress === 'medium' ? 'Medium' : 'Low';

        // Update charts with latest data
        updateSentimentChart({ sentiment: latest.sentiment });
        updateEmotionChart(latest.emotion);
        updateTrendChart(latest.score);
    }
}
