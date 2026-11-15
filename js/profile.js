let activityChart = null;

function dateKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  return d;
}

function getChartBuckets(period, selectedDate) {
  const buckets = [];

  if (period === "day") {
    for (let hour = 0; hour < 24; hour++) {
      buckets.push({
        key: `${dateKey(selectedDate)}-${String(hour).padStart(2,"0")}`,
        label: `${String(hour).padStart(2,"0")}:00`
      });
    }
  }

  if (period === "week") {
    const start = startOfWeek(selectedDate);

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);

      buckets.push({
        key: dateKey(d),
        label: d.toLocaleDateString(undefined, {weekday:"short"})
      });
    }
  }

  if (period === "month") {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const days = new Date(year, month + 1, 0).getDate();

    for (let i = 1; i <= days; i++) {
      const d = new Date(year, month, i);

      buckets.push({
        key: dateKey(d),
        label: String(i)
      });
    }
  }

  if (period === "overall") {
    const dates = [
      ...state.completionRecords.map(r => new Date(r.date)),
      ...state.timerSessions
        .filter(s => s.status === "completed" && s.endedAt)
        .map(s => new Date(s.endedAt))
    ].filter(d => !Number.isNaN(d.getTime()));

    const first = dates.length
      ? new Date(Math.min(...dates.map(d => d.getTime())))
      : new Date();

    const current = new Date();

    first.setDate(1);
    current.setDate(1);

    while (first <= current) {
      const key = `${first.getFullYear()}-${String(first.getMonth()+1).padStart(2,"0")}`;

      buckets.push({
        key,
        label: first.toLocaleDateString(undefined, {month:"short", year:"2-digit"})
      });

      first.setMonth(first.getMonth() + 1);
    }
  }

  return buckets;
}

function getRecordBucketKey(date, period) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;

  if (period === "day") {
    return `${dateKey(d)}-${String(d.getHours()).padStart(2,"0")}`;
  }

  if (period === "week" || period === "month") {
    return dateKey(d);
  }

  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
}

function getActivityValues(period, metric, buckets) {
  const values = buckets.map(() => 0);

  const records = metric === "time"
    ? state.timerSessions.filter(s => s.status === "completed" && s.endedAt)
    : state.completionRecords;

  records.forEach(record => {
    const timestamp = metric === "time" ? record.endedAt : record.date;
    const key = getRecordBucketKey(timestamp, period);
    const index = buckets.findIndex(bucket => bucket.key === key);

    if (index === -1) return;

    if (metric === "time") {
      values[index] += Number(record.durationMs || 0) / 3600000;
    } else if (metric === "habits") {
      values[index] += 1;
    } else {
      values[index] += Number(record.xp || 0);
    }
  });

  return values.map(value =>
    metric === "time" ? Number(value.toFixed(2)) : value
  );
}

const starMarkerPlugin = {
  id: "starMarker",
  afterDatasetsDraw(chart) {
    const values = chart.data.datasets[0].data;
    if (!values.length || Math.max(...values) <= 0) return;

    const maxValue = Math.max(...values);
    const index = values.lastIndexOf(maxValue);
    const point = chart.getDatasetMeta(0).data[index];

    if (!point) return;

    const ctx = chart.ctx;
    ctx.save();
    ctx.font = "22px serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4d58e";
    ctx.shadowColor = "#d9b8ff";
    ctx.shadowBlur = 14;
    ctx.fillText("★", point.x, point.y - 17);
    ctx.restore();
  }
};

function renderActivityChart() {
  if (!document.getElementById("activityChart") || typeof Chart === "undefined") return;

  const period = $("#chartPeriod").val() || "week";
  const metric = $("#chartMetric").val() || "time";
  const selectedDate = $("#chartDate").val()
    ? new Date($("#chartDate").val() + "T12:00:00")
    : new Date();

  const buckets = getChartBuckets(period, selectedDate);
  const values = getActivityValues(period, metric, buckets);

  const total = values.reduce((sum, value) => sum + value, 0);
  const maxValue = Math.max(0, ...values);
  const bestIndex = values.lastIndexOf(maxValue);

  const unit = metric === "time" ? "h" : metric === "xp" ? " XP" : "";
  const totalText = metric === "time"
    ? `${total.toFixed(1)} h`
    : `${total}${unit}`;

  $("#chartTotal").text(totalText);

  $("#chartBest").text(
    maxValue > 0
      ? `★ Best: ${buckets[bestIndex].label} · ${maxValue}${unit}`
      : "★ No records yet"
  );

  if (activityChart) activityChart.destroy();

  activityChart = new Chart(document.getElementById("activityChart"), {
    type: "bar",
    data: {
      labels: buckets.map(bucket => bucket.label),
      datasets: [{
        label: metric === "time"
          ? "Focused hours"
          : metric === "habits"
            ? "Completed habits"
            : "XP earned",
        data: values,
        backgroundColor: "rgba(166, 145, 226, 0.55)",
        borderColor: "rgba(205, 184, 255, 0.9)",
        borderWidth: 1,
        borderRadius: 7,
        hoverBackgroundColor: "rgba(226, 198, 143, 0.85)"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: "index"
      },
      plugins: {
        legend: {display: false},
        tooltip: {
          callbacks: {
            label(context) {
              if (metric === "time") return `${context.raw.toFixed(2)} focused hours`;
              if (metric === "xp") return `${context.raw} XP`;
              return `${context.raw} habits`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: {display: false},
          ticks: {color: "#a2a5c5", maxRotation: 0}
        },
        y: {
          beginAtZero: true,
          max: maxValue > 0 ? maxValue * 1.3 : undefined,
          grid: {color: "rgba(159,164,229,.12)"},
          ticks: {color: "#a2a5c5"}
        }
      }
    },
    plugins: [starMarkerPlugin]
  });
}

function renderProfile() {
  $("#statCompletions").text(state.totalCompletions);
  $("#statXp").text(state.xp);
  $("#statBestStreak").text(state.bestStreak);

  const completed = constellationData.filter(c =>
    c.stars.every((_, i) => state.xp >= c.threshold * (i + 1))
  ).length;

  $("#statConstellations").text(completed);

  const activities = state.activity.slice(0, 8);

  $("#activityList").html(
    activities.length
      ? activities.map(a => `
        <div class="activity-item">
          <span class="activity-dot">${a.icon}</span>
          <div>
            <div>${escapeHtml(a.message)}</div>
            <small class="muted">${new Date(a.date).toLocaleString()}</small>
          </div>
        </div>
      `).join("")
      : `<p class="muted small">Your activity will appear here as you explore.</p>`
  );

  const achievements = [
    {name:"First Light",desc:"Complete your first habit",icon:"✦",done:state.totalCompletions>=1},
    {name:"A Growing Sky",desc:"Collect 100 XP",icon:"✧",done:state.xp>=100},
    {name:"Dedicated Stargazer",desc:"Complete 10 habits",icon:"★",done:state.totalCompletions>=10},
    {name:"Constellation Keeper",desc:"Reveal your first full constellation",icon:"☄",done:completed>=1},
    {name:"Cosmic Collector",desc:"Own 3 space items",icon:"◈",done:state.ownedItems.length>=3},
    {name:"Steady Orbit",desc:"Reach a 7-day streak",icon:"◎",done:state.bestStreak>=7}
  ];

  $("#achievementList").html(achievements.map(a => `
    <div class="achievement-item ${a.done ? "" : "locked"}">
      <div class="achievement-icon">${a.icon}</div>
      <div>
        <strong class="d-block">${a.name}</strong>
        <small class="muted">${a.desc}</small>
      </div>
      <span class="ms-auto">${a.done ? "✓" : "🔒"}</span>
    </div>
  `).join(""));

  if (!$("#chartDate").val()) {
    $("#chartDate").val(dateKey(new Date()));
  }

  renderActivityChart();
}

$(document).on("change", "#chartPeriod, #chartMetric, #chartDate", renderActivityChart);
