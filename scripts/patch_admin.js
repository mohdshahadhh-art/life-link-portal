const fs = require('fs');
const path = require('path');

const adminHtmlPath = path.join(__dirname, '..', 'public', 'admin.html');
let html = fs.readFileSync(adminHtmlPath, 'utf8');

// 1. ADD TAB 5 BUTTON TO NAV
const navOld = `<button class="nav-tab" onclick="switchTab('settings')">// 04 GOOGLE OAUTH & CONFIG</button>
      </div>`;

const navNew = `<button class="nav-tab" onclick="switchTab('settings')">// 04 GOOGLE OAUTH & CONFIG</button>
        <button class="nav-tab" onclick="switchTab('bloodbanks')">// 05 BLOOD BANK INVENTORIES (<span id="tab-count-bloodbanks">4</span>)</button>
      </div>`;

html = html.replace(navOld, navNew);

// 2. ADD TAB 5 PANE AND DISPATCH MODAL AFTER TAB 4
const tab4End = `              <button type="button" class="btn btn-danger" onclick="resetDatabase()">Reset to Seed State</button>
            </div>
          </form>
        </div>
      </div>

    </div>`;

const tab5AndModal = `              <button type="button" class="btn btn-danger" onclick="resetDatabase()">Reset to Seed State</button>
            </div>
          </form>
        </div>
      </div>

      <!-- TAB 5: BLOOD BANK INVENTORIES -->
      <div id="tab-pane-bloodbanks" style="display: none;">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title display">Hospital Blood Bank Stock Administration</h3>
              <p style="font-size: 0.82rem; color: var(--text-muted);">Inspect and edit real-time unit reserves across certified hospital blood centers.</p>
            </div>
            <button class="btn btn-secondary btn-sm mono" onclick="loadData()">↻ Refresh Inventory</button>
          </div>

          <div id="admin-bloodbanks-container" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(440px, 1fr)); gap: 20px;">
            <!-- Rendered by JS -->
          </div>
        </div>
      </div>

    </div>

    <!-- Modal: Admin Multi-Channel Dispatch Result Monitor -->
    <div id="admin-modal-dispatch" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 9999; align-items: center; justify-content: center; padding: 20px;">
      <div style="background: var(--surface); border: 1px solid var(--border); border-radius: 10px; max-width: 620px; width: 100%; padding: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.8);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <div>
            <span class="mono" style="font-size: 0.72rem; color: var(--primary); font-weight: 800;">// DISPATCH TRANSMISSION TELEMETRY</span>
            <h3 class="display" style="font-size: 1.2rem; color: var(--text);">🚨 15km Multi-Channel Broadcast Report</h3>
          </div>
          <button onclick="document.getElementById('admin-modal-dispatch').style.display='none'" style="background: none; border: none; font-size: 1.4rem; color: var(--text-muted); cursor: pointer;">&times;</button>
        </div>
        <div id="admin-dispatch-content" class="mono" style="font-size: 0.82rem;">
          <!-- Populated by JS -->
        </div>
        <div style="margin-top: 18px; text-align: right;">
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('admin-modal-dispatch').style.display='none'">Close</button>
        </div>
      </div>
    </div>`;

html = html.replace(tab4End, tab5AndModal);

// 3. IN JAVASCRIPT: Add allBloodBanks variable
html = html.replace('let allRequests = [];', 'let allRequests = [];\n    let allBloodBanks = [];');

// In loadData: fetch bloodbanks
const loadDataOld = `        const [usersRes, reqRes, statsRes] = await Promise.all([
          fetch('/api/donors').then(r => r.json()),
          fetch('/api/requests').then(r => r.json()),
          fetch('/api/admin/stats').then(r => r.json())
        ]);

        allUsers = usersRes;
        allRequests = reqRes;

        renderKPIs(statsRes);
        renderCoverage();
        renderDonorsTable();
        renderRequestsTable();
        renderLogs(statsRes.activityLogs || []);`;

const loadDataNew = `        const [usersRes, reqRes, statsRes, bbRes] = await Promise.all([
          fetch('/api/donors').then(r => r.json()),
          fetch('/api/requests').then(r => r.json()),
          fetch('/api/admin/stats').then(r => r.json()),
          fetch('/api/bloodbanks').then(r => r.json()).catch(() => [])
        ]);

        allUsers = usersRes;
        allRequests = reqRes;
        allBloodBanks = Array.isArray(bbRes) ? bbRes : [];

        renderKPIs(statsRes);
        renderCoverage();
        renderDonorsTable();
        renderRequestsTable();
        renderBloodBanksTable();
        renderLogs(statsRes.activityLogs || []);
        const bbCountEl = document.getElementById('tab-count-bloodbanks');
        if (bbCountEl) bbCountEl.innerText = allBloodBanks.length;`;

html = html.replace(loadDataOld, loadDataNew);

// Add fallback bloodbanks in catch block
const loadDataCatchOld = `        renderKPIs(stats);
        renderCoverage();
        renderDonorsTable();
        renderRequestsTable();
        renderLogs([]);`;

const loadDataCatchNew = `        allBloodBanks = [
          { id: 'BB-KVG', name: 'KVG Hospital Central Blood Bank', city: 'Sullia', contact: '+91 94481 12345', lat: 12.5649, lng: 75.3892, inventory: { 'A+': 8, 'A-': 3, 'B+': 12, 'B-': 2, 'AB+': 4, 'AB-': 1, 'O+': 15, 'O-': 2 } },
          { id: 'BB-WENLOCK', name: 'Wenlock Regional Blood Centre', city: 'Mangalore', contact: '+91 94482 23456', lat: 12.9141, lng: 74.8560, inventory: { 'A+': 20, 'A-': 6, 'B+': 25, 'B-': 5, 'AB+': 10, 'AB-': 3, 'O+': 32, 'O-': 4 } },
          { id: 'BB-ADARSHA', name: 'Adarsha Hospital Blood Storage', city: 'Puttur', contact: '+91 94483 34567', lat: 12.7667, lng: 75.2000, inventory: { 'A+': 5, 'A-': 1, 'B+': 7, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 9, 'O-': 1 } },
          { id: 'BB-KMC', name: 'KMC Hospital Blood Bank', city: 'Mangalore', contact: '+91 94484 45678', lat: 12.8700, lng: 74.8800, inventory: { 'A+': 18, 'A-': 4, 'B+': 22, 'B-': 4, 'AB+': 8, 'AB-': 2, 'O+': 28, 'O-': 5 } }
        ];
        renderKPIs(stats);
        renderCoverage();
        renderDonorsTable();
        renderRequestsTable();
        renderBloodBanksTable();
        renderLogs([]);
        const bbCountEl2 = document.getElementById('tab-count-bloodbanks');
        if (bbCountEl2) bbCountEl2.innerText = allBloodBanks.length;`;

html = html.replace(loadDataCatchOld, loadDataCatchNew);

// Update renderRequestsTable to include 🚨 Dispatch (15km) button
const reqTableOld = `          <td>
            <button class="btn btn-danger btn-sm" onclick="deleteRequest('\${r.id}')">Delete</button>
          </td>`;

const reqTableNew = `          <td>
            <div style="display: flex; gap: 4px;">
              <button class="btn btn-primary btn-sm" onclick="triggerAdminDispatch('\${r.id}')">🚨 Dispatch (15km)</button>
              <button class="btn btn-danger btn-sm" onclick="deleteRequest('\${r.id}')">✕</button>
            </div>
          </td>`;

html = html.replace(reqTableOld, reqTableNew);

// Update renderDonorsTable to include Medical Screening badge
const donorVerifyBadgeOld = `        const verifyBadge = user.isVerified
          ? \`<span class="badge badge-verified">✓ VERIFIED</span>\`
          : \`<span class="badge badge-unverified">⏳ AWAITING</span>\`;`;

const donorVerifyBadgeNew = `        const verifyBadge = user.isVerified
          ? \`<span class="badge badge-verified">✓ VERIFIED</span>\`
          : \`<span class="badge badge-unverified">⏳ AWAITING</span>\`;

        const screeningBadge = (user.medicalScreening && user.medicalScreening.cleared)
          ? \`<span class="badge" style="background:rgba(16,185,129,0.15); color:#10b981; border:1px solid rgba(16,185,129,0.3); font-size:0.65rem;">✓ MED-CLEARED</span>\`
          : \`<span class="badge" style="background:rgba(239,68,68,0.15); color:#f87171; border:1px solid rgba(239,68,68,0.3); font-size:0.65rem;">UNSCREENED</span>\`;`;

html = html.replace(donorVerifyBadgeOld, donorVerifyBadgeNew);

const donorVerifyTdOld = `<td>\${verifyBadge}</td>`;
const donorVerifyTdNew = `<td><div>\${verifyBadge}</div><div style="margin-top:4px;">\${screeningBadge}</div></td>`;
html = html.replace(donorVerifyTdOld, donorVerifyTdNew);

// Append Blood Bank & Dispatch handlers to <script>
const adminHelpers = `
    // --- BLOOD BANK INVENTORY ADMINISTRATION ---
    function renderBloodBanksTable() {
      const container = document.getElementById('admin-bloodbanks-container');
      if (!container) return;

      if (!allBloodBanks || allBloodBanks.length === 0) {
        container.innerHTML = '<div style="color:var(--text-muted); padding:20px;">No registered hospital blood centers.</div>';
        return;
      }

      container.innerHTML = allBloodBanks.map(bb => {
        const inv = bb.inventory || {};
        const totalUnits = Object.values(inv).reduce((a, b) => a + (parseInt(b) || 0), 0);

        return \`
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 8px; padding: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
              <div>
                <h4 class="display" style="font-size: 1.15rem; color: var(--text);">\${bb.name}</h4>
                <div class="mono" style="font-size: 0.72rem; color: var(--text-muted);">ID: \${bb.id} • 📍 \${bb.city} • Desk: \${bb.contact}</div>
              </div>
              <span class="badge" style="background: rgba(2,132,199,0.2); color: #38bdf8; font-weight: 800; border: 1px solid rgba(2,132,199,0.4);">
                \${totalUnits} Units Total
              </span>
            </div>

            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px;">
              \${ALL_GROUPS.map(grp => {
                const count = inv[grp] !== undefined ? inv[grp] : 0;
                const isLow = count < 4;
                return \`
                  <div style="background: #09090b; border: 1px solid \${isLow ? 'rgba(239,68,68,0.5)' : 'var(--border)'}; border-radius: 6px; padding: 6px 8px; text-align: center;">
                    <span class="mono" style="font-size: 0.75rem; font-weight: 800; color: \${isLow ? '#f87171' : 'var(--primary)'}; display: block;">\${grp}</span>
                    <input type="number" id="stock-\${bb.id}-\${grp.replace(/[^a-zA-Z0-9]/g,'')}" class="input-field mono" value="\${count}" min="0" max="999" style="padding: 4px; text-align: center; font-size: 0.85rem; height: 30px; margin-top: 4px;">
                  </div>
                \`;
              }).join('')}
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="mono" style="font-size: 0.7rem; color: var(--text-dim);">Coordinates: \${bb.lat}, \${bb.lng}</span>
              <button class="btn btn-primary btn-sm" onclick="saveBloodBankInventory('\${bb.id}')">💾 Save Stock Units</button>
            </div>
          </div>
        \`;
      }).join('');
    }

    async function saveBloodBankInventory(id) {
      const updatedInv = {};
      ALL_GROUPS.forEach(grp => {
        const inputId = \`stock-\${id}-\${grp.replace(/[^a-zA-Z0-9]/g,'')}\`;
        const el = document.getElementById(inputId);
        if (el) {
          updatedInv[grp] = parseInt(el.value) || 0;
        }
      });

      try {
        const res = await fetch(\`/api/bloodbanks/\${id}\`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ inventory: updatedInv })
        });
        if (!res.ok) throw new Error('Update failed');
        showToast(\`Stock inventory for \${id} updated successfully!\`);
        loadData();
      } catch (err) {
        alert('Could not update blood bank inventory: ' + err.message);
      }
    }

    // --- ADMIN EMERGENCY DISPATCH (15KM MULTI-CHANNEL) ---
    async function triggerAdminDispatch(requestId) {
      const modal = document.getElementById('admin-modal-dispatch');
      const content = document.getElementById('admin-dispatch-content');
      modal.style.display = 'flex';
      content.innerHTML = '<div style="color:var(--text-muted); padding:20px 0;">⚡ Transmitting multi-channel alerts (SMS, WhatsApp, Email) to suitable donors within 15km...</div>';

      try {
        const res = await fetch(\`/api/requests/\${requestId}/dispatch\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ channels: ['sms', 'whatsapp', 'email'] })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Dispatch error');

        let emailPreviewHtml = '';
        if (data.channels.email.previewUrls && data.channels.email.previewUrls.length > 0) {
          emailPreviewHtml = \`
            <div style="margin-top: 8px; padding: 8px; background: rgba(2,132,199,0.1); border: 1px solid rgba(2,132,199,0.3); border-radius: 4px;">
              <strong>📧 Nodemailer Test Inbox Preview:</strong><br>
              <a href="\${data.channels.email.previewUrls[0]}" target="_blank" style="color: #38bdf8; text-decoration: underline;">Open Ethereal HTML Email Preview ↗</a>
            </div>
          \`;
        }

        let waListHtml = '';
        if (data.channels.whatsapp.dispatched && data.channels.whatsapp.dispatched.length > 0) {
          waListHtml = \`
            <div style="margin-top: 12px;">
              <strong style="color: #34d399; font-size: 0.8rem; display: block; margin-bottom: 6px;">📲 1-Click WhatsApp Direct Emergency Dispatch:</strong>
              <div style="display: flex; flex-direction: column; gap: 6px;">
                \${data.channels.whatsapp.dispatched.map(item => \`
                  <a href="\${item.url}" target="_blank" class="btn btn-sm" style="background: rgba(34,197,94,0.15); color: #4ade80; border: 1px solid rgba(34,197,94,0.3); text-decoration: none; justify-content: space-between; font-size: 0.78rem;">
                    <span>Send to <strong>\${item.name}</strong> (\${item.phone})</span>
                    <span>Open Chat ↗</span>
                  </a>
                \`).join('')}
              </div>
            </div>
          \`;
        }

        content.innerHTML = \`
          <div style="background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); padding: 12px; border-radius: 6px; margin-bottom: 12px; color: #34d399;">
            <strong>✓ BROADCAST COMPLETED</strong><br>
            Radius: \${data.radiusKm} km | Donors Contacted: \${data.matchedDonorsCount} compatible volunteers
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
            <div style="background: #09090b; padding: 10px; border-radius: 4px; border: 1px solid var(--border);">
              <span style="color: var(--text-muted); font-size: 0.7rem;">SMS ALERT CHANNEL</span>
              <div style="font-size: 1rem; font-weight: 700; color: #f87171;">\${data.channels.sms.count} Delivered</div>
            </div>
            <div style="background: #09090b; padding: 10px; border-radius: 4px; border: 1px solid var(--border);">
              <span style="color: var(--text-muted); font-size: 0.7rem;">EMAIL ALERT CHANNEL</span>
              <div style="font-size: 1rem; font-weight: 700; color: #38bdf8;">\${data.channels.email.count} Sent</div>
            </div>
          </div>

          \${emailPreviewHtml}
          \${waListHtml}
        \`;

        showToast('Multi-channel dispatch broadcasted!');
        loadData();
      } catch (e) {
        content.innerHTML = \`<div style="color:#ef4444; padding:10px;">Dispatch failed: \${e.message}</div>\`;
      }
    }
`;

html = html.replace('  </script>', adminHelpers + '\n  </script>');

fs.writeFileSync(adminHtmlPath, html, 'utf8');
console.log('Successfully upgraded public/admin.html');
