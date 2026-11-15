function renderStarMap(){
  if(!constellationData.length)return;
  
  const cards=constellationData.map(c=>{
    const unlocked=c.stars.filter((_,i)=>state.xp>=c.threshold*(i+1)).length;
    const pct=Math.round(unlocked/c.stars.length*100);
    
    let svg=`<svg class="constellation-svg" viewBox="0 0 700 355" role="img" aria-label="${escapeHtml(c.name)} constellation: ${unlocked} of ${c.stars.length} stars revealed">`;
    
    c.lines.forEach(([a,b])=>{
      const p1=c.stars[a],p2=c.stars[b];
      const lineUnlocked=state.xp>=c.threshold*(a+1)&&state.xp>=c.threshold*(b+1);
      svg+=`<line class="constellation-line" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" opacity="${lineUnlocked?1:.2}"/>`;
    });
    
    c.stars.forEach((p,i)=>{
      const revealed=state.xp>=c.threshold*(i+1);
      svg+=`<circle class="constellation-star ${revealed?"unlocked":"locked"}" cx="${p[0]}" cy="${p[1]}" r="${revealed?7:5}"><title>${escapeHtml(c.labels[i])}: ${revealed?"Revealed":"Locked"} · ${c.threshold*(i+1)} XP required</title></circle>`;
    });
    
    svg+=`<text class="map-label" x="350" y="340">${escapeHtml(c.name)}</text></svg>`;
    
    return `<div class="col-xl-6">
      <article class="constellation-info h-100">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h3>${escapeHtml(c.name)}</h3>
            <div class="small muted">${escapeHtml(c.subtitle)}</div>
          </div>
          <span class="small" style="color:var(--gold2)">${unlocked}/${c.stars.length} stars</span>
        </div>
        <p class="small muted mt-2 mb-1">${escapeHtml(c.description)}</p>
        ${svg}
        <div class="progress mt-2">
          <div class="progress-bar" style="width:${pct}%;background:linear-gradient(90deg,#a99aff,#e7c66f)"></div>
        </div>
        <small class="muted">${pct}% revealed · ${unlocked===c.stars.length?"Constellation complete":`${c.threshold} XP per star`}</small>
      </article>
    </div>`;
  }).join("");
  
  $("#constellationMap").html(`<div class="row g-3 p-2">${cards}</div>`);
}