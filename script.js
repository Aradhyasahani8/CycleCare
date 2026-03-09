// Global State
let currentUser = null;
let darkMode = false;

// DOM Elements
const themeToggleBtn = document.getElementById('theme-toggle');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const navLinksContainer = document.getElementById('nav-links');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check local storage for theme
    const savedTheme = localStorage.getItem('cyclecare-theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        darkMode = true;
    }
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('cyclecare-user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateNavForAuth();
        navigate('dashboard-view');
        updateDashboardInfo();
    } else {
        updateNavForAuth();
    }
});

// View Navigation
function navigate(viewId) {
    // Prevent unauthenticated users from accessing protected views
    const protectedViews = ['dashboard-view', 'tracker-view', 'pcos-analyzer-view', 'diet-planner-view', 'mood-hub-view', 'analytics-view'];
    if (protectedViews.includes(viewId) && !currentUser) {
        alert("Please login first to view this page.");
        viewId = 'login-view';
    }

    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active-view');
    });
    
    // Show requested view
    const targetView = document.getElementById(viewId);
    if(targetView) {
        targetView.classList.add('active-view');
        window.scrollTo(0, 0); // scroll to top
    }
}

// Theme Toggle
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    darkMode = !darkMode;
    
    if (darkMode) {
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        localStorage.setItem('cyclecare-theme', 'dark');
    } else {
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        localStorage.setItem('cyclecare-theme', 'light');
    }
});

// Mock Authentication - Login
if(loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        // Simple mock login validation
        if (email && password.length >= 6) {
            currentUser = {
                name: email.split('@')[0], // Mock name from email
                email: email
            };
            localStorage.setItem('cyclecare-user', JSON.stringify(currentUser));
            updateNavForAuth();
            updateDashboardInfo();
            navigate('dashboard-view');
            loginForm.reset();
        } else {
            alert('Please enter a valid email and password (min 6 chars).');
        }
    });
}

// Mock Authentication - Signup
if(signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        
        if (name && email && password.length >= 6) {
            currentUser = {
                name: name,
                email: email
            };
            localStorage.setItem('cyclecare-user', JSON.stringify(currentUser));
            updateNavForAuth();
            updateDashboardInfo();
            navigate('dashboard-view');
            signupForm.reset();
        } else {
            alert('Please fill out all required fields properly.');
        }
    });
}

// Logout
function logout() {
    currentUser = null;
    localStorage.removeItem('cyclecare-user');
    updateNavForAuth();
    navigate('login-view');
}

// Update UI based on User state
function updateNavForAuth() {
    if (currentUser) {
        navLinksContainer.innerHTML = `
            <a href="#" onclick="navigate('dashboard-view')">Dashboard</a>
            <a href="#" onclick="logout()">Logout</a>
            <button class="nav-btn theme-toggle" id="theme-toggle-auth" aria-label="Toggle Dark Mode">
                <i class="fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'}"></i>
            </button>
        `;
        // Re-attach listener
        document.getElementById('theme-toggle-auth').addEventListener('click', function() {
            themeToggleBtn.click(); // Re-use main toggle logic via click simulation
            this.innerHTML = `<i class="fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'}"></i>`;
        });
    } else {
        navLinksContainer.innerHTML = `
            <a href="#" onclick="navigate('login-view')">Login</a>
            <button class="nav-btn theme-toggle" id="theme-toggle-unauth" aria-label="Toggle Dark Mode">
                <i class="fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'}"></i>
            </button>
        `;
        // Re-attach listener
        document.getElementById('theme-toggle-unauth').addEventListener('click', function() {
            themeToggleBtn.click(); 
            this.innerHTML = `<i class="fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'}"></i>`;
        });
    }
}

function updateDashboardInfo() {
    if(currentUser) {
        const nameDisplay = document.getElementById('user-display-name');
        if(nameDisplay) nameDisplay.textContent = currentUser.name;
    }
}

// --- Cycle Tracker Logic ---
const painSlider = document.getElementById('pain-level');
const painDisplay = document.getElementById('pain-display');

if (painSlider && painDisplay) {
    painSlider.addEventListener('input', (e) => {
        painDisplay.textContent = e.target.value;
    });
}

function savePeriodLog() {
    const startDate = document.getElementById('period-start').value;
    const endDate = document.getElementById('period-end').value;
    
    if(!startDate || !endDate) {
        alert("Please select both start and end dates.");
        return;
    }
    
    alert("Period log saved successfully! Your dashboard will be updated.");
    navigate('dashboard-view');
    // In a real app, this would save to a database and recalculate predictions.
}

// --- PCOS Analyzer Logic ---
const pcosForm = document.getElementById('pcos-form');
const pcosResult = document.getElementById('pcos-result');
const riskLevelEl = document.getElementById('risk-level');
const riskDescEl = document.getElementById('risk-desc');

if (pcosForm) {
    pcosForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let score = 0;
        const formData = new FormData(pcosForm);
        
        for (let value of formData.values()) {
            score += parseInt(value);
        }
        
        let riskLevel = "";
        let riskDesc = "";
        let color = "";
        
        if (score <= 4) {
            riskLevel = "Low Risk";
            riskDesc = "Your symptoms do not strongly indicate PCOS. However, maintain a healthy lifestyle and consult a doctor if you have concerns.";
            color = "var(--soft-lavender)"; // Greenish
        } else if (score <= 8) {
            riskLevel = "Moderate Risk";
            riskDesc = "You are exhibiting some symptoms commonly associated with PCOS. It is recommended to monitor these symptoms.";
            color = "#FFF3CD"; // Yellowish
        } else {
            riskLevel = "High Risk";
            riskDesc = "Your symptoms strongly align with PCOS indicators. We highly recommend consulting a gynecologist or endocrinologist for a proper professional evaluation.";
            color = "var(--primary-pink)"; // Reddish/Pink
        }
        
        riskLevelEl.textContent = `Risk Level: ${riskLevel}`;
        riskDescEl.textContent = riskDesc;
        pcosResult.style.backgroundColor = color;
        
        if(score > 8) {
             riskLevelEl.style.color = "white";
             riskDescEl.style.color = "white";
        } else {
             riskLevelEl.style.color = "var(--text-main)";
             riskDescEl.style.color = "var(--text-main)";
        }
        
        pcosResult.classList.remove('hidden');
    });
}

// --- Diet Planner Logic ---
function addFood(listId) {
    const list = document.getElementById(listId);
    const item = prompt("Enter food item:");
    if (item && item.trim() !== "") {
        const li = document.createElement('li');
        li.textContent = item;
        
        // Add a delete button to the new item
        const delBtn = document.createElement('i');
        delBtn.className = "fa-solid fa-xmark";
        delBtn.style.float = "right";
        delBtn.style.cursor = "pointer";
        delBtn.style.color = "#ccc";
        delBtn.onclick = function() { li.remove(); };
        
        li.appendChild(delBtn);
        list.appendChild(li);
    }
}

// Allow deleting initial items
document.querySelectorAll('.meal-section li').forEach(li => {
    const delBtn = document.createElement('i');
    delBtn.className = "fa-solid fa-xmark";
    delBtn.style.float = "right";
    delBtn.style.cursor = "pointer";
    delBtn.style.color = "#ccc";
    delBtn.onclick = function() { li.remove(); };
    li.appendChild(delBtn);
});

// Water Tracker
let waterCount = 2; // Initial mock count
const countDisplay = document.getElementById('water-count');

function toggleWater(glassElement) {
    if (glassElement.classList.contains('glass-active')) {
        glassElement.classList.remove('glass-active');
        waterCount--;
    } else {
        glassElement.classList.add('glass-active');
        waterCount++;
    }
    countDisplay.textContent = waterCount;
}

// --- Mood & Wellness Hub Logic ---
let selectedMood = null;
const emojis = document.querySelectorAll('.emoji-btn');
const stressSlider = document.getElementById('stress-level');
const stressDisplay = document.getElementById('stress-display');
const selfCareBox = document.getElementById('self-care-box');
const affirmationText = document.getElementById('affirmation-text');
const activityText = document.getElementById('activity-text');

function selectMood(mood) {
    selectedMood = mood;
    emojis.forEach(btn => btn.classList.remove('emoji-selected'));
    // Find the clicked element and add class (simplistic approach)
    event.currentTarget.classList.add('emoji-selected');
}

if (stressSlider && stressDisplay) {
    stressSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        if (val === 1) stressDisplay.textContent = "Low";
        else if (val === 2) stressDisplay.textContent = "Moderate";
        else stressDisplay.textContent = "High";
    });
}

const affirmations = {
    happy: "Your energy is contagious. Keep shining!",
    sad: "It's okay to not be okay. Give yourself grace today.",
    irritated: "Take a deep breath. You are in control of your peace.",
    tired: "Rest is productive. Listen to your body.",
    energetic: "Channel this power into something you love doing!",
    anxious: "You are safe, and this feeling will pass. Breathe."
};

const activities = {
    1: "Go for a light 15-minute walk outside.",
    2: "Try a 10-minute guided meditation or listen to calming music.",
    3: "Do a 5-minute deep breathing exercise (4-7-8 method), and take a break from screens."
};

function getSelfCareTip() {
    if (!selectedMood) {
        alert("Please select a mood first!");
        return;
    }
    
    const stressVal = stressSlider.value;
    
    affirmationText.textContent = `"${affirmations[selectedMood]}"`;
    activityText.textContent = activities[stressVal];
    
    selfCareBox.classList.remove('hidden');
    
    // Auto-scroll slightly
    selfCareBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// --- Analytics Dashboard Logic (Chart.js) ---
let cycleChartInstance = null;
let symptomChartInstance = null;

function renderCharts() {
    const cycleChartCtx = document.getElementById('cycleChart');
    const symptomChartCtx = document.getElementById('symptomChart');
    
    if(!cycleChartCtx || !symptomChartCtx) return;
    
    // Destroy old instances if they exist (for re-rendering on theme change or data update)
    if(cycleChartInstance) cycleChartInstance.destroy();
    if(symptomChartInstance) symptomChartInstance.destroy();

    // Chart Options adjusted for dark mode
    const textColor = document.body.classList.contains('dark-mode') ? '#F0F0F0' : '#4A4A4A';
    const gridColor = document.body.classList.contains('dark-mode') ? '#444' : '#eee';

    // Mock Cycle Data
    cycleChartInstance = new Chart(cycleChartCtx, {
        type: 'line',
        data: {
            labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
            datasets: [{
                label: 'Cycle Length (Days)',
                data: [29, 28, 30, 27, 28, 29],
                borderColor: '#FFB7B2', // primary-pink
                backgroundColor: 'rgba(255, 183, 178, 0.2)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: textColor } }
            },
            scales: {
                y: {
                    min: 20, max: 40,
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                },
                x: {
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                }
            }
        }
    });

    // Mock Symptom Data
    symptomChartInstance = new Chart(symptomChartCtx, {
        type: 'bar',
        data: {
            labels: ['Cramps', 'Bloating', 'Acne', 'Headache', 'Fatigue'],
            datasets: [{
                label: 'Days Experienced',
                data: [5, 3, 2, 1, 4],
                backgroundColor: [
                    '#FFB7B2', '#FFDAC1', '#E2F0CB', '#C7CEEA', '#A685D2'
                ],
                borderWidth: 0,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: textColor, stepSize: 1 },
                    grid: { color: gridColor }
                },
                x: {
                    ticks: { color: textColor },
                    grid: { display: false }
                }
            }
        }
    });
}

// Ensure charts are rendered when navigating to analytics
const originalNavigate = navigate;
navigate = function(viewId) {
    originalNavigate(viewId);
    if(viewId === 'analytics-view') {
        renderCharts();
    }
};

// Re-render charts on theme change for accurate text colors
const themeBtnMain = document.getElementById('theme-toggle');
if(themeBtnMain) {
    themeBtnMain.addEventListener('click', () => {
        if(document.getElementById('analytics-view').classList.contains('active-view')) {
            setTimeout(renderCharts, 100); // slight delay to allow body class to update
        }
    });
}
