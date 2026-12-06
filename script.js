// --- Global State ---
let activeKeys = [
    { id: 1, key: "ABCD-1234-EFGH", usesLeft: 5, expiresAt: Date.now() + (24 * 60 * 60 * 1000) } // Sample key
];
let globalRedirectUrl = "";

// --- General Modal Logic ---
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    const content = modal.querySelector('.modal-content');
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
    }, 10);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    const content = modal.querySelector('.modal-content');
    modal.classList.add('opacity-0');
    content.classList.remove('scale-100');
    content.classList.add('scale-95');
    setTimeout(() => modal.classList.add('hidden'), 300);
}

// Close modals when clicking outside
document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => { 
        if (e.target === modal) closeModal(modal.id); 
    });
});

// --- User Page Logic ---
function validateUserKey() {
    const input = document.getElementById('userKeyInput').value.trim().toUpperCase();
    const errorMsg = document.getElementById('keyErrorMsg');
    
    if(!input) return;

    const keyData = activeKeys.find(k => k.key === input && k.expiresAt > Date.now() && k.usesLeft > 0);

    if (keyData) {
        // Deduct usage
        keyData.usesLeft -= 1;
        errorMsg.classList.add('hidden');
        document.getElementById('userKeyInput').value = '';
        renderAdminTable(); // Update admin table instantly

        // Check for Redirect
        if (globalRedirectUrl && globalRedirectUrl.trim() !== "") {
            // Force redirect
            window.location.href = globalRedirectUrl.trim();
        } else {
            // Fallback if no URL is set
            alert(`Access Granted! You have ${keyData.usesLeft} uses remaining on this key.`);
        }
    } else {
        errorMsg.classList.remove('hidden');
    }
}

// --- Admin Auth Logic ---
function openAdminModal() {
    document.getElementById('loginError').classList.add('hidden');
    document.getElementById('adminEmail').value = '';
    document.getElementById('adminPass').value = '';
    openModal('adminModal');
}

function checkAdminLogin() {
    const email = document.getElementById('adminEmail').value;
    const pass = document.getElementById('adminPass').value;

    if (email === "namoc766@gmail.com" && pass === "namonamo") {
        closeModal('adminModal');
        document.getElementById('adminDashboard').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        renderAdminTable();
    } else {
        document.getElementById('loginError').classList.remove('hidden');
    }
}

function logoutAdmin() {
    document.getElementById('adminDashboard').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// --- Admin Key Generation Logic ---
function generateKey() {
    const customKey = document.getElementById('newKeyText').value.trim().toUpperCase();
    const validityHours = parseInt(document.getElementById('newKeyValidity').value);
    const uses = parseInt(document.getElementById('newKeyUses').value);

    const keyString = customKey || `KEY-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const expiryTime = Date.now() + (validityHours * 60 * 60 * 1000);

    activeKeys.push({
        id: Date.now(),
        key: keyString,
        usesLeft: uses,
        expiresAt: expiryTime
    });

    document.getElementById('newKeyText').value = '';
    const msg = document.getElementById('keyGenMsg');
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 3000);
    
    renderAdminTable();
}

function deleteKey(id) {
    if(confirm("Are you sure you want to revoke this key?")) {
        activeKeys = activeKeys.filter(k => k.id !== id);
        renderAdminTable();
    }
}

function renderAdminTable() {
    const tbody = document.getElementById('keysTableBody');
    const noMsg = document.getElementById('noKeysMsg');
    tbody.innerHTML = '';

    // Filter out expired keys
    activeKeys = activeKeys.filter(k => k.expiresAt > Date.now());

    if(activeKeys.length === 0) {
        noMsg.classList.remove('hidden');
        return;
    } else {
        noMsg.classList.add('hidden');
    }

    activeKeys.forEach(k => {
        const timeLeftMs = k.expiresAt - Date.now();
        const hoursLeft = Math.floor(timeLeftMs / (1000 * 60 * 60));
        const minsLeft = Math.floor((timeLeftMs % (1000 * 60 * 60)) / (1000 * 60));
        
        const timeStr = hoursLeft > 0 ? `${hoursLeft}h ${minsLeft}m` : `${minsLeft}m`;

        const tr = document.createElement('tr');
        tr.className = "border-b border-gray-50 hover:bg-gray-50";
        tr.innerHTML = `
            <td class="py-3 px-4 font-mono font-bold text-gray-800">${k.key}</td>
            <td class="py-3 px-4"><span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">${k.usesLeft} uses</span></td>
            <td class="py-3 px-4 text-sm text-gray-600">${timeStr}</td>
            <td class="py-3 px-4 text-right">
                <button onclick="deleteKey(${k.id})" class="text-red-500 hover:text-red-700 text-sm font-semibold">Revoke</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Admin Settings Logic ---
function saveRedirectUrl() {
    globalRedirectUrl = document.getElementById('redirectUrl').value;
}

function toggleFreeKeyState() {
    const isChecked = document.getElementById('toggleFreeKey').checked;
    const btn = document.getElementById('freeKeyBtn');
    if(isChecked) {
        btn.classList.remove('hidden');
    } else {
        btn.classList.add('hidden');
    }
}

function toggleNMCState() {
    const isChecked = document.getElementById('toggleNMC').checked;
    const nmcCard = document.getElementById('providerNMC');
    if(isChecked) {
        nmcCard.classList.add('hidden-provider');
    } else {
        nmcCard.classList.remove('hidden-provider');
    }
}

function updateProviderLinks() {
    const lvUrl = document.getElementById('linkvertiseUrl').value || '#';
    const llUrl = document.getElementById('lootlabsUrl').value || '#';
    
    document.getElementById('providerLinkvertise').href = lvUrl;
    document.getElementById('providerLootlabs').href = llUrl;
}