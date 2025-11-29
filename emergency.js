// Emergency contacts and crisis resources functionality

document.addEventListener('DOMContentLoaded', function() {
    loadEmergencyContacts();
    loadSafetyPlan();

    document.getElementById('emergencyContactForm').addEventListener('submit', addEmergencyContact);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
});

function addEmergencyContact(e) {
    e.preventDefault();

    const contact = {
        id: Date.now(),
        name: document.getElementById('contactName').value.trim(),
        relationship: document.getElementById('contactRelationship').value,
        phone: document.getElementById('contactPhone').value.trim(),
        email: document.getElementById('contactEmail').value.trim(),
        notes: document.getElementById('contactNotes').value.trim(),
        createdDate: new Date().toISOString()
    };

    const contacts = getUserData('emergencyContacts') || [];
    contacts.push(contact);
    setUserData('emergencyContacts', contacts);

    // Reset form
    document.getElementById('emergencyContactForm').reset();

    loadEmergencyContacts();
    showNotification('Emergency contact added!', 'success');
}

function loadEmergencyContacts() {
    const contacts = getUserData('emergencyContacts') || [];
    const container = document.getElementById('emergencyContactsList');

    if (contacts.length === 0) {
        container.innerHTML = '<p class="text-muted">No emergency contacts added yet. Add your first contact above!</p>';
        return;
    }

    container.innerHTML = '';
    contacts.forEach(contact => {
        const contactCard = document.createElement('div');
        contactCard.className = 'contact-card p-3 mb-3 border rounded';

        const relationshipEmoji = getRelationshipEmoji(contact.relationship);

        contactCard.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h5>${relationshipEmoji} ${contact.name}</h5>
                    <p class="mb-1"><strong>Phone:</strong> <a href="tel:${contact.phone}">${contact.phone}</a></p>
                    ${contact.email ? `<p class="mb-1"><strong>Email:</strong> <a href="mailto:${contact.email}">${contact.email}</a></p>` : ''}
                    ${contact.notes ? `<p class="mb-1"><strong>Notes:</strong> ${contact.notes}</p>` : ''}
                    <small class="text-muted">Added: ${new Date(contact.createdDate).toLocaleDateString()}</small>
                </div>
                <div class="btn-group-vertical">
                    <button class="btn btn-sm btn-outline-success" onclick="callContact('${contact.phone}')">📞 Call</button>
                    <button class="btn btn-sm btn-outline-primary" onclick="textContact('${contact.phone}')">💬 Text</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteContact(${contact.id})">🗑️ Delete</button>
                </div>
            </div>
        `;

        container.appendChild(contactCard);
    });
}

function getRelationshipEmoji(relationship) {
    const emojis = {
        'family': '👨‍👩‍👧‍👦',
        'friend': '👫',
        'therapist': '👩‍⚕️',
        'doctor': '👨‍⚕️',
        'other': '👤'
    };
    return emojis[relationship] || '👤';
}

function callContact(phone) {
    window.location.href = `tel:${phone}`;
}

function textContact(phone) {
    window.location.href = `sms:${phone}`;
}

function deleteContact(contactId) {
    if (confirm('Delete this emergency contact?')) {
        const contacts = getUserData('emergencyContacts') || [];
        const filteredContacts = contacts.filter(contact => contact.id !== contactId);
        setUserData('emergencyContacts', filteredContacts);
        loadEmergencyContacts();
        showNotification('Contact deleted.', 'warning');
    }
}

function callEmergency() {
    if (confirm('Call emergency services (911)?')) {
        window.location.href = 'tel:911';
    }
}

function callCrisisLine() {
    // US Crisis Line
    if (confirm('Call 988 Suicide & Crisis Lifeline?')) {
        window.location.href = 'tel:988';
    }
}

function textCrisisLine() {
    // Crisis Text Line
    if (confirm('Text "HOME" to 741741 for Crisis Text Line?')) {
        window.location.href = 'sms:741741&body=HOME';
    }
}

function findNearbyHelp() {
    // This would ideally use geolocation API and a mental health services database
    // For now, we'll show a notification with general advice
    showNotification('Opening mental health resources directory...', 'info');
    window.open('https://www.samhsa.gov/find-help/national-helpline', '_blank');
}

function saveSafetyPlan() {
    const safetyPlan = document.getElementById('safetyPlan').value.trim();
    setUserData('safetyPlan', safetyPlan);
    showNotification('Safety plan saved!', 'success');
}

function loadSafetyPlan() {
    const safetyPlan = getUserData('safetyPlan') || '';
    document.getElementById('safetyPlan').value = safetyPlan;
}

function viewSafetyPlan() {
    const safetyPlan = getUserData('safetyPlan') || 'No safety plan saved yet.';
    alert(`Your Safety Plan:\n\n${safetyPlan}`);
}

function showCrisisInfo(country) {
    const crisisInfo = {
        'us': {
            title: '🇺🇸 United States',
            lines: [
                '988 Suicide & Crisis Lifeline: 988 (24/7)',
                'Crisis Text Line: Text HOME to 741741 (24/7)',
                'National Domestic Violence Hotline: 1-800-799-7233',
                'Veterans Crisis Line: 988 then press 1'
            ]
        },
        'uk': {
            title: '🇬🇧 United Kingdom',
            lines: [
                'Samaritans: 116 123 (24/7)',
                'Shout: Text SHOUT to 85258 (24/7)',
                'NHS 111: 111 (Medical emergencies)'
            ]
        },
        'ca': {
            title: '🇨🇦 Canada',
            lines: [
                'Canada Suicide Prevention Service: 988 (24/7)',
                'Crisis Text Line: Text HOME to 686868 (English) or PARLER to 686868 (French)',
                'Kids Help Phone: 1-800-668-6868'
            ]
        },
        'au': {
            title: '🇦🇺 Australia',
            lines: [
                'Lifeline: 13 11 14 (24/7)',
                'Suicide Call Back Service: 1300 659 467',
                'Kids Helpline: 1800 55 1800'
            ]
        },
        'in': {
            title: '🇮🇳 India',
            lines: [
                'AASRA: 9820466726 (24/7)',
                'Sneha India Foundation: 044-24640050',
                'Vandrevala Foundation: 1860 266 2345'
            ]
        }
    };

    const info = crisisInfo[country];
    if (info) {
        const modal = new bootstrap.Modal(document.getElementById('crisisModal'));
        const content = document.getElementById('crisisInfo');

        content.innerHTML = `
            <h5>${info.title}</h5>
            <ul>
                ${info.lines.map(line => `<li>${line}</li>`).join('')}
            </ul>
            <p><strong>Remember:</strong> If you're in immediate danger, call emergency services first.</p>
        `;

        modal.show();
    }
}

function showMoreCrisisLines() {
    const additionalLines = [
        '🇩🇪 Germany: Telefonseelsorge (0800 111 0 111)',
        '🇫🇷 France: Suicide Écoute (01 45 39 40 00)',
        '🇯🇵 Japan: TELL Lifeline (03-5774-0992)',
        '🇧🇷 Brazil: CVV (188)',
        '🇲🇽 Mexico: Línea de la Vida (55 5093 0000)',
        '🇿🇦 South Africa: SADAG (021 689 9535)',
        '🇳🇿 New Zealand: 1737 (Need to talk?)'
    ];

    const modal = new bootstrap.Modal(document.getElementById('crisisModal'));
    const content = document.getElementById('crisisInfo');

    content.innerHTML = `
        <h5>🌍 Additional International Crisis Lines</h5>
        <ul>
            ${additionalLines.map(line => `<li>${line}</li>`).join('')}
        </ul>
        <p><strong>Note:</strong> This is not an exhaustive list. Search for local crisis resources in your area.</p>
    `;

    modal.show();
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
}
