// StarMap data layer: all progress is stored in this browser using localStorage.
const STORAGE_KEY = "starmap-save-v1";

const DEFAULT_STATE = {
  xp: 0,
  coins: 1000,
  totalCompletions: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastCompletionDate: null,

  habits: [
    {id:"h1",name:"Read 20 pages",category:"Learning",reward:20,order:0,history:[],timerEnabled:false},
    {id:"h2",name:"Drink enough water",category:"Health",reward:10,order:1,history:[],timerEnabled:false},
    {id:"h3",name:"Study programming",category:"Learning",reward:30,order:2,history:[],timerEnabled:true}
  ],

  ownedItems: [],
  equipped: {trail:null,aura:null,background:null},
  activity: [],
  timerSessions: [],
  completionRecords: []
};

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return cloneDefault();

    const defaults = cloneDefault();

    return {
      ...defaults,
      ...saved,
      habits: Array.isArray(saved.habits)
        ? saved.habits.map(h => ({...h, timerEnabled: h.timerEnabled === true}))
        : defaults.habits,
      ownedItems: Array.isArray(saved.ownedItems) ? saved.ownedItems : [],
      activity: Array.isArray(saved.activity) ? saved.activity : [],
      timerSessions: Array.isArray(saved.timerSessions) ? saved.timerSessions : [],
      completionRecords: Array.isArray(saved.completionRecords) ? saved.completionRecords : [],
      equipped: {...defaults.equipped, ...saved.equipped}
    };
  } catch (error) {
    console.warn("Could not read StarMap save.", error);
    return cloneDefault();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function isCompletedToday(habit) {
  return habit.history.includes(todayKey());
}

function addActivity(message, icon = "✦") {
  state.activity.unshift({
    message,
    icon,
    date: new Date().toISOString()
  });
  state.activity = state.activity.slice(0, 100);
}

function addReward(habit) {
  const xp = Number(habit.reward) || 10;
  const coins = Math.max(2, Math.round(xp / 10));
  const now = new Date();

  state.xp += xp;
  state.coins += coins;
  state.totalCompletions += 1;

  state.completionRecords.push({
    habitId: habit.id,
    habitName: habit.name,
    date: now.toISOString(),
    xp,
    coins
  });

  const today = todayKey();

  if (state.lastCompletionDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,"0")}-${String(yesterday.getDate()).padStart(2,"0")}`;

    state.currentStreak =
      state.lastCompletionDate === yKey
        ? state.currentStreak + 1
        : 1;

    state.lastCompletionDate = today;
    state.bestStreak = Math.max(state.bestStreak, state.currentStreak);
  }

  addActivity(`${habit.name} completed · +${xp} XP · +${coins} coins`, "✧");
}

function removeReward(habit) {
  const xp = Number(habit.reward) || 10;
  const coins = Math.max(2, Math.round(xp / 10));

  state.xp = Math.max(0, state.xp - xp);
  state.coins = Math.max(0, state.coins - coins);
  state.totalCompletions = Math.max(0, state.totalCompletions - 1);

  habit.history = habit.history.filter(d => d !== todayKey());

  const recordIndex = state.completionRecords.findLastIndex(record =>
    record.habitId === habit.id &&
    record.date.slice(0, 10) === todayKey()
  );

  if (recordIndex !== -1) {
    state.completionRecords.splice(recordIndex, 1);
  }

  addActivity(`${habit.name} completion undone`, "↶");
}
