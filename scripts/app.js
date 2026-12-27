import { CONFIG, loadAllSheetData } from './data-loader.js';
import { createSquadCard } from './renderer.js';

const loginBtn = document.getElementById('login-btn');
const statusMsg = document.getElementById('status-msg');
const appMain = document.querySelector('.app-main');
const repColumn = document.querySelector('.rep-column');
const impColumn = document.querySelector('.imp-column');

const TOKEN_KEY = 'swtor_google_token';
const EXPIRY_KEY = 'swtor_token_expiry';

let tokenClient;

// =========================================
// 1. TOKEN STORAGE HELPERS
// =========================================
function saveToken(token, expiresInSeconds) {
    const expiryTime = Date.now() + (expiresInSeconds - 60) * 1000;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(EXPIRY_KEY, expiryTime.toString());
}

function getValidToken() {
    const token = localStorage.getItem(TOKEN_KEY);
    const expiry = Number(localStorage.getItem(EXPIRY_KEY) || 0);
    if (token && Date.now() < expiry) {
        return token;
    }
    return null;
}

// =========================================
// 2. INITIALIZE GOOGLE SIGN-IN & AUTO-LOAD
// =========================================
window.addEventListener('load', () => {
    tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CONFIG.CLIENT_ID,
        scope: CONFIG.SCOPES,
        callback: async (tokenResponse) => {
            if (tokenResponse.error) {
                statusMsg.textContent = `Login failed: ${tokenResponse.error}`;
                return;
            }

            saveToken(tokenResponse.access_token, tokenResponse.expires_in);
            await fetchAndRenderApp(tokenResponse.access_token);
        }
    });

    const existingToken = getValidToken();
    if (existingToken) {
        fetchAndRenderApp(existingToken);
    }

    loginBtn.addEventListener('click', () => {
        const activeToken = getValidToken();
        if (activeToken) {
            fetchAndRenderApp(activeToken);
        } else {
            tokenClient.requestAccessToken({ prompt: '' });
        }
    });
});

// =========================================
// 3. HELPER: Find Character Object by Name
// =========================================
function findCharacter(list, name) {
    if (!name) return null;
    return list.find(
        (item) => item.CharacterName.toLowerCase() === name.trim().toLowerCase()
    ) || null;
}

// =========================================
// 4. FETCH DATA & RENDER BOTH FACTIONS
// =========================================
async function fetchAndRenderApp(accessToken) {
    try {
        statusMsg.textContent = 'Accessing Holo-Net records...';
        loginBtn.textContent = 'Sync Data';

        const sheets = await loadAllSheetData(accessToken);

        repColumn.innerHTML = '';
        impColumn.innerHTML = '';

        const allSquads = [];

        // A. Process Named Groups (Duos, Trios, Quadros)
        sheets.Groups.forEach((group) => {
            const shayChar = findCharacter(sheets.Shay, group.Shay);
            const zanChar = findCharacter(sheets.Zan, group.Zan);
            if (!shayChar && !zanChar) return;

            const guests = [group['Member C'], group['Member D']]
                .map((guestName) => findCharacter(sheets.Guests, guestName))
                .filter(Boolean);

            const faction = (shayChar || zanChar).Faction;

            allSquads.push({
                title: group.Title,
                faction,
                shayChar,
                zanChar,
                guests
            });
        });

        // B. Process Daily RotationList Duos
        sheets.RotationList.forEach((row) => {
            const shayChar = findCharacter(sheets.Shay, row.Shay);
            const zanChar = findCharacter(sheets.Zan, row.Zan);
            if (!shayChar && !zanChar) return;

            const faction = (shayChar || zanChar).Faction;

            allSquads.push({
                title: '',
                faction,
                shayChar,
                zanChar,
                guests: []
            });
        });

        // C. Sort into Republic (Left) & Imperial (Right) Columns
        allSquads.forEach((squad) => {
            const cardElement = createSquadCard(squad);
            if (squad.faction.toLowerCase() === 'imperial') {
                impColumn.appendChild(cardElement);
            } else {
                repColumn.appendChild(cardElement);
            }
        });
        
        appMain.classList.add('is-loaded');

        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        statusMsg.textContent = `Synced ${allSquads.length} squads (${now})`;
    } catch (error) {
        console.error(error);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(EXPIRY_KEY);
        loginBtn.textContent = 'Sign in with Google';
        statusMsg.textContent = error.message;
    }
}
