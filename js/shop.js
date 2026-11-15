function renderShop() {
  if (!shopData.length) return;

  $("#shopCoins").text(state.coins);

  $("#shopItems").html(shopData.map(item => {
    const owned = state.ownedItems.includes(item.id);
    const equipped = state.equipped[item.slot] === item.id;

    return `
      <div class="col-md-6">
        <article class="shop-item">
          <div class="shop-art">${item.icon}</div>

          <div class="d-flex justify-content-between align-items-center">
            <span class="rarity ${item.rarity}">${item.rarity}</span>
            <span class="small" style="color:var(--gold2)">◈ ${item.price}</span>
          </div>

          <h3 class="h5 mt-2">${escapeHtml(item.name)}</h3>
          <p class="small muted flex-grow-1">${escapeHtml(item.description)}</p>

          ${
            owned
              ? equipped
                ? `<button class="btn btn-outline-soft w-100 unequip-item" data-id="${item.id}">Unequip</button>`
                : `<button class="btn btn-gold w-100 equip-item" data-id="${item.id}">Equip item</button>`
              : `<button class="btn btn-gold w-100 buy-item" data-id="${item.id}" ${state.coins < item.price ? "disabled" : ""}>Buy for ${item.price} coins</button>`
          }
        </article>
      </div>
    `;
  }).join(""));

  renderInventory();

  $(".buy-item").off("click").on("click", function() {
    buyItem($(this).data("id"));
  });

  $(".equip-item").off("click").on("click", function() {
    equipItem($(this).data("id"));
  });

  $(".unequip-item").off("click").on("click", function() {
    unequipItem($(this).data("id"));
  });
}


function renderInventory() {
  const items = shopData.filter(item =>
    state.ownedItems.includes(item.id)
  );

  $("#emptyInventory").toggleClass("d-none", items.length > 0);

  $("#inventoryItems").html(items.map(item => `
    <div class="inventory-item" draggable="true" data-item-id="${item.id}">
      <span class="item-icon">${item.icon}</span>
      <span class="flex-grow-1">${escapeHtml(item.name)}</span>
      <button class="btn btn-sm btn-outline-soft equip-item" data-id="${item.id}">
        ${state.equipped[item.slot] === item.id ? "On" : "Equip"}
      </button>
    </div>
  `).join(""));

  ["trail", "aura", "background"].forEach(slot => {
    const item = shopData.find(x => x.id === state.equipped[slot]);

    const labels = {
      trail: "Default trail",
      aura: "Default aura",
      background: "Default sky"
    };

    $("#equipped" + slot[0].toUpperCase() + slot.slice(1))
      .text(item ? item.name : labels[slot]);
  });

  // Drag owned items from inventory.
  $(".inventory-item")
    .off("dragstart dragend")
    .on("dragstart", function(e) {
      e.originalEvent.dataTransfer.setData(
        "text/plain",
        $(this).data("item-id")
      );

      e.originalEvent.dataTransfer.effectAllowed = "copy";
      $(this).addClass("dragging");
    })
    .on("dragend", function() {
      $(this).removeClass("dragging");
    });

  // Drop items into compatible equipment slots.
  $(".equip-slot")
    .off("dragover dragenter dragleave drop")
    .on("dragover", function(e) {
      e.preventDefault();
      e.originalEvent.dataTransfer.dropEffect = "copy";
    })
    .on("dragenter", function(e) {
      e.preventDefault();
      $(this).addClass("drag-target");
    })
    .on("dragleave", function() {
      $(this).removeClass("drag-target");
    })
    .on("drop", function(e) {
      e.preventDefault();
      $(this).removeClass("drag-target");

      const id = e.originalEvent.dataTransfer.getData("text/plain");
      const item = shopData.find(x => x.id === id);

      if (item && item.slot === $(this).data("slot")) {
        equipItem(id);
      } else {
        showToast(
          "Wrong equipment slot",
          "This item belongs in a different slot.",
          "error"
        );
      }
    });
}


function buyItem(id) {
  const item = shopData.find(x => x.id === id);

  if (!item || state.ownedItems.includes(id)) return;

  if (state.coins < item.price) {
    showToast(
      "Not enough coins",
      "Complete more habits to earn coins.",
      "error"
    );
    return;
  }

  state.coins -= item.price;
  state.ownedItems.push(id);

  addActivity(`Purchased ${item.name}`, "◈");

  saveState();
  refreshApp();
  celebrate();

  showToast(
    "Treasure acquired!",
    `${item.name} was added to your inventory.`
  );
}


function equipItem(id) {
  const item = shopData.find(x => x.id === id);

  if (!item || !state.ownedItems.includes(id)) return;

  state.equipped[item.slot] = id;

  saveState();
  window.StarMapEffects?.update(state);

  renderShop();

  showToast(
    "Item equipped",
    `${item.name} is now active.`,
    "info"
  );
}


function unequipItem(id) {
  const item = shopData.find(x => x.id === id);

  if (!item || state.equipped[item.slot] !== id) return;

  state.equipped[item.slot] = null;

  saveState();
  window.StarMapEffects?.update(state);

  renderShop();

  showToast(
    "Item unequipped",
    `${item.name} was removed.`,
    "info"
  );
}
