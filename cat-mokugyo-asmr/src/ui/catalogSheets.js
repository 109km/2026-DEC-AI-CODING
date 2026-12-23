// World, Cats, Band, Songbook, Instruments/Style, and Fortunes sheet renderers.
// Mixed onto AppUI.prototype.
import {
  ATMOSPHERES,
  BAND_SONGS,
  BOWL_SKINS,
  CATS,
  COUNTRIES,
  FISH_SKINS,
  FORTUNES,
  HATS,
  HOME_SCENE,
  I18N,
  SHRINE_DECOR,
  getCountryById,
  getSceneById,
  getScenesForCountry,
} from '../data/catalog.js';

export const catalogSheetMethods = {
  renderWorldSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const atHome = this.store.isAtHome();

    // Cozy Cat Home Banner Card (always accessible!)
    const homeCard = document.createElement('div');
    homeCard.className = `scene-card home-banner-card ${atHome ? 'active-scene' : ''}`;
    homeCard.innerHTML = `
      <div class="scene-card-head">
        <div class="scene-card-title-row">
          <div class="scene-emoji-badge">${HOME_SCENE.emoji}</div>
          <div>
            <div class="scene-name">${HOME_SCENE.name[lang]}</div>
            <div class="scene-sub">${HOME_SCENE.subtitle[lang]}</div>
          </div>
        </div>
      </div>
    `;
    const homeBtn = document.createElement('button');
    homeBtn.type = 'button';
    homeBtn.className = `scene-action-btn ${atHome ? 'visiting' : 'buy'}`;
    homeBtn.textContent = atHome ? `✓ ${this.t('atHome')}` : `🏠 ${this.t('goHome')}`;
    homeBtn.addEventListener('click', () => {
      if (!atHome) {
        this.store.goHome();
        this.cb.onUnlockOrEquip?.('equipped');
      }
      if (this.store.state.mode === 'sleep') {
        this.openSheet('sleep_mixer');
      } else if (this._returnToSceneAudio) {
        this._returnToSceneAudio = false;
        this.openSheet('scene_audio');
      } else {
        this.closeSheet();
      }
    });
    homeCard.querySelector('.scene-card-head').appendChild(homeBtn);
    this.el.sheetBody.appendChild(homeCard);

    const intro = document.createElement('p');
    intro.className = 'world-intro';
    intro.style.marginTop = '10px';
    intro.textContent = this.t('worldSubtitle');
    this.el.sheetBody.appendChild(intro);

    // 6 Country Selector Pills
    const pillBar = document.createElement('div');
    pillBar.className = 'country-pills';
    COUNTRIES.forEach((country) => {
      const countryScenes = getScenesForCountry(country.id);
      const unlockedCount = countryScenes.filter((sc) => s.unlockedScenes.includes(sc.id)).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `country-pill ${this.selectedCountryId === country.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span>${country.flag}</span>
        <span>${country.name[lang]}</span>
        <span class="country-pill-count">${unlockedCount}/${countryScenes.length}</span>
      `;
      btn.addEventListener('click', () => {
        this.selectedCountryId = country.id;
        this.renderSheet();
      });
      pillBar.appendChild(btn);
    });
    this.el.sheetBody.appendChild(pillBar);

    // Cultural Scenes for selected Country
    const list = document.createElement('div');
    list.className = 'scene-card-list';
    const scenes = getScenesForCountry(this.selectedCountryId);

    scenes.forEach((scene) => {
      const isUnlocked = s.unlockedScenes.includes(scene.id);
      const isActive = s.activeScene === scene.id;
      const canAfford = s.merit >= scene.cost;
      const catalog = this.store.getSceneCatalog(scene.id);

      const card = document.createElement('div');
      card.className = `scene-card ${isActive ? 'active-scene' : ''}`;

      const head = document.createElement('div');
      head.className = 'scene-card-head';
      head.innerHTML = `
        <div class="scene-card-title-row">
          <div class="scene-emoji-badge">${scene.emoji}</div>
          <div>
            <div class="scene-name">${scene.name[lang]}</div>
            <div class="scene-sub">${scene.subtitle[lang]}</div>
          </div>
        </div>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      if (isActive) {
        actionBtn.className = 'scene-action-btn visiting';
        actionBtn.textContent = `✓ ${this.t('sceneUnlocked')}`;
      } else if (isUnlocked) {
        actionBtn.className = 'scene-action-btn visit';
        actionBtn.textContent = this.t('visitScene');
      } else if (canAfford) {
        actionBtn.className = 'scene-action-btn buy';
        actionBtn.textContent = `${this.t('unlockScene')} · 🪷 ${scene.cost}`;
      } else {
        actionBtn.className = 'scene-action-btn locked';
        actionBtn.textContent = `🔒 🪷 ${scene.cost}`;
      }

      actionBtn.addEventListener('click', () => {
        const res = this.store.unlockOrEnterScene(scene.id);
        if (res.ok) {
          this.cb.onUnlockOrEquip?.(res.action === 'unlocked' ? 'unlocked' : 'equipped');
          if (this.store.state.mode === 'sleep') {
            this.openSheet('sleep_mixer');
          } else if (this._returnToSceneAudio) {
            this._returnToSceneAudio = false;
            this.openSheet('scene_audio');
          }
        }
      });

      const headActions = document.createElement('div');
      headActions.className = 'scene-actions-group';

      if (!isUnlocked) {
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'scene-preview-btn';
        previewBtn.textContent = `👁️ ${this.t('preview')}`;
        previewBtn.addEventListener('click', () => {
          this.cb.onStartPreview?.({
            type: 'scene',
            id: scene.id,
            item: scene,
            returnSheet: 'world',
          });
        });
        headActions.appendChild(previewBtn);
      }

      headActions.appendChild(actionBtn);
      head.appendChild(headActions);
      card.appendChild(head);

      // Scene-Associated Wooden Fish & Alms Bowls only
      const allProps = [
        ...catalog.fish.map((item) => ({ type: 'fish', item })),
        ...(catalog.bowls || []).map((item) => ({ type: 'bowl', item })),
      ];

      if (allProps.length > 0) {
        const propsSection = document.createElement('div');
        propsSection.className = 'scene-props-section';
        propsSection.innerHTML = `
          <div class="scene-props-label">
            <span>🎁 ${this.t('sceneProperties')}</span>
            <span>${allProps.length} ${this.t('propsCount')}</span>
          </div>
        `;

        const chips = document.createElement('div');
        chips.className = 'scene-prop-chips';

        allProps.forEach(({ type, item }) => {
          const isOwned =
            type === 'hat'
              ? s.unlockedHats.includes(item.id)
              : type === 'decor'
                ? s.unlockedDecor.includes(item.id)
                : type === 'bowl'
                  ? s.unlockedBowls.includes(item.id)
                  : s.unlockedFish.includes(item.id);
          const isEquipped =
            type === 'hat'
              ? s.equippedHat === item.id
              : type === 'decor'
                ? s.placedDecor.includes(item.id)
                : type === 'bowl'
                  ? s.equippedBowl === item.id
                  : s.equippedFish === item.id;
          const affordable = isUnlocked && s.merit >= item.cost;

          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `scene-prop-chip ${!isUnlocked ? 'scene-locked' : isEquipped ? 'equipped' : isOwned ? 'owned' : ''}`;

          let tagHtml = '';
          if (!isUnlocked) {
            tagHtml = `<span class="scene-prop-tag">👁️ ${this.t('preview')}</span>`;
          } else if (isEquipped) {
            tagHtml = `<span class="scene-prop-tag ok">✓</span>`;
          } else if (isOwned) {
            tagHtml = `<span class="scene-prop-tag ok">${type === 'decor' ? this.t('place') : this.t('equip')}</span>`;
          } else if (affordable) {
            tagHtml = `<span class="scene-prop-tag buy">🪷 ${item.cost}</span>`;
          } else {
            tagHtml = `<span class="scene-prop-tag">👁️ 🪷 ${item.cost}</span>`;
          }

          chip.innerHTML = `
            <span class="scene-prop-left">
              <span>${item.emoji}</span>
              <span class="scene-prop-name">${item.name[lang]}</span>
            </span>
            ${tagHtml}
          `;

          chip.addEventListener('click', () => {
            if (!isUnlocked || (!isOwned && !affordable)) {
              this.cb.onStartPreview?.({
                type,
                id: item.id,
                item,
                returnSheet: 'world',
              });
              return;
            }
            let res;
            if (type === 'hat') res = this.store.unlockOrEquipHat(item.id);
            else if (type === 'decor') res = this.store.unlockOrToggleDecor(item.id);
            else if (type === 'bowl') res = this.store.unlockOrEquipBowl(item.id);
            else res = this.store.unlockOrEquipFish(item.id);
            if (res?.ok) {
              this.cb.onUnlockOrEquip?.(res.action);
              if (type === 'fish') this.cb.onPreviewFish?.(item.id);
              if (type === 'bowl') this.cb.onPreviewBowl?.(item.id);
              if (type === 'decor' && !this.store.isAtHome()) {
                this.spawnFloatingText(
                  this.t('homeDecorSaved'),
                  window.innerWidth * 0.5,
                  window.innerHeight * 0.34,
                  'is-double'
                );
              }
            }
          });
          chips.appendChild(chip);
        });

        propsSection.appendChild(chips);
        card.appendChild(propsSection);
      }

      list.appendChild(card);
    });

    this.el.sheetBody.appendChild(list);
  },

  renderCatsSheet() {
    const s = this.store.state;
    const lang = s.lang;

    const grid = document.createElement('div');
    grid.className = 'item-grid';
    CATS.forEach((cat) => {
      const unlocked = s.unlockedCats.includes(cat.id);
      const equipped = s.equippedCat === cat.id;
      const canAfford = s.merit >= cat.cost;

      const portraitUrl = this.cb.getCatPortrait?.(cat);
      const avatarHtml = portraitUrl
        ? `<div class="item-avatar cat-portrait-avatar" style="background:${cat.swatch}2b;border-color:${cat.swatch}88"><img class="cat-face-thumb" src="${portraitUrl}" alt="${cat.name[lang]}" /></div>`
        : `<div class="item-avatar" style="background:${cat.swatch}33;border-color:${cat.swatch}">${cat.emoji}</div>`;

      const card = document.createElement('div');
      card.className = `item-card ${equipped ? 'selected' : ''}`;
      card.innerHTML = `
        <div>
          <div class="item-top">
            ${avatarHtml}
            <div class="item-meta">
              <div class="item-name">${cat.name[lang]}</div>
              <div class="item-sub">${cat.title[lang]}</div>
            </div>
          </div>
          <div class="item-desc" style="margin-top:7px">${cat.perk[lang]}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'card-action-btn equipped';
        btn.textContent = `✓ ${this.t('equipped')}`;
      } else if (unlocked) {
        btn.className = 'card-action-btn equip';
        btn.textContent = this.t('equip');
      } else if (canAfford) {
        btn.className = 'card-action-btn buy';
        btn.textContent = `${this.t('unlock')} · 🪷 ${cat.cost}`;
      } else {
        btn.className = 'card-action-btn locked';
        btn.textContent = `🔒 🪷 ${cat.cost}`;
      }
      btn.addEventListener('click', () => {
        const res = this.store.unlockOrEquipCat(cat.id);
        if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
      });
      if (!unlocked) {
        const actions = document.createElement('div');
        actions.className = 'card-actions-row';
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'card-preview-btn';
        previewBtn.textContent = `👁️ ${this.t('preview')}`;
        previewBtn.addEventListener('click', () => {
          this.cb.onStartPreview?.({
            type: 'cat',
            id: cat.id,
            item: cat,
            returnSheet: 'cats',
          });
        });
        actions.appendChild(previewBtn);
        actions.appendChild(btn);
        card.appendChild(actions);
      } else {
        card.appendChild(btn);
      }
      grid.appendChild(card);
    });
    this.el.sheetBody.appendChild(grid);
  },

  renderBandLockedSheet() {
    const prog = this.store.getBandProgress();
    const pct = Math.min(100, Math.round((prog.unlocked / prog.required) * 100));

    const box = document.createElement('div');
    box.className = 'band-locked-card';
    box.innerHTML = `
      <div style="font-size:2.4rem;margin-bottom:6px">🐱🪵🎵</div>
      <h3 style="margin:0 0 8px;font-size:1.1rem">${this.t('bandLockedTitle')}</h3>
      <p style="margin:0 0 12px;font-size:0.84rem;color:var(--ink-soft);line-height:1.45">${this.t('bandLockedDesc')}</p>
      <div class="band-progress-top" style="justify-content:center;gap:10px">
        <span>${this.t('bandProgress')}: <strong>${prog.unlocked} / ${prog.required}</strong></span>
      </div>
      <div class="band-progress-bar" style="max-width:260px;margin:8px auto 0">
        <div class="band-progress-fill" style="width:${pct}%"></div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary-btn full-btn';
    btn.textContent = `🐱 ${this.t('tabCats')} (${prog.unlocked}/${prog.required})`;
    btn.addEventListener('click', () => this.openSheet('cats'));
    box.appendChild(btn);
    this.el.sheetBody.appendChild(box);
  },

  renderSongbookSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const list = document.createElement('div');
    list.className = 'songbook-list';

    BAND_SONGS.forEach((song) => {
      const unlocked = this.store.isSongUnlocked(song);
      const selected = s.selectedSongId === song.id;
      const scene = getSceneById(song.sceneId);
      const country = getCountryById(song.countryId);

      const row = document.createElement('div');
      row.className = `song-row ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`;
      row.innerHTML = `
        <div class="song-row-left">
          <div class="scene-emoji-badge" style="width:40px;height:40px;font-size:1.25rem">${song.emoji}</div>
          <div>
            <div class="song-row-title">${song.title[lang]}</div>
            <div class="song-row-sub">${country.flag} ${scene.name[lang]} · ${song.subtitle[lang]}</div>
          </div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (unlocked) {
        btn.className = `scene-action-btn ${selected && s.bandPlaying ? 'visiting' : 'buy'}`;
        btn.textContent = selected && s.bandPlaying ? `⏸ ${this.t('bandPause')}` : `▶ ${this.t('bandPlay')}`;
        btn.addEventListener('click', () => {
          if (selected && s.bandPlaying) {
            this.store.setBandPlaying(false);
          } else {
            this.store.setSelectedSong(song.id, { autoStart: true });
            this.closeSheet();
          }
        });
      } else {
        btn.className = 'scene-action-btn visit';
        btn.textContent = `🔒 ${this.t('goToScene')}`;
        btn.addEventListener('click', () => this.jumpToScene(song.sceneId));
      }

      row.appendChild(btn);
      list.appendChild(row);
    });

    this.el.sheetBody.appendChild(list);
  },

  renderStyleSheet() {
    const s = this.store.state;
    const lang = s.lang;

    if (this.styleSubtab === 'hats') {
      this.renderUnlockGrid(
        HATS,
        s.unlockedHats,
        s.equippedHat,
        (id) => {
          const res = this.store.unlockOrEquipHat(id);
          if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
        },
        'hat'
      );
    } else if (this.styleSubtab === 'fish') {
      this.renderUnlockGrid(
        FISH_SKINS,
        s.unlockedFish,
        s.equippedFish,
        (id) => {
          const res = this.store.unlockOrEquipFish(id);
          if (res.ok) {
            this.cb.onUnlockOrEquip?.(res.action);
            this.cb.onPreviewFish?.(id);
          }
        },
        'fish'
      );
    } else if (this.styleSubtab === 'bowls') {
      this.renderUnlockGrid(
        BOWL_SKINS,
        s.unlockedBowls,
        s.equippedBowl,
        (id) => {
          const res = this.store.unlockOrEquipBowl(id);
          if (res.ok) {
            this.cb.onUnlockOrEquip?.(res.action);
            this.cb.onPreviewBowl?.(id);
          }
        },
        'bowl'
      );
    } else if (this.styleSubtab === 'decor') {
      if (!this.store.isAtHome()) {
        const notice = document.createElement('div');
        notice.className = 'home-decor-notice';
        notice.innerHTML = `<span>🏠 ${this.t('homeDecorNotice')}</span>`;
        const goBtn = document.createElement('button');
        goBtn.type = 'button';
        goBtn.className = 'scene-action-btn buy';
        goBtn.textContent = `🏠 ${this.t('goHome')}`;
        goBtn.addEventListener('click', () => {
          this.store.goHome();
          this.cb.onUnlockOrEquip?.('equipped');
        });
        notice.appendChild(goBtn);
        this.el.sheetBody.appendChild(notice);
      }

      const grid = document.createElement('div');
      grid.className = 'item-grid';
      SHRINE_DECOR.forEach((item) => {
        const unlocked = s.unlockedDecor.includes(item.id);
        const sceneUnlocked = this.store.isSceneUnlocked(item.sceneId);
        const placed = s.placedDecor.includes(item.id);
        const canAfford = s.merit >= item.cost;
        const scene = getSceneById(item.sceneId);
        const country = getCountryById(scene.countryId);

        const card = document.createElement('div');
        card.className = `item-card ${placed ? 'selected' : ''}`;
        card.innerHTML = `
          <div>
            <div class="item-top">
              <div class="item-avatar">${item.emoji}</div>
              <div class="item-meta">
                <div class="item-name">${item.name[lang]}</div>
                <div class="scene-req-pill">${country.flag} ${scene.name[lang]}</div>
              </div>
            </div>
            <div class="item-desc" style="margin-top:7px">${item.desc[lang]}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.type = 'button';
        if (unlocked && placed) {
          btn.className = 'card-action-btn equipped';
          btn.textContent = `✓ ${this.t('placed')}`;
          btn.addEventListener('click', () => {
            const res = this.store.unlockOrToggleDecor(item.id);
            if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
          });
        } else if (unlocked) {
          btn.className = 'card-action-btn equip';
          btn.textContent = this.t('place');
          btn.addEventListener('click', () => {
            const res = this.store.unlockOrToggleDecor(item.id);
            if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
          });
        } else if (!sceneUnlocked) {
          btn.className = 'card-action-btn locked';
          btn.textContent = `🔒 ${this.t('goToScene')}`;
          btn.addEventListener('click', () => this.jumpToScene(item.sceneId));
        } else if (canAfford) {
          btn.className = 'card-action-btn buy';
          btn.textContent = `${this.t('unlock')} · 🪷 ${item.cost}`;
          btn.addEventListener('click', () => {
            const res = this.store.unlockOrToggleDecor(item.id);
            if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
          });
        } else {
          btn.className = 'card-action-btn locked';
          btn.textContent = `🔒 🪷 ${item.cost}`;
        }
        if (!unlocked) {
          const actions = document.createElement('div');
          actions.className = 'card-actions-row';
          const previewBtn = document.createElement('button');
          previewBtn.type = 'button';
          previewBtn.className = 'card-preview-btn';
          previewBtn.textContent = `👁️ ${this.t('preview')}`;
          previewBtn.addEventListener('click', () => {
            this.cb.onStartPreview?.({
              type: 'decor',
              id: item.id,
              item,
              returnSheet: 'style',
              returnSubtab: 'decor',
            });
          });
          actions.appendChild(previewBtn);
          actions.appendChild(btn);
          card.appendChild(actions);
        } else {
          card.appendChild(btn);
        }
        grid.appendChild(card);
      });
      this.el.sheetBody.appendChild(grid);
    } else if (this.styleSubtab === 'mood') {
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      ATMOSPHERES.forEach((atmo) => {
        const active = s.atmosphere === atmo.id;
        const card = document.createElement('div');
        card.className = `item-card ${active ? 'selected' : ''}`;
        card.innerHTML = `
          <div class="item-top">
            <div class="item-avatar" style="background:linear-gradient(135deg,${atmo.bgTop},${atmo.bgBottom})">${atmo.emoji}</div>
            <div class="item-meta">
              <div class="item-name">${atmo.name[lang]}</div>
            </div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `card-action-btn ${active ? 'equipped' : 'equip'}`;
        btn.textContent = active ? `✓ ${this.t('active')}` : this.t('use');
        btn.addEventListener('click', () => this.store.setAtmosphere(atmo.id));
        if (!unlocked) {
          const actions = document.createElement('div');
          actions.className = 'card-actions-row';
          const previewBtn = document.createElement('button');
          previewBtn.type = 'button';
          previewBtn.className = 'card-preview-btn';
          previewBtn.textContent = `👁️ ${this.t('preview')}`;
          previewBtn.addEventListener('click', () => {
            this.cb.onStartPreview?.({
              type: 'decor',
              id: item.id,
              item,
              returnSheet: 'style',
              returnSubtab: 'decor',
            });
          });
          actions.appendChild(previewBtn);
          actions.appendChild(btn);
          card.appendChild(actions);
        } else {
          card.appendChild(btn);
        }
        grid.appendChild(card);
      });
      this.el.sheetBody.appendChild(grid);
    }
  },

  renderFortunesSheet() {
    const s = this.store.state;
    const lang = s.lang;
    if (s.collectedFortunes.length === 0) {
      const msg = document.createElement('div');
      msg.className = 'fortune-empty-state';
      msg.innerHTML = `<div style="font-size:2.2rem;margin-bottom:8px">🎋</div><div>${this.t('fortuneEmpty')}</div>`;
      this.el.sheetBody.appendChild(msg);
    }
    const grid = document.createElement('div');
    grid.className = 'fortune-album-grid';
    FORTUNES.forEach((f) => {
      const owned = s.collectedFortunes.includes(f.id);
      const card = document.createElement('div');
      if (!owned) {
        card.className = 'slip-mini uncollected';
        card.textContent = '🎋 ???';
      } else {
        card.className = 'slip-mini';
        card.innerHTML = `
          <div class="slip-mini-head">
            <span>${I18N[lang].rarity[f.rarity]}</span>
            <span>${f.emoji}</span>
          </div>
          <div class="slip-mini-title">${f.title[lang]}</div>
          <div class="slip-mini-body">${f.body[lang]}</div>
        `;
      }
      grid.appendChild(card);
    });
    this.el.sheetBody.appendChild(grid);
  },

  renderUnlockGrid(list, unlockedIds, equippedId, onClickItem, itemType = null) {
    const s = this.store.state;
    const lang = s.lang;
    const grid = document.createElement('div');
    grid.className = 'item-grid';

    list.forEach((item) => {
      const unlocked = unlockedIds.includes(item.id);
      const sceneUnlocked = this.store.isSceneUnlocked(item.sceneId);
      const equipped = equippedId === item.id;
      const canAfford = s.merit >= item.cost;
      const scene = item.sceneId ? getSceneById(item.sceneId) : null;
      const country = scene ? getCountryById(scene.countryId) : null;

      const card = document.createElement('div');
      card.className = `item-card ${equipped ? 'selected' : ''}`;
      card.innerHTML = `
        <div>
          <div class="item-top">
            <div class="item-avatar">${item.emoji}</div>
            <div class="item-meta">
              <div class="item-name">${item.name[lang]}</div>
              ${scene ? `<div class="scene-req-pill">${country.flag} ${scene.name[lang]}</div>` : ''}
            </div>
          </div>
          <div class="item-desc" style="margin-top:7px">${item.desc[lang]}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'card-action-btn equipped';
        btn.textContent = `✓ ${this.t('equipped')}`;
        btn.addEventListener('click', () => onClickItem(item.id));
      } else if (unlocked) {
        btn.className = 'card-action-btn equip';
        btn.textContent = this.t('equip');
        btn.addEventListener('click', () => onClickItem(item.id));
      } else if (!sceneUnlocked) {
        btn.className = 'card-action-btn locked';
        btn.textContent = `🔒 ${this.t('goToScene')}`;
        btn.addEventListener('click', () => this.jumpToScene(item.sceneId));
      } else if (canAfford) {
        btn.className = 'card-action-btn buy';
        btn.textContent = `${this.t('unlock')} · 🪷 ${item.cost}`;
        btn.addEventListener('click', () => onClickItem(item.id));
      } else {
        btn.className = 'card-action-btn locked';
        btn.textContent = `🔒 🪷 ${item.cost}`;
      }

      if (!unlocked && itemType) {
        const actions = document.createElement('div');
        actions.className = 'card-actions-row';
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'card-preview-btn';
        previewBtn.textContent = `👁️ ${this.t('preview')}`;
        previewBtn.addEventListener('click', () => {
          this.cb.onStartPreview?.({
            type: itemType,
            id: item.id,
            item,
            returnSheet: 'style',
            returnSubtab: this.styleSubtab,
          });
        });
        actions.appendChild(previewBtn);
        actions.appendChild(btn);
        card.appendChild(actions);
      } else {
        card.appendChild(btn);
      }
      grid.appendChild(card);
    });

    this.el.sheetBody.appendChild(grid);
  }
};
