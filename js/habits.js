let draggedHabitId=null;
function renderDashboard(){
  const habits=[...state.habits].sort((a,b)=>a.order-b.order);
  const today=habits.filter(h=>isCompletedToday(h));
  const pending=habits.filter(h=>!isCompletedToday(h));
  const shown=[...pending,...today].slice(0,5);
  $("#dashboardHabits").html(shown.map(h=>`
    <div class="habit-row ${isCompletedToday(h)?"done":""}">
      <input class="habit-check dashboard-complete" type="checkbox" data-id="${h.id}" ${isCompletedToday(h)?"checked":""} aria-label="Complete ${escapeHtml(h.name)}">
      <div><div class="habit-name">${escapeHtml(h.name)}</div><div class="habit-meta">${escapeHtml(h.category)}</div></div>
      <span class="habit-xp">+${h.reward} XP</span>
    </div>`).join(""));
  $("#emptyDashboard").toggleClass("d-none",shown.length>0);
  const next=getNextStar();
  if(next){
    const previous=next.required-next.c.threshold;
    const progress=state.xp-previous;
    $("#nextStarName").text(`${next.c.name} · Star ${next.index+1}`);
    $("#nextStarProgress").text(`${progress} / ${next.c.threshold} XP`);
    $("#nextStarBar").css("width",Math.min(100,progress/next.c.threshold*100)+"%");
  }else{
    $("#nextStarName").text("All current stars revealed!");
    $("#nextStarProgress").text("Complete");
    $("#nextStarBar").css("width","100%");
  }
  $(".dashboard-complete").off("change").on("change",function(){toggleHabit($(this).data("id"),this.checked);});
}
function renderHabits(){
  if(!$("#habitCards").length)return;
  const query=($("#habitSearch").val()||"").toLowerCase().trim();
  const filter=$("#habitFilter").val()||"all", sort=$("#habitSort").val()||"custom";
  let habits=state.habits.filter(h=>h.name.toLowerCase().includes(query)||h.category.toLowerCase().includes(query));
  if(filter==="active")habits=habits.filter(h=>!isCompletedToday(h));
  if(filter==="done")habits=habits.filter(h=>isCompletedToday(h));
  habits.sort(sort==="name"?(a,b)=>a.name.localeCompare(b.name):sort==="xp"?(a,b)=>b.reward-a.reward:(a,b)=>a.order-b.order);
  $("#habitCards").html(habits.map(h=>`
    <div class="col-md-6 col-xl-4" data-habit-wrapper="${h.id}">
      <article class="habit-card ${isCompletedToday(h)?"is-done":""}" draggable="true" data-habit-id="${h.id}">
        <div class="d-flex align-items-start justify-content-between mb-3"><span class="category-chip">${escapeHtml(h.category)}</span><span class="drag-handle" title="Drag to reorder" aria-label="Drag to reorder">⠿</span></div>
        <h3 class="habit-card-title">${escapeHtml(h.name)}</h3>
        <div class="d-flex justify-content-between align-items-center mt-3 mb-3"><span class="card-xp">✧ ${h.reward} XP · +${Math.max(2,Math.round(h.reward/10))} coins</span><span class="small muted">${h.history.length} total</span></div>
        <div class="card-actions">
          <button class="btn ${isCompletedToday(h)?"btn-outline-soft":"btn-gold"} flex-grow-1 complete-habit" data-id="${h.id}" ${isCompletedToday(h)?"disabled":""}>${isCompletedToday(h)?"✓ Completed today":"Complete habit"}</button>
          <button class="btn btn-outline-soft edit-habit" data-id="${h.id}" aria-label="Edit ${escapeHtml(h.name)}">✎</button>
          <button class="btn btn-outline-soft delete-habit" data-id="${h.id}" aria-label="Delete ${escapeHtml(h.name)}">×</button>
        </div>
      </article>
    </div>`).join(""));
  $("#emptyHabits").toggleClass("d-none",habits.length>0);
  $(".complete-habit").off("click").on("click",function(){toggleHabit($(this).data("id"),true);});
  $(".edit-habit").off("click").on("click",function(){openHabitModal($(this).data("id"));});
  $(".delete-habit").off("click").on("click",function(){deleteHabit($(this).data("id"));});
  // Native HTML drag-and-drop: cards can be reordered; the saved order persists in localStorage.
  $(".habit-card").off("dragstart dragover dragenter dragleave drop dragend")
    .on("dragstart",function(e){draggedHabitId=$(this).data("habit-id");$(this).addClass("dragging");e.originalEvent.dataTransfer.effectAllowed="move";e.originalEvent.dataTransfer.setData("text/plain",draggedHabitId);})
    .on("dragover",function(e){e.preventDefault();e.originalEvent.dataTransfer.dropEffect="move";})
    .on("dragenter",function(e){e.preventDefault();$(this).addClass("drag-over");})
    .on("dragleave",function(){$(this).removeClass("drag-over");})
    .on("drop",function(e){e.preventDefault();$(this).removeClass("drag-over");const targetId=$(this).data("habit-id");if(draggedHabitId&&draggedHabitId!==targetId&&sort==="custom")reorderHabits(draggedHabitId,targetId);})
    .on("dragend",function(){$(".habit-card").removeClass("dragging drag-over");draggedHabitId=null;});
}
function toggleHabit(id,checked){
  const habit=state.habits.find(h=>h.id===id);if(!habit)return;
  if(checked&&!isCompletedToday(habit)){
    habit.history.push(todayKey());addReward(habit);saveState();refreshApp();celebrate();showToast("Habit completed!",`+${habit.reward} XP and +${Math.max(2,Math.round(habit.reward/10))} coins added to your journey.`);
    const old=countUnlockedStars(); // updated map is rendered in refreshApp
  }else if(!checked&&isCompletedToday(habit)){
    removeReward(habit);saveState();refreshApp();showToast("Completion undone","Today's reward has been removed.","info");
  }
}
function reorderHabits(fromId,toId){
  const ordered=[...state.habits].sort((a,b)=>a.order-b.order);
  const from=ordered.findIndex(h=>h.id===fromId),to=ordered.findIndex(h=>h.id===toId);
  if(from<0||to<0)return;
  const [moved]=ordered.splice(from,1);ordered.splice(to,0,moved);
  ordered.forEach((h,i)=>h.order=i);state.habits=ordered;saveState();renderHabits();showToast("Order updated","Your daily priorities have been saved.","info");
}
function openHabitModal(id=null){
  const form=$("#habitForm")[0];form.classList.remove("was-validated");$("#habitFormError").text("");
  if(id){
    const h=state.habits.find(x=>x.id===id);if(!h)return;
    $("#habitModalTitle").text("Edit habit");$("#habitId").val(h.id);$("#habitName").val(h.name);$("#habitCategory").val(h.category);$("#habitReward").val(String(h.reward));
  }else{$("#habitModalTitle").text("New habit");form.reset();$("#habitId").val("");$("#habitReward").val("20");}
  bootstrap.Modal.getOrCreateInstance(document.getElementById("habitModal")).show();
}
function deleteHabit(id){
  const habit=state.habits.find(h=>h.id===id);if(!habit)return;
  if(!confirm(`Delete "${habit.name}"? Its habit history will also be removed.`))return;
  if(isCompletedToday(habit))removeReward(habit);
  state.habits=state.habits.filter(h=>h.id!==id);state.habits.forEach((h,i)=>h.order=i);saveState();refreshApp();showToast("Habit deleted","The habit was removed.","info");
}
$(document).on("click","#addHabitBtn",()=>openHabitModal());
$(document).on("submit","#habitForm",function(e){
  e.preventDefault();e.stopPropagation();
  const form=this;form.classList.add("was-validated");
  const name=$("#habitName").val().trim(),category=$("#habitCategory").val(),reward=Number($("#habitReward").val());
  if(name.length<2||name.length>40||!category||![10,20,30,50].includes(reward))return;
  const id=$("#habitId").val();
  if(id){const h=state.habits.find(x=>x.id===id);if(h){h.name=name;h.category=category;h.reward=reward;}}
  else{state.habits.push({id:"h"+Date.now(),name,category,reward,order:state.habits.length,history:[]});}
  saveState();bootstrap.Modal.getInstance(document.getElementById("habitModal")).hide();refreshApp();showToast(id?"Habit updated":"Habit added",`"${name}" is ready for your next mission.`);
});
