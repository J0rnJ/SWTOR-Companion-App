// =========================================
// 1. HELPER: Convert OriginStory to Icon Path
// e.g. "Sith Inquisitor" -> "assets/class-icons/sith-inquisitor.png"
// =========================================
function getClassIconPath(originStory) {
    if (!originStory) return '';
    const slug = originStory.trim().toLowerCase().replace(/\s+/g, '-');
    return `assets/class-icons/${slug}.png`;
}

// =========================================
// 2. BUILD MAIN INNER CARD (Shay or Zan)
// =========================================
function createDuoCard(character, ownerClass) {
    const card = document.createElement('div');
    card.className = `duo-card ${ownerClass}`;

    // Combine Primary & Secondary Combat Styles cleanly
    const combatStyle = character.SecondaryCombatStyle
        ? `${character.PrimaryCombatStyle} / ${character.SecondaryCombatStyle}`
        : character.PrimaryCombatStyle;

    // Fallback when CurrentlyBusy is blank
    const statusText = character.CurrentlyBusy || 'Waiting for new story';
    const iconPath = getClassIconPath(character.OriginStory);

    card.innerHTML = `
        <div class="card-background" style="background-image: url('${iconPath}');"></div>
        <div class="card-content">
            <h3 class="char-name">${character.CharacterName}</h3>
            <div class="info-group-level">
                <span class="title-badge">${character.Title || 'No Title'}</span>
                <span class="level-badge">Level ${character.Level}</span>
            </div>
            <div class="info-group-detail">
                <span class="badge-game-mode">Game Mode: ${character.GameMode}</span>
                <span class="badge-origin-class">Origin: ${character.OriginStory}</span>
            </div>
            <div class="info-group-status">
                <span class="badge-combat-style">Combat Style: ${combatStyle}</span>
                <span class="badge-state">Status: ${statusText}</span>
            </div>
        </div>
    `;

    return card;
}

// =========================================
// 3. BUILD GUEST MINI-CARD (Member C / D)
// =========================================
function createGuestCard(guest) {
    const card = document.createElement('div');
    card.className = 'guest-card';

    const iconPath = getClassIconPath(guest.OriginStory);

    card.innerHTML = `
        <div class="card-background" style="background-image: url('${iconPath}');"></div>
        <div class="guest-content">
            <span class="guest-name">${guest.CharacterName}</span>
            <div class="guest-meta">
                <span>Level ${guest.Level}</span>
                <span class="guest-dot">•</span>
                <span>${guest.OriginStory}</span>
            </div>
        </div>
    `;

    return card;
}

// =========================================
// 4. BUILD OUTER SQUAD CARD (.shared-view)
// =========================================
export function createSquadCard(squad) {
    const section = document.createElement('section');
    const factionClass = squad.faction.toLowerCase() === 'imperial'
        ? 'faction-imperial'
        : 'faction-republic';

    section.className = `shared-view ${factionClass}`;

    // Optional Group Title (only added for Groups that have a Title)
    if (squad.title) {
        const titleEl = document.createElement('h2');
        titleEl.className = 'group-title';
        titleEl.textContent = squad.title;
        section.appendChild(titleEl);
    }

    // Main 2 Cards Row (Shay & Zan)
    const squadRow = document.createElement('div');
    squadRow.className = 'squad-cards';

    if (squad.shayChar) squadRow.appendChild(createDuoCard(squad.shayChar, 'owner-shay'));
    if (squad.zanChar) squadRow.appendChild(createDuoCard(squad.zanChar, 'owner-zan'));

    section.appendChild(squadRow);

    // Optional Guest Mini-Cards Row (1 for Trio, 2 for Quadro)
    if (squad.guests && squad.guests.length > 0) {
        const guestRow = document.createElement('div');
        guestRow.className = 'guest-row';

        squad.guests.forEach((guest) => {
            guestRow.appendChild(createGuestCard(guest));
        });

        section.appendChild(guestRow);
    }

    return section;
}