let draggedHabitId = null;

function getOpenTimer(habitId) {
  return state.timerSessions
    .filter(s => s.habitId === habitId && ["running", "paused"].includes(s.status))
    .sort((a, b) => b.startedAt - a.startedAt)[0] || null;
}

function getTimerElapsed(session) {
  if (!session) return 0;

  return session.durationMs +
    (session.status === "running"
      ? Date.now() - session.lastStartedAt
      : 0);
}

function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map(n => String(n).padStart(2, "0"))
    .join(":");
}

function startHabitTimer(habitId) {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit || !habit.timerEnabled) return;

  // Pause any other currently running session.
  const running = state.timerSessions.find(s => s.status === "running");

  if (running && running.habitId !== habitId) {
    pauseHabitTimer(running.habitId);
  }

  let session = getOpenTimer(habitId);

  if (session) {
    if (session.status === "running") return;

    session.status = "running";
    session.lastStartedAt = Date.now();
  } else {
    session = {
      id: "session-" + Date.now(),
      habitId,
      startedAt: Date.now(),
      lastStartedAt: Date.now(),
      durationMs: 0,
      status: "running",
      endedAt: null
    };

    state.timerSessions.push(session);
  }

  saveState();
  renderHabits();
}

function pauseHabitTimer(habitId) {
  const session = getOpenTimer(habitId);
  if (!session || session.status !== "running") return;

  session.durationMs += Date.now() - session.lastStartedAt;
  session.lastStartedAt = null;
  session.status = "paused";

  saveState();
  renderHabits();
}

function finishHabitTimer(habitId) {
  const session = getOpenTimer(habitId);
  if (!session) return;

  session.durationMs = getTimerElapsed(session);
  session.status = "completed";
  session.endedAt = new Date().toISOString();
  session.lastStartedAt = null;

  addActivity(
    `${state.habits.find(h => h.id === habitId)?.name || "Habit"} focus session · ${formatDuration(session.durationMs)}`,
    "◷"
  );

  saveState();
  refreshApp();

  showToast(
    "Focus session saved",
    `Recorded ${formatDuration(session.durationMs)} of focused time.`
  );
}

function updateTimerDisplays() {
  $(".habit-timer-display").each(function () {
    const habitId = $(this).data("habit-id");
    const session = getOpenTimer(habitId);

    $(this).text(session ? formatDuration(getTimerElapsed(session)) : "00:00:00");
  });
}

setInterval(updateTimerDisplays, 1000);

function renderDashboard() {
  const habits = [...state.habits].sort((a, b) => a.order - b.order);
  const today = habits.filter(h => isCompletedToday(h));
  const pending = habits.filter(h => !isCompletedToday(h));
  const shown = [...pending, ...today].slice(0, 5);

  $("#dashboardHabits").html(shown.map(h => `
    <div class="habit-row ${isCompletedToday(h) ? "done" : ""}">
      <input class="habit-check dashboard-complete" type="checkbox"
        data-id="${h.id}" ${isCompletedToday(h) ? "checked" : ""}
        aria-label="Complete ${escapeHtml(h.name)}">

      <div>
        <div class="habit-name">${escapeHtml(h.name)}</div>
        <div class="habit-meta">${escapeHtml(h.category)}</div>
      </div>

      <span class="habit-xp">+${h.reward} XP</span>
    </div>
  `).join(""));

  $("#emptyDashboard").toggleClass("d-none", shown.length > 0);

  const next = getNextStar();

  if (next) {
    const previous = next.required - next.c.threshold;
    const progress = state.xp - previous;

    $("#nextStarName").text(`${next.c.name} · Star ${next.index + 1}`);
    $("#nextStarProgress").text(`${progress} / ${next.c.threshold} XP`);
    $("#nextStarBar").css("width",
      Math.min(100, progress / next.c.threshold * 100) + "%");
  } else {
    $("#nextStarName").text("All current stars revealed!");
    $("#nextStarProgress").text("Complete");
    $("#nextStarBar").css("width", "100%");
  }

  $(".dashboard-complete").off("change").on("change", function () {
    toggleHabit($(this).data("id"), this.checked);
  });
}

function renderHabits() {
  if (!$("#habitCards").length) return;

  const query = ($("#habitSearch").val() || "").toLowerCase().trim();
  const filter = $("#habitFilter").val() || "all";
  const sort = $("#habitSort").val() || "custom";

  let habits = state.habits.filter(h =>
    h.name.toLowerCase().includes(query) ||
    h.category.toLowerCase().includes(query)
  );

  if (filter === "active") habits = habits.filter(h => !isCompletedToday(h));
  if (filter === "done") habits = habits.filter(h => isCompletedToday(h));

  habits.sort(
    sort === "name"
      ? (a, b) => a.name.localeCompare(b.name)
      : sort === "xp"
        ? (a, b) => b.reward - a.reward
        : (a, b) => a.order - b.order
  );

  $("#habitCards").html(habits.map(h => {
    const session = getOpenTimer(h.id);
    const timerButtonText = session?.status === "running"
      ? "Pause"
      : session?.status === "paused"
        ? "Resume"
        : "Start focus";

    return `
      <div class="col-md-6 col-xl-4" data-habit-wrapper="${h.id}">
        <article class="habit-card ${isCompletedToday(h) ? "is-done" : ""}"
          draggable="true" data-habit-id="${h.id}">

          <div class="d-flex align-items-start justify-content-between mb-3">
            <span class="category-chip">${escapeHtml(h.category)}</span>
            <span class="drag-handle" title="Drag to reorder">⠿</span>
          </div>

          <h3 class="habit-card-title">${escapeHtml(h.name)}</h3>

          <div class="d-flex justify-content-between align-items-center mt-3 mb-3">
            <span class="card-xp">✧ ${h.reward} XP · +${Math.max(2, Math.round(h.reward / 10))} coins</span>
            <span class="small muted">${h.history.length} total</span>
          </div>

          ${h.timerEnabled ? `
            <div class="habit-timer-box">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="small muted">FOCUS SESSION</span>
                <span class="timer-status">${session ? session.status : "not started"}</span>
              </div>

              <div class="habit-timer-display" data-habit-id="${h.id}">
                ${session ? formatDuration(getTimerElapsed(session)) : "00:00:00"}
              </div>

              <div class="d-flex gap-2 mt-3">
                <button class="btn btn-outline-soft flex-grow-1 timer-toggle"
                  data-id="${h.id}">
                  ${timerButtonText}
                </button>

                <button class="btn btn-outline-soft timer-finish"
                  data-id="${h.id}" ${session ? "" : "disabled"}>
                  Finish session
                </button>
              </div>
            </div>
          ` : `
            <div class="small muted mb-3">Quick habit · No timer</div>
          `}

          <div class="card-actions mt-3">
            <button class="btn ${isCompletedToday(h) ? "btn-outline-soft" : "btn-gold"} flex-grow-1 complete-habit"
              data-id="${h.id}" ${isCompletedToday(h) ? "disabled" : ""}>
              ${isCompletedToday(h) ? "✓ Completed today" : "Complete habit"}
            </button>

            <button class="btn btn-outline-soft edit-habit"
              data-id="${h.id}" aria-label="Edit ${escapeHtml(h.name)}">✎</button>

            <button class="btn btn-outline-soft delete-habit"
              data-id="${h.id}" aria-label="Delete ${escapeHtml(h.name)}">×</button>
          </div>
        </article>
      </div>
    `;
  }).join(""));

  $("#emptyHabits").toggleClass("d-none", habits.length > 0);

  $(".complete-habit").off("click").on("click", function () {
    toggleHabit($(this).data("id"), true);
  });

  $(".edit-habit").off("click").on("click", function () {
    openHabitModal($(this).data("id"));
  });

  $(".delete-habit").off("click").on("click", function () {
    deleteHabit($(this).data("id"));
  });

  $(".timer-toggle").off("click").on("click", function () {
    const id = $(this).data("id");
    const session = getOpenTimer(id);

    if (session?.status === "running") {
      pauseHabitTimer(id);
    } else {
      startHabitTimer(id);
    }
  });

  $(".timer-finish").off("click").on("click", function () {
    finishHabitTimer($(this).data("id"));
  });

  // Existing drag-and-drop habit ordering.
  $(".habit-card").off("dragstart dragover dragenter dragleave drop dragend")
    .on("dragstart", function (e) {
      draggedHabitId = $(this).data("habit-id");
      $(this).addClass("dragging");
      e.originalEvent.dataTransfer.effectAllowed = "move";
      e.originalEvent.dataTransfer.setData("text/plain", draggedHabitId);
    })
    .on("dragover", function (e) {
      e.preventDefault();
      e.originalEvent.dataTransfer.dropEffect = "move";
    })
    .on("dragenter", function (e) {
      e.preventDefault();
      $(this).addClass("drag-over");
    })
    .on("dragleave", function () {
      $(this).removeClass("drag-over");
    })
    .on("drop", function (e) {
      e.preventDefault();
      $(this).removeClass("drag-over");

      const targetId = $(this).data("habit-id");

      if (draggedHabitId && draggedHabitId !== targetId && sort === "custom") {
        reorderHabits(draggedHabitId, targetId);
      }
    })
    .on("dragend", function () {
      $(".habit-card").removeClass("dragging drag-over");
      draggedHabitId = null;
    });
}

function toggleHabit(id, checked) {
  const habit = state.habits.find(h => h.id === id);
  if (!habit) return;

  if (checked && !isCompletedToday(habit)) {
    // Save any unfinished timer session before completing the habit.
    if (getOpenTimer(id)) finishHabitTimer(id);

    habit.history.push(todayKey());
    addReward(habit);
    saveState();
    refreshApp();
    celebrate();

    showToast(
      "Habit completed!",
      `+${habit.reward} XP and +${Math.max(2, Math.round(habit.reward / 10))} coins added to your journey.`
    );
  } else if (!checked && isCompletedToday(habit)) {
    removeReward(habit);
    saveState();
    refreshApp();
    showToast("Completion undone", "Today's reward has been removed.", "info");
  }
}

function reorderHabits(fromId, toId) {
  const ordered = [...state.habits].sort((a, b) => a.order - b.order);
  const from = ordered.findIndex(h => h.id === fromId);
  const to = ordered.findIndex(h => h.id === toId);

  if (from < 0 || to < 0) return;

  const [moved] = ordered.splice(from, 1);
  ordered.splice(to, 0, moved);

  ordered.forEach((h, i) => h.order = i);
  state.habits = ordered;

  saveState();
  renderHabits();
  showToast("Order updated", "Your daily priorities have been saved.", "info");
}

function openHabitModal(id = null) {
  const form = $("#habitForm")[0];

  form.classList.remove("was-validated");
  $("#habitFormError").text("");

  if (id) {
    const h = state.habits.find(x => x.id === id);
    if (!h) return;

    $("#habitModalTitle").text("Edit habit");
    $("#habitId").val(h.id);
    $("#habitName").val(h.name);
    $("#habitCategory").val(h.category);
    $("#habitReward").val(String(h.reward));
    $("#habitTimerEnabled").val(String(h.timerEnabled === true));
  } else {
    $("#habitModalTitle").text("New habit");
    form.reset();
    $("#habitId").val("");
    $("#habitReward").val("20");
    $("#habitTimerEnabled").val("false");
  }

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("habitModal")
  ).show();
}

function deleteHabit(id) {
  const habit = state.habits.find(h => h.id === id);
  if (!habit) return;

  if (!confirm(`Delete "${habit.name}"? Its habit history will also be removed.`)) return;

  const openSession = getOpenTimer(id);
  if (openSession) finishHabitTimer(id);

  if (isCompletedToday(habit)) removeReward(habit);

  state.habits = state.habits.filter(h => h.id !== id);
  state.habits.forEach((h, i) => h.order = i);

  saveState();
  refreshApp();
  showToast("Habit deleted", "The habit was removed.", "info");
}

$(document).on("click", "#addHabitBtn", () => openHabitModal());

$(document).on("submit", "#habitForm", function (e) {
  e.preventDefault();
  e.stopPropagation();

  const form = this;
  form.classList.add("was-validated");

  const name = $("#habitName").val().trim();
  const category = $("#habitCategory").val();
  const reward = Number($("#habitReward").val());
  const timerEnabled = $("#habitTimerEnabled").val() === "true";

  if (name.length < 2 || name.length > 40 ||
      !category || ![10, 20, 30, 50].includes(reward)) return;

  const id = $("#habitId").val();

  if (id) {
    const habit = state.habits.find(h => h.id === id);

    if (habit) {
      habit.name = name;
      habit.category = category;
      habit.reward = reward;

      if (habit.timerEnabled && !timerEnabled && getOpenTimer(id)) {
        finishHabitTimer(id);
      }

      habit.timerEnabled = timerEnabled;
    }
  } else {
    state.habits.push({
      id: "h" + Date.now(),
      name,
      category,
      reward,
      timerEnabled,
      order: state.habits.length,
      history: []
    });
  }

  saveState();

  bootstrap.Modal.getInstance(
    document.getElementById("habitModal")
  ).hide();

  refreshApp();
  showToast(
    id ? "Habit updated" : "Habit added",
    `"${name}" is ready for your next mission.`
  );
});
