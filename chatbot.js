// AI Chatbot simulation logic

const responses = {
    greetings: [
        "Hello! How are you feeling today?",
        "Hi there! I'm here to listen. What's on your mind?",
        "Welcome! How can I support you today?"
    ],
    positive: [
        "That's great to hear! What made your day good?",
        "I'm glad you're feeling positive! Keep that energy going.",
        "Wonderful! Positive thoughts are powerful."
    ],
    negative: [
        "I'm sorry you're feeling that way. It's okay to have tough days.",
        "It sounds like you're going through a difficult time. Remember, you're not alone.",
        "Thank you for sharing. Acknowledging your feelings is an important first step."
    ],
    anxiety: [
        "Anxiety can be really challenging. Try taking deep breaths - inhale for 4 counts, hold for 4, exhale for 4.",
        "When anxiety feels overwhelming, grounding techniques can help. Try naming 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.",
        "Remember that anxiety is temporary. You've gotten through difficult moments before, and you can do it again."
    ],
    sad: [
        "Sadness is a valid emotion. It's okay to feel this way sometimes.",
        "When you're feeling down, small acts of self-care can make a difference. Have you eaten something nourishing today?",
        "Grief and sadness are part of the human experience. Be gentle with yourself during this time."
    ],
    stress: [
        "Stress can feel overwhelming. What are some things that usually help you relax?",
        "Try this quick stress relief: Close your eyes, place one hand on your heart, and take 10 slow, deep breaths.",
        "You're doing your best, and that's enough. Consider what one small step you can take right now to feel more in control."
    ],
    general: [
        "I hear you. Can you tell me more about what's been going on?",
        "That sounds important. How does that make you feel?",
        "Thank you for trusting me with that. What would be most helpful for you right now?",
        "It's brave of you to reach out. I'm here to support you."
    ],
    tips: {
        breathing: "Try the 4-7-8 breathing technique: Inhale quietly through your nose for 4 seconds, hold your breath for 7 seconds, exhale completely through your mouth for 8 seconds. Repeat 4 times.",
        gratitude: "Take a moment to think of 3 things you're grateful for today. Even small things count - a warm cup of coffee, a friendly smile, or the sun shining.",
        mindfulness: "Practice mindfulness by focusing on the present moment. Notice the sensations in your body, the sounds around you, or the feeling of your feet on the ground.",
        positive: "Repeat after me: 'I am worthy. I am capable. I am enough.' Say it with conviction, even if you don't fully believe it yet. Over time, it can rewire your thinking."
    }
};

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('sendBtn').addEventListener('click', sendMessage);
    document.getElementById('voiceBtn').addEventListener('click', toggleVoiceInput);
    document.querySelectorAll('.quick-tip').forEach(btn => {
        btn.addEventListener('click', function() {
            const tip = this.dataset.tip;
            sendQuickTip(tip);
        });
    });

    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
        speechSynthesis.onvoiceschanged = function() {
            voices = speechSynthesis.getVoices();
        };
    }
});

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    addMessage('user', message);
    input.value = '';

    // Simulate typing delay
    setTimeout(() => {
        const response = generateResponse(message);
        addMessage('bot', response);
        speakText(response);
    }, 1000 + Math.random() * 2000);
}

function sendQuickTip(tip) {
    const tipMessage = `I'd like to know more about ${tip === 'breathing' ? 'breathing exercises' : tip === 'gratitude' ? 'gratitude practice' : tip === 'mindfulness' ? 'mindfulness' : 'positive affirmations'}.`;
    addMessage('user', tipMessage);

    setTimeout(() => {
        addMessage('bot', responses.tips[tip]);
        speakText(responses.tips[tip]);
    }, 1000);
}

function addMessage(sender, text) {
    const container = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = `<strong>${sender === 'user' ? 'You:' : 'AI Assistant:'}</strong> ${text}`;
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

function generateResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Check for specific keywords
    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried') || lowerMessage.includes('nervous')) {
        return getRandomResponse(responses.anxiety);
    } else if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('unhappy') || lowerMessage.includes('down')) {
        return getRandomResponse(responses.sad);
    } else if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed') || lowerMessage.includes('pressure')) {
        return getRandomResponse(responses.stress);
    } else if (lowerMessage.includes('happy') || lowerMessage.includes('good') || lowerMessage.includes('great') || lowerMessage.includes('excellent')) {
        return getRandomResponse(responses.positive);
    } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return getRandomResponse(responses.greetings);
    } else {
        return getRandomResponse(responses.general);
    }
}

function getRandomResponse(responseArray) {
    return responseArray[Math.floor(Math.random() * responseArray.length)];
}

// Voice assistant functionality
let recognition;
let isListening = false;

function toggleVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Speech recognition not supported in this browser.');
        return;
    }

    if (!recognition) {
        recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chatInput').value = transcript;
            sendMessage();
        };

        recognition.onend = function() {
            isListening = false;
            updateVoiceButton();
        };

        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            isListening = false;
            updateVoiceButton();
        };
    }

    if (isListening) {
        recognition.stop();
    } else {
        recognition.start();
        isListening = true;
        updateVoiceButton();
    }
}

function updateVoiceButton() {
    const btn = document.getElementById('voiceBtn');
    if (isListening) {
        btn.innerHTML = '<i class="fas fa-stop"></i>';
        btn.title = 'Stop Voice Input';
        btn.classList.add('btn-danger');
        btn.classList.remove('btn-secondary');
    } else {
        btn.innerHTML = '<i class="fas fa-microphone"></i>';
        btn.title = 'Voice Input';
        btn.classList.add('btn-secondary');
        btn.classList.remove('btn-danger');
    }
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        console.log('Speaking: ' + text);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;

        // Ensure voices are loaded before speaking
        const voices = speechSynthesis.getVoices();
        if (voices.length > 0) {
            speechSynthesis.speak(utterance);
        } else {
            speechSynthesis.onvoiceschanged = function() {
                speechSynthesis.speak(utterance);
            };
        }
    } else {
        console.log('Speech synthesis not supported in this browser.');
        alert('Voice output is not supported in this browser. Please try a different browser like Chrome or Firefox.');
    }
}
