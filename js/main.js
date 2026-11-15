let constellationData = [];
let shopData = [];
let introFinished = sessionStorage.getItem("starmap-intro-seen")==="yes";

$(function(){
  $("#todayLabel").text(new Date().toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"}));
  
  if(introFinished){ 
    $("#intro").addClass("d-none"); 
    $("#app").removeClass("d-none"); 
  }
  
  $("#exploreBtn").on("click",function(){
    $("#intro").addClass("warping");
    setTimeout(()=>{ 
      $("#intro").addClass("d-none"); 
      $("#app").removeClass("d-none"); 
      document.body.classList.remove("intro-body"); 
      sessionStorage.setItem("starmap-intro-seen","yes"); 
      refreshApp(); 
    },1500);
  });
  
  // On initial load, show the opening experience; after entering, normal navigation works.
  $("[data-page]").on("click",function(e){ 
    e.preventDefault(); 
    navigate($(this).data("page")); 
  });
  
  $("[data-go]").on("click",function(){ 
    navigate($(this).data("go")); 
  });
  
  $("#habitSearch,#habitFilter,#habitSort").on("input change",renderHabits);
  
  Promise.all([
    fetch("data/constellations.json").then(r=>{if(!r.ok)throw Error("constellations JSON");return r.json();}),
    fetch("data/shop-items.json").then(r=>{if(!r.ok)throw Error("shop JSON");return r.json();})
  ]).then(([c,s])=>{
    constellationData=c;
    shopData=s;
    refreshApp();
  })
    .catch(err=>{
      console.error(err);
      showToast("Data could not load","Run StarMap using a local web server (not by opening the HTML file directly).","error");
    });
});

function navigate(page){
  $(".page-section").addClass("d-none");
  $("#"+page+"Page").removeClass("d-none");
  $(".nav-link").removeClass("active");
  $(`.nav-link[data-page="${page}"]`).addClass("active");
  
  if(page==="starmap") renderStarMap();
  if(page==="shop") renderShop();
  if(page==="profile") renderProfile();
  
  window.scrollTo({top:0,behavior:"smooth"});
}

function refreshApp(){
  updateWallet(); 
  renderDashboard(); 
  renderHabits(); 
  renderStarMap(); 
  renderShop(); 
  renderProfile();
}

function updateWallet(){
  $("#navXp,#dashXp,#statXp").text(state.xp);
  $("#navCoins,#dashCoins,#shopCoins").text(state.coins);
  $("#dashStreak").text(state.currentStreak);
  $("#dashStars").text(countUnlockedStars());
}

function showToast(title,message,type="success"){
  const id="toast"+Date.now();
  const icon=type==="error"?"⚠":type==="info"?"✦":"✓";
  const html=`<div id="${id}" class="toast" role="status" aria-live="polite"><div class="toast-header"><strong class="me-auto">${icon} ${escapeHtml(title)}</strong><small>just now</small><button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="toast" aria-label="Close"></button></div><div class="toast-body">${escapeHtml(message)}</div></div>`;
  
  $("#toastContainer").append(html);
  
  const el=document.getElementById(id); 
  const toast=new bootstrap.Toast(el,{delay:3500}); 
  toast.show();
  
  el.addEventListener("hidden.bs.toast",()=>el.remove());
}

function celebrate(){
  const layer=$("#celebrationLayer").empty();
  
  for(let i=0;i<55;i++){
    const piece=$("<span class='confetti-piece'></span>");
    piece.css({
      left:Math.random()*100+"%",
      animationDelay:Math.random()*.45+"s",
      background:["#e7c66f","#a99aff","#85baff","#f6df9c","#81d6b2"][i%5],
      "--drift":(Math.random()*240-120)+"px",
      transform:`rotate(${Math.random()*180}deg)`
    });
    layer.append(piece);
  }
  
  setTimeout(()=>layer.empty(),2500);
}

function escapeHtml(value){
  return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[ch]));
}

function countUnlockedStars(){
  let total=0; 
  let remaining=state.xp;
  
  constellationData.forEach(c=>{
    for(let i=0;i<c.stars.length;i++){
      if(remaining>=c.threshold*(i+1))total++;
    }
  });
  
  return total;
}

function getNextStar(){
  for(const c of constellationData){
    for(let i=0;i<c.stars.length;i++){
      const required=c.threshold*(i+1);
      if(state.xp<required)return {c,index:i,required};
    }
  }
  return null;
}