function renderProfile(){
  $("#statCompletions").text(state.totalCompletions);
  $("#statXp").text(state.xp);
  $("#statBestStreak").text(state.bestStreak);
  const completed=constellationData.filter(c=>c.stars.every((_,i)=>state.xp>=c.threshold*(i+1))).length;
  $("#statConstellations").text(completed);
  const activities=state.activity.slice(0,8);
  $("#activityList").html(activities.length?activities.map(a=>`<div class="activity-item"><span class="activity-dot">${a.icon}</span><div><div>${escapeHtml(a.message)}</div><small class="muted">${new Date(a.date).toLocaleString()}</small></div></div>`).join(""):`<p class="muted small">Your activity will appear here as you explore.</p>`);
  const achievements=[
    {name:"First Light",desc:"Complete your first habit",icon:"✦",done:state.totalCompletions>=1},
    {name:"A Growing Sky",desc:"Collect 100 XP",icon:"✧",done:state.xp>=100},
    {name:"Dedicated Stargazer",desc:"Complete 10 habits",icon:"★",done:state.totalCompletions>=10},
    {name:"Constellation Keeper",desc:"Reveal your first full constellation",icon:"☄",done:completed>=1},
    {name:"Cosmic Collector",desc:"Own 3 space items",icon:"◈",done:state.ownedItems.length>=3},
    {name:"Steady Orbit",desc:"Reach a 7-day streak",icon:"◎",done:state.bestStreak>=7}
  ];
  $("#achievementList").html(achievements.map(a=>`<div class="achievement-item ${a.done?"":"locked"}"><div class="achievement-icon">${a.icon}</div><div><strong class="d-block">${a.name}</strong><small class="muted">${a.desc}</small></div><span class="ms-auto">${a.done?"✓":"🔒"}</span></div>`).join(""));
}
