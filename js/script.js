

document.addEventListener("DOMContentLoaded", () => {


    const appContainer   = document.getElementById("appContainer");
    const dynamicBg      = document.getElementById("dynamic-bg");
    const featureScreen  = document.getElementById("featureScreen");
    const featureContent = document.getElementById("featureContent");
    const backButton     = document.getElementById("backButton");
    const launcher       = document.getElementById("launcher");
    const hero           = document.getElementById("hero");
    const featureCards   = document.querySelectorAll(".feature-card");
    const themeToggle    = document.getElementById("themeToggle");
    const themeIcon      = document.getElementById("themeIcon");
    const themeLabel     = document.getElementById("themeLabel");

    // Dock elements
    const dockGreeting     = document.getElementById("dockGreeting");
    const dockTime         = document.getElementById("dockTime");
    const dockDate         = document.getElementById("dockDate");
    const dockWeatherIcon  = document.getElementById("dockWeatherIcon");
    const dockWeatherText  = document.getElementById("dockWeatherText");

    // State
    let currentFeature = null;

    // ============================================================
    // THEME SWITCH (Light/Dark) — localStorage persistence
    // ============================================================
    function applyTheme(theme) {
        if (theme === "light") {
            document.body.classList.add("light");
            themeIcon.className = "fas fa-moon";
            themeLabel.textContent = "Dark Mode";
        } else {
            document.body.classList.remove("light");
            themeIcon.className = "fas fa-sun";
            themeLabel.textContent = "Light Mode";
        }
    }

    function toggleTheme() {
        const isLight = document.body.classList.contains("light");
        const newTheme = isLight ? "dark" : "light";
        localStorage.setItem("ph_theme", newTheme);
        applyTheme(newTheme);
    }

    // Apply saved theme immediately to avoid flash
    applyTheme(localStorage.getItem("ph_theme") || "dark");
    themeToggle.addEventListener("click", toggleTheme);


    function loadData(key, fallback) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            // Storage full or unavailable — fail silently
        }
    }


    function updateClock() {
        const now = new Date();

        // Time
        const hours   = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");
        dockTime.textContent = `${hours}:${minutes}:${seconds}`;

        
        const options = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
        dockDate.textContent = now.toLocaleDateString("en-US", options);

        // Greeting based on time
        const hour = now.getHours();
        let greeting = "Good Night";
        if (hour >= 5 && hour < 12)  greeting = "Good Morning";
        else if (hour >= 12 && hour < 17) greeting = "Good Afternoon";
        else if (hour >= 17 && hour < 20) greeting = "Good Evening";
        dockGreeting.textContent = `${greeting}, Sam`;

        updateBackground(hour);

     
        updatePlannerHighlight(hour);
    }

    
    updateClock();
    setInterval(updateClock, 1000);

 
    function updateBackground(hour) {
        let timeOfDay = "night";
        if (hour >= 5 && hour < 12)       timeOfDay = "morning";
        else if (hour >= 12 && hour < 17)  timeOfDay = "afternoon";
        else if (hour >= 17 && hour < 20)  timeOfDay = "evening";

        dynamicBg.setAttribute("data-time", timeOfDay);
    }

    function openFeature(featureName) {
        // Guard: prevent double-click or opening same feature twice
        if (currentFeature === featureName) return;
        currentFeature = featureName;

       
        launcher.style.display = "none";
        hero.style.display = "none";

      
        featureScreen.classList.add("active");


        const pages = featureContent.querySelectorAll(".page");
        pages.forEach(page => {
            if (page.dataset.page === featureName) {
                page.classList.add("active");
            } else {
                page.classList.remove("active");
            }
        });

  
        featureScreen.scrollTo({ top: 0, behavior: "smooth" });


        if (featureName === "weather") fetchWeather();
    }

    function closeFeature() {
        currentFeature = null;

        // Hide feature screen
        featureScreen.classList.remove("active");

        // Hide all pages
        const pages = featureContent.querySelectorAll(".page");
        pages.forEach(page => page.classList.remove("active"));

        // Show launcher
        launcher.style.display = "";
        hero.style.display = "";
    }

    // Attach click listeners to each card
    featureCards.forEach(card => {
        card.addEventListener("click", () => {
            const feature = card.getAttribute("data-feature");
            if (feature) openFeature(feature);
        });
    });

    // Back button
    backButton.addEventListener("click", closeFeature);

    // ESC key to go back
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && currentFeature) closeFeature();
    });

    // ============================================================
    // HOVER VIDEOS (Play on enter, pause on leave)
    // ============================================================
    featureCards.forEach(card => {
        const video = card.querySelector("video");
        if (!video) return;

        card.addEventListener("mouseenter", () => {
            video.currentTime = 0;
            video.play().catch(() => {
                // Autoplay blocked — ignore silently
            });
        });

        card.addEventListener("mouseleave", () => {
            video.pause();
            video.currentTime = 0;
        });
    });

    // ============================================================
    // TODO LIST
    // ============================================================
    const todoInput    = document.getElementById("todoInput");
    const todoAddBtn   = document.getElementById("todoAddBtn");
    const todoList     = document.getElementById("todoList");
    const todoFilters  = document.getElementById("todoFilters");
    const todoStats    = document.getElementById("todoStats");

    let todos = loadData("ph_todos", []);
    let todoFilter = "all";

    // Generate unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    // Render all todos
    function renderTodos() {
        // Clear list
        todoList.innerHTML = "";

        // Filter
        let filtered = todos;
        if (todoFilter === "active")       filtered = todos.filter(t => !t.completed);
        if (todoFilter === "completed")    filtered = todos.filter(t => t.completed);
        if (todoFilter === "important")    filtered = todos.filter(t => t.important);

        // Empty state
        if (filtered.length === 0) {
            const emptyMsg = document.createElement("li");
            emptyMsg.classList.add("task-item");
            emptyMsg.style.justifyContent = "center";
            emptyMsg.style.color = "var(--text-muted)";
            emptyMsg.style.fontSize = "0.85rem";
            emptyMsg.textContent = todoFilter === "all"
                ? "No tasks yet. Add one above!"
                : `No ${todoFilter} tasks.`;
            todoList.appendChild(emptyMsg);
        }

        // Create DOM elements for each todo
        filtered.forEach(todo => {
            const li = document.createElement("li");
            li.classList.add("task-item");
            if (todo.completed) li.classList.add("completed");
            if (todo.important) li.classList.add("important");

            // Checkbox
            const checkBtn = document.createElement("button");
            checkBtn.classList.add("task-check");
            if (todo.completed) checkBtn.classList.add("checked");
            checkBtn.innerHTML = todo.completed ? '<i class="fas fa-check"></i>' : "";
            checkBtn.setAttribute("data-action", "toggle");
            checkBtn.setAttribute("data-id", todo.id);

            // Text
            const textSpan = document.createElement("span");
            textSpan.classList.add("task-text");
            textSpan.textContent = todo.text;

            // Important button
            const impBtn = document.createElement("button");
            impBtn.classList.add("task-important-btn");
            if (todo.important) impBtn.classList.add("active");
            impBtn.innerHTML = todo.important
                ? '<i class="fas fa-star"></i>'
                : '<i class="far fa-star"></i>';
            impBtn.setAttribute("data-action", "important");
            impBtn.setAttribute("data-id", todo.id);

            // Delete button
            const delBtn = document.createElement("button");
            delBtn.classList.add("task-delete-btn");
            delBtn.innerHTML = '<i class="fas fa-trash-can"></i>';
            delBtn.setAttribute("data-action", "delete");
            delBtn.setAttribute("data-id", todo.id);

            // Assemble
            li.appendChild(checkBtn);
            li.appendChild(textSpan);
            li.appendChild(impBtn);
            li.appendChild(delBtn);
            todoList.appendChild(li);
        });

        // Update stats
        renderTodoStats();
        saveData("ph_todos", todos);
    }

    function renderTodoStats() {
        todoStats.innerHTML = "";
        const total = todos.length;
        const done = todos.filter(t => t.completed).length;
        const statText = document.createElement("span");
        statText.textContent = `${done} of ${total} tasks completed`;
        todoStats.appendChild(statText);
    }

    function addTodo(text) {
        if (!text.trim()) return;
        todos.push({
            id: generateId(),
            text: text.trim(),
            completed: false,
            important: false,
            createdAt: new Date().toISOString()
        });
        todoInput.value = "";
        renderTodos();
    }

    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        renderTodos();
    }

    function toggleTodo(id) {
        todos = todos.map(t =>
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        renderTodos();
    }

    function toggleImportant(id) {
        todos = todos.map(t =>
            t.id === id ? { ...t, important: !t.important } : t
        );
        renderTodos();
    }

    // Event listeners
    todoAddBtn.addEventListener("click", () => addTodo(todoInput.value));

    todoInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addTodo(todoInput.value);
    });

    // Event delegation — single listener on the <ul>
    todoList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-action]");
        if (!btn) return;

        const id = btn.getAttribute("data-id");
        const action = btn.getAttribute("data-action");

        if (action === "toggle")    toggleTodo(id);
        if (action === "important") toggleImportant(id);
        if (action === "delete")    deleteTodo(id);
    });

    todoFilters.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;

        // Update active state
        todoFilters.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        todoFilter = btn.getAttribute("data-filter");
        renderTodos();
    });

    // Initial render
    renderTodos();

    // ============================================================
    // DAILY PLANNER (6 AM → 11 PM, editable, localStorage)
    // ============================================================
    const plannerContainer = document.getElementById("plannerContainer");
    let plannerData = loadData("ph_planner", {});

    function renderPlanner() {
        plannerContainer.innerHTML = "";

        const startHour = 6;
        const endHour = 23;

        for (let h = startHour; h <= endHour; h++) {
            // Slot container
            const slot = document.createElement("div");
            slot.classList.add("planner-slot");
            slot.setAttribute("data-hour", h);

            // Time label
            const timeLabel = document.createElement("div");
            timeLabel.classList.add("planner-time");
            const displayHour = h > 12 ? h - 12 : h;
            const period = h >= 12 ? "PM" : "AM";
            timeLabel.textContent = `${displayHour}:00 ${period}`;

            // Task input
            const taskInput = document.createElement("input");
            taskInput.classList.add("planner-task");
            taskInput.type = "text";
            taskInput.placeholder = "Plan this hour...";
            taskInput.value = plannerData[h] || "";

            // Save on input
            taskInput.addEventListener("input", () => {
                plannerData[h] = taskInput.value;
                saveData("ph_planner", plannerData);
            });

            slot.appendChild(timeLabel);
            slot.appendChild(taskInput);
            plannerContainer.appendChild(slot);
        }
    }

    function updatePlannerHighlight(currentHour) {
        if (currentFeature !== "planner") return;
        const slots = plannerContainer.querySelectorAll(".planner-slot");
        slots.forEach(slot => {
            const h = parseInt(slot.getAttribute("data-hour"), 10);
            if (h === currentHour) {
                slot.classList.add("current-hour");
            } else {
                slot.classList.remove("current-hour");
            }
        });
    }

    // Initial render
    renderPlanner();

    // ============================================================
    // DAILY GOALS (add, complete, delete, progress indicator)
    // ============================================================
    const goalInput     = document.getElementById("goalInput");
    const goalAddBtn    = document.getElementById("goalAddBtn");
    const goalList      = document.getElementById("goalList");
    const goalProgressFill  = document.getElementById("goalsProgressFill");
    const goalProgressText  = document.getElementById("goalsProgressText");

    let goals = loadData("ph_goals", []);

    function renderGoals() {
        goalList.innerHTML = "";

        // Empty state
        if (goals.length === 0) {
            const emptyMsg = document.createElement("li");
            emptyMsg.classList.add("goal-item");
            emptyMsg.style.justifyContent = "center";
            emptyMsg.style.color = "var(--text-muted)";
            emptyMsg.style.fontSize = "0.85rem";
            emptyMsg.textContent = "No goals yet. Set your first goal!";
            goalList.appendChild(emptyMsg);
        }

        goals.forEach(goal => {
            const li = document.createElement("li");
            li.classList.add("goal-item");
            if (goal.completed) li.classList.add("completed");

            // Checkbox
            const checkBtn = document.createElement("button");
            checkBtn.classList.add("goal-check");
            if (goal.completed) checkBtn.classList.add("checked");
            checkBtn.innerHTML = goal.completed ? '<i class="fas fa-check"></i>' : "";
            checkBtn.setAttribute("data-action", "toggle");
            checkBtn.setAttribute("data-id", goal.id);

            // Text
            const textSpan = document.createElement("span");
            textSpan.classList.add("goal-text");
            textSpan.textContent = goal.text;

            // Delete button
            const delBtn = document.createElement("button");
            delBtn.classList.add("btn-danger");
            delBtn.innerHTML = '<i class="fas fa-trash-can"></i>';
            delBtn.setAttribute("data-action", "delete");
            delBtn.setAttribute("data-id", goal.id);

            li.appendChild(checkBtn);
            li.appendChild(textSpan);
            li.appendChild(delBtn);
            goalList.appendChild(li);
        });

        updateGoalProgress();
        saveData("ph_goals", goals);
    }

    function updateGoalProgress() {
        const total = goals.length;
        const done = goals.filter(g => g.completed).length;
        const pct = total > 0 ? (done / total) * 100 : 0;

        goalProgressFill.style.width = pct + "%";
        goalProgressText.textContent = `${done} / ${total} Completed`;
    }

    function addGoal(text) {
        if (!text.trim()) return;
        goals.push({
            id: generateId(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        });
        goalInput.value = "";
        renderGoals();
    }

    function deleteGoal(id) {
        goals = goals.filter(g => g.id !== id);
        renderGoals();
    }

    function toggleGoal(id) {
        goals = goals.map(g =>
            g.id === id ? { ...g, completed: !g.completed } : g
        );
        renderGoals();
    }

    goalAddBtn.addEventListener("click", () => addGoal(goalInput.value));

    goalInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addGoal(goalInput.value);
    });

    // Event delegation — single listener on the <ul>
    goalList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-action]");
        if (!btn) return;

        const id = btn.getAttribute("data-id");
        const action = btn.getAttribute("data-action");

        if (action === "toggle") toggleGoal(id);
        if (action === "delete") deleteGoal(id);
    });

    // Initial render
    renderGoals();

    // ============================================================
    // POMODORO TIMER (25 min, start/pause/reset, setInterval)
    // ============================================================
    const pomodoroTimer    = document.getElementById("pomodoroTimer");
    const pomodoroLabel    = document.getElementById("pomodoroLabel");
    const pomodoroRing     = document.getElementById("pomodoroRing");
    const pomodoroStartBtn = document.getElementById("pomodoroStart");
    const pomodoroPauseBtn = document.getElementById("pomodoroPause");
    const pomodoroResetBtn = document.getElementById("pomodoroReset");
    const pomodoroSessionCount = document.getElementById("pomodoroSessionCount");

    const POMODORO_DURATION = 25 * 60; // 25 minutes in seconds
    let pomodoroRemaining = POMODORO_DURATION;
    let pomodoroInterval  = null;
    let pomodoroSessions  = loadData("ph_pomodoro_sessions", 0);

    function formatTime(totalSeconds) {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function updatePomodoroDisplay() {
        pomodoroTimer.textContent = formatTime(pomodoroRemaining);
    }

    function pomodoroTick() {
        if (pomodoroRemaining <= 0) {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;

            // Session complete
            pomodoroSessions++;
            saveData("ph_pomodoro_sessions", pomodoroSessions);
            pomodoroSessionCount.textContent = pomodoroSessions;

            // Visual feedback
            pomodoroRing.classList.remove("running");
            pomodoroRing.classList.add("finished");
            pomodoroLabel.textContent = "Session Complete!";

            pomodoroStartBtn.disabled = false;
            pomodoroPauseBtn.disabled = true;

            // Notify the user (doc requirement: sound/alert/message)
            alert("Pomodoro session complete! Great focus. Time for a break.");

            // Reset display
            pomodoroTimer.textContent = "00:00";
            return;
        }

        pomodoroRemaining--;
        updatePomodoroDisplay();
    }

    function startPomodoro() {
        if (pomodoroInterval) return;

        pomodoroRing.classList.add("running");
        pomodoroRing.classList.remove("finished");
        pomodoroLabel.textContent = "Focusing...";
        pomodoroStartBtn.disabled = true;
        pomodoroPauseBtn.disabled = false;

        pomodoroInterval = setInterval(pomodoroTick, 1000);
    }

    function pausePomodoro() {
        if (!pomodoroInterval) return;

        clearInterval(pomodoroInterval);
        pomodoroInterval = null;

        pomodoroRing.classList.remove("running");
        pomodoroLabel.textContent = "Paused";
        pomodoroStartBtn.disabled = false;
        pomodoroPauseBtn.disabled = true;
    }

    function resetPomodoro() {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;

        pomodoroRemaining = POMODORO_DURATION;
        updatePomodoroDisplay();

        pomodoroRing.classList.remove("running", "finished");
        pomodoroLabel.textContent = "Ready to focus";
        pomodoroStartBtn.disabled = false;
        pomodoroPauseBtn.disabled = true;
    }

    pomodoroStartBtn.addEventListener("click", startPomodoro);
    pomodoroPauseBtn.addEventListener("click", pausePomodoro);
    pomodoroResetBtn.addEventListener("click", resetPomodoro);

    // Init display
    updatePomodoroDisplay();
    pomodoroSessionCount.textContent = pomodoroSessions;

    // ============================================================
    // MOTIVATION QUOTES (Fetch API)
    // ============================================================
    const quoteText   = document.getElementById("quoteText");
    const quoteAuthor = document.getElementById("quoteAuthor");
    const quoteBtn    = document.getElementById("quoteBtn");

    async function fetchQuote() {
        // Show loading state
        quoteText.innerHTML = "";
        quoteText.classList.add("quote-loading");
        quoteText.textContent = "Loading inspiration...";
        quoteAuthor.textContent = "";
        quoteBtn.disabled = true;

        try {
            const response = await fetch("https://api.quotable.io/random?minLength=80&maxLength=250");

            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();

            // Build quote DOM elements
            quoteText.classList.remove("quote-loading");
            quoteText.textContent = data.content;
            quoteAuthor.textContent = `— ${data.author}`;
        } catch (error) {
            // Fallback quotes if API fails
            const fallbackQuotes = [
                { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
                { content: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
                { content: "Stay hungry, stay foolish.", author: "Stewart Brand" },
                { content: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
                { content: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
                { content: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" },
                { content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
                { content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
                { content: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
                { content: "Your limitation—it's only your imagination.", author: "Unknown" }
            ];

            const random = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
            quoteText.classList.remove("quote-loading");
            quoteText.textContent = random.content;
            quoteAuthor.textContent = `— ${random.author}`;
        } finally {
            quoteBtn.disabled = false;
        }
    }

    quoteBtn.addEventListener("click", fetchQuote);


    const weatherLoading = document.getElementById("weatherLoading");
    const weatherMain    = document.getElementById("weatherMain");
    const weatherError   = document.getElementById("weatherError");
    const weatherErrorMsg = document.getElementById("weatherErrorMsg");
    const weatherCity    = document.getElementById("weatherCity");
    const weatherTemp    = document.getElementById("weatherTemp");
    const weatherCondition = document.getElementById("weatherCondition");
    const weatherHumidity  = document.getElementById("weatherHumidity");
    const weatherWind      = document.getElementById("weatherWind");
    const weatherFeelsLike = document.getElementById("weatherFeelsLike");

    
    const WMO_CODES = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Rime Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",
        56: "Freezing Drizzle",
        57: "Dense Freezing Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        66: "Freezing Rain",
        67: "Heavy Freezing Rain",
        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        77: "Snow Grains",
        80: "Slight Showers",
        81: "Moderate Showers",
        82: "Violent Showers",
        85: "Slight Snow Showers",
        86: "Heavy Snow Showers",
        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Thunderstorm with Heavy Hail"
    };

    function getWeatherEmoji(code) {
        if (code === 0 || code === 1) return "\u2600\uFE0F";
        if (code === 2 || code === 3) return "\u2601\uFE0F";
        if (code >= 45 && code <= 48) return "\uD83C\uDF2B\uFE0F";
        if (code >= 51 && code <= 67) return "\uD83C\uDF27\uFE0F";
        if (code >= 71 && code <= 77) return "\u2744\uFE0F";
        if (code >= 80 && code <= 82) return "\uD83C\uDF26\uFE0F";
        if (code >= 85 && code <= 86) return "\uD83C\uDF28\uFE0F";
        if (code >= 95) return "\u26C8\uFE0F";
        return "\uD83C\uDF24\uFE0F";
    }

    async function fetchWeather() {
        // Show loading
        weatherLoading.style.display = "";
        weatherMain.style.display = "none";
        weatherError.style.display = "none";

        try {
            // Step 1: Get user's coordinates via IP geolocation
            const geoRes = await fetch("https://ipapi.co/json/");
            if (!geoRes.ok) throw new Error("Geolocation failed");

            const geoData = await geoRes.json();
            const lat = geoData.latitude;
            const lon = geoData.longitude;
            const cityName = geoData.city || "Unknown Location";

            const weatherRes = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
                `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
                `&timezone=auto`
            );

            if (!weatherRes.ok) throw new Error("Weather fetch failed");

            const weatherData = await weatherRes.json();
            const current = weatherData.current;

            
            weatherCity.textContent = cityName;
            weatherTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
            weatherCondition.textContent = `${getWeatherEmoji(current.weather_code)} ${WMO_CODES[current.weather_code] || "Unknown"}`;
            weatherHumidity.textContent = `${current.relative_humidity_2m}%`;
            weatherWind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
            weatherFeelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;

            // Also update dock weather
            dockWeatherText.textContent = `${cityName} ${Math.round(current.temperature_2m)}°C`;
            dockWeatherIcon.innerHTML = `<span>${getWeatherEmoji(current.weather_code)}</span>`;

            // Show main, hide loading
            weatherLoading.style.display = "none";
            weatherMain.style.display = "";
        } catch (error) {
            
            weatherLoading.style.display = "none";
            weatherError.style.display = "";
            weatherErrorMsg.textContent = `Unable to fetch weather data. ${error.message}`;

        
            dockWeatherText.textContent = "Weather unavailable";
        }
    }


    fetchWeather();


    console.log("Productivity Hub initialized.");

});
