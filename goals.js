// Goals functionality

let currentGoalId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadGoals();
    updateGoalStats();

    document.getElementById('goalForm').addEventListener('submit', createGoal);
    document.getElementById('progressForm').addEventListener('submit', function(e) {
        e.preventDefault();
        updateGoalProgress();
    });
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
});

function createGoal(e) {
    e.preventDefault();

    const title = document.getElementById('goalTitle').value.trim();
    const description = document.getElementById('goalDescription').value.trim();
    const category = document.getElementById('goalCategory').value;
    const deadline = document.getElementById('goalDeadline').value;
    const target = document.getElementById('goalTarget').value;

    if (!title) {
        alert('Please enter a goal title.');
        return;
    }

    const goal = {
        id: Date.now(),
        title: title,
        description: description,
        category: category,
        deadline: deadline,
        target: target ? parseInt(target) : null,
        currentProgress: 0,
        progressHistory: [],
        status: 'active',
        createdDate: new Date().toISOString(),
        completedDate: null
    };

    const goals = getUserData('goals') || [];
    goals.push(goal);
    setUserData('goals', goals);

    // Reset form
    document.getElementById('goalForm').reset();

    loadGoals();
    updateGoalStats();
    showNotification('Goal created successfully!', 'success');
}

function loadGoals() {
    const goals = getUserData('goals') || [];
    const activeGoals = goals.filter(goal => goal.status === 'active');

    const container = document.getElementById('activeGoalsList');

    if (activeGoals.length === 0) {
        container.innerHTML = '<p class="text-muted">No active goals yet. Create your first goal above!</p>';
        return;
    }

    container.innerHTML = '';
    activeGoals.forEach(goal => {
        const goalCard = document.createElement('div');
        goalCard.className = 'goal-card mb-3 p-3 border rounded';

        const deadlineText = goal.deadline ? `Due: ${new Date(goal.deadline).toLocaleDateString()}` : 'No deadline';
        const progressPercent = goal.target ? Math.round((goal.currentProgress / goal.target) * 100) : 0;
        const categoryEmoji = getCategoryEmoji(goal.category);

        goalCard.innerHTML = `
            <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                    <h5 class="mb-1">${categoryEmoji} ${goal.title}</h5>
                    <small class="text-muted">${goal.category} • ${deadlineText}</small>
                </div>
                <div class="dropdown">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        ⋯
                    </button>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#" onclick="openProgressModal(${goal.id})">Update Progress</a></li>
                        <li><a class="dropdown-item" href="#" onclick="editGoal(${goal.id})">Edit</a></li>
                        <li><a class="dropdown-item text-danger" href="#" onclick="deleteGoal(${goal.id})">Delete</a></li>
                    </ul>
                </div>
            </div>
            ${goal.description ? `<p class="mb-2">${goal.description}</p>` : ''}
            <div class="mb-2">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <small>Progress: ${goal.currentProgress}${goal.target ? `/${goal.target}` : ''}</small>
                    <small>${progressPercent}%</small>
                </div>
                <div class="progress" style="height: 8px;">
                    <div class="progress-bar ${getProgressColor(progressPercent)}" role="progressbar" style="width: ${progressPercent}%"></div>
                </div>
            </div>
            <div class="d-flex justify-content-between">
                <small class="text-muted">Created: ${new Date(goal.createdDate).toLocaleDateString()}</small>
                <button class="btn btn-sm btn-outline-success" onclick="openProgressModal(${goal.id})">Update</button>
            </div>
        `;

        container.appendChild(goalCard);
    });
}

function updateGoalStats() {
    const goals = getUserData('goals') || [];
    const activeGoals = goals.filter(goal => goal.status === 'active');
    const completedGoals = goals.filter(goal => goal.status === 'completed');

    // Active goals count
    document.getElementById('activeGoals').textContent = activeGoals.length;

    // Completed this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const completedThisMonth = completedGoals.filter(goal =>
        goal.completedDate && new Date(goal.completedDate) >= thisMonth
    ).length;
    document.getElementById('completedThisMonth').textContent = completedThisMonth;

    // Success rate
    const totalGoals = goals.length;
    const successRate = totalGoals > 0 ? Math.round((completedGoals.length / totalGoals) * 100) : 0;
    document.getElementById('successRate').textContent = `${successRate}%`;

    // Overall progress
    const totalProgress = activeGoals.reduce((sum, goal) => {
        if (goal.target && goal.target > 0) {
            return sum + (goal.currentProgress / goal.target);
        }
        return sum;
    }, 0);
    const avgProgress = activeGoals.length > 0 ? Math.round((totalProgress / activeGoals.length) * 100) : 0;
    document.getElementById('overallProgress').style.width = `${avgProgress}%`;
}

function getCategoryEmoji(category) {
    const emojis = {
        'health': '🏃',
        'mental': '🧠',
        'social': '👥',
        'career': '💼',
        'personal': '🌱',
        'other': '🎯'
    };
    return emojis[category] || '🎯';
}

function getProgressColor(percent) {
    if (percent >= 80) return 'bg-success';
    if (percent >= 50) return 'bg-warning';
    return 'bg-danger';
}

function openProgressModal(goalId) {
    const goals = getUserData('goals') || [];
    const goal = goals.find(g => g.id === goalId);

    if (goal) {
        currentGoalId = goalId;
        document.getElementById('goalDetails').innerHTML = `
            <h6>${goal.title}</h6>
            <p>${goal.description || 'No description'}</p>
            <p><strong>Current Progress:</strong> ${goal.currentProgress}${goal.target ? `/${goal.target}` : ''}</p>
        `;

        document.getElementById('progressValue').value = goal.currentProgress;
        document.getElementById('progressNote').value = '';
        document.getElementById('markCompleted').checked = false;

        const modal = new bootstrap.Modal(document.getElementById('progressModal'));
        modal.show();
    }
}

function updateGoalProgress() {
    const goals = getUserData('goals') || [];
    const goal = goals.find(g => g.id === currentGoalId);

    if (goal) {
        const newProgress = parseInt(document.getElementById('progressValue').value) || 0;
        const note = document.getElementById('progressNote').value.trim();
        const markCompleted = document.getElementById('markCompleted').checked;

        // Add to progress history
        goal.progressHistory.push({
            date: new Date().toISOString(),
            progress: newProgress,
            note: note
        });

        goal.currentProgress = newProgress;

        if (markCompleted || (goal.target && newProgress >= goal.target)) {
            goal.status = 'completed';
            goal.completedDate = new Date().toISOString();
        }

        setUserData('goals', goals);

        loadGoals();
        updateGoalStats();

        const modal = bootstrap.Modal.getInstance(document.getElementById('progressModal'));
        modal.hide();

        showNotification(markCompleted ? 'Goal completed! 🎉' : 'Progress updated!', 'success');
    }
}

function deleteGoal(goalId) {
    if (confirm('Are you sure you want to delete this goal?')) {
        const goals = getUserData('goals') || [];
        const filteredGoals = goals.filter(goal => goal.id !== goalId);
        setUserData('goals', filteredGoals);
        loadGoals();
        updateGoalStats();
        showNotification('Goal deleted.', 'warning');
    }
}

function editGoal(goalId) {
    // This would open an edit modal - simplified for now
    showNotification('Edit feature coming soon!', 'info');
}

function showCompletedGoals() {
    // This could filter to show only completed goals
    showNotification('Completed goals view coming soon!', 'info');
}

function showOverdueGoals() {
    const goals = getUserData('goals') || [];
    const today = new Date();
    const overdueGoals = goals.filter(goal =>
        goal.status === 'active' &&
        goal.deadline &&
        new Date(goal.deadline) < today
    );

    if (overdueGoals.length > 0) {
        const goalTitles = overdueGoals.map(g => g.title).join(', ');
        showNotification(`Overdue goals: ${goalTitles}`, 'warning');
    } else {
        showNotification('No overdue goals!', 'success');
    }
}

function exportGoals() {
    const goals = getUserData('goals') || [];
    const data = {
        user: getCurrentUser(),
        exportDate: new Date().toISOString(),
        goals: goals
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `goals-${getCurrentUser()}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotification('Goals exported!', 'success');
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
}
