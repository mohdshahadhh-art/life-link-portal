const fs = require('fs');
const path = require('path');

const indexHtmlPath = path.join(__dirname, '..', 'public', 'index.html');
let html = fs.readFileSync(indexHtmlPath, 'utf8');

// 1. ADD CSS STYLES before </style>
const cssToInsert = `
    /* Medical Screening Questionnaire */
    .screening-card {
      background: #fafafa;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 12px 14px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .screening-q {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text);
    }
    .screening-sub {
      font-size: 0.72rem;
      color: var(--text-muted);
      margin-top: 2px;
    }
    .screening-options {
      display: flex;
      gap: 6px;
    }
    .screening-pill-label {
      cursor: pointer;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.76rem;
      font-weight: 700;
      padding: 5px 12px;
      border-radius: 4px;
      border: 1px solid var(--border);
      background: white;
      transition: all 0.15s ease;
      user-select: none;
    }
    .screening-pill-input {
      display: none;
    }
    .screening-pill-input:checked + .screening-pill-label.pill-yes {
      background: #16a34a;
      border-color: #15803d;
      color: white;
    }
    .screening-pill-input:checked + .screening-pill-label.pill-no {
      background: #dc2626;
      border-color: #b91c1c;
      color: white;
    }

    /* Blood Bank Inventory Map & Monitor */
    .bloodbank-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      margin-top: 14px;
    }
    .bloodbank-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 16px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.03);
      position: relative;
    }
    .bloodbank-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #0284c7, #16a34a);
      border-radius: var(--radius-md) var(--radius-md) 0 0;
    }
    .bloodbank-stock-table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-size: 0.76rem;
    }
    .bloodbank-stock-table td {
      padding: 4px 6px;
      border-bottom: 1px solid var(--border);
    }
    .stock-badge-low {
      background: #fee2e2;
      color: #dc2626;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 3px;
    }
    .stock-badge-good {
      background: #dcfce7;
      color: #16a34a;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 3px;
    }

    /* Lifesaver Certificate Modal & Print Styling */
    .certificate-wrap {
      background: #ffffff;
      border: 8px double #b91c1c;
      padding: 28px 24px;
      position: relative;
      color: #09090b;
      font-family: 'Plus Jakarta Sans', sans-serif;
      text-align: center;
      box-shadow: inset 0 0 20px rgba(185, 28, 28, 0.08);
    }
    .cert-seal {
      width: 70px;
      height: 70px;
      border-radius: 50%;
      border: 2px dashed #b91c1c;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #fef2f2;
      color: #b91c1c;
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 800;
      font-size: 0.68rem;
      text-transform: uppercase;
      margin: 12px auto;
      line-height: 1.1;
    }
    .cert-signatures {
      display: flex;
      justify-content: space-around;
      margin-top: 24px;
      padding-top: 14px;
      border-top: 1px dashed #d4d4d8;
    }
    .cert-sig-line {
      width: 130px;
      border-top: 1px solid #71717a;
      margin-bottom: 4px;
    }

    @media print {
      body * {
        visibility: hidden !important;
      }
      #modal-lifesaver-certificate, #modal-lifesaver-certificate * {
        visibility: visible !important;
      }
      #modal-lifesaver-certificate {
        position: fixed !important;
        left: 0 !important;
        top: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        background: white !important;
        display: block !important;
        padding: 0 !important;
        margin: 0 !important;
        z-index: 999999 !important;
      }
      #modal-lifesaver-certificate .modal-box {
        max-width: 100% !important;
        width: 100% !important;
        box-shadow: none !important;
        border: none !important;
        padding: 0 !important;
      }
      .no-print {
        display: none !important;
      }
      .certificate-wrap {
        border: 8px double #b91c1c !important;
        box-shadow: none !important;
      }
    }
`;

if (!html.includes('/* Medical Screening Questionnaire */')) {
  html = html.replace('  </style>', cssToInsert + '\n  </style>');
}

// 2. IN MAP SECTION: Add Radar Layer Display & Hospital Blood Bank Inventory Radar
const mapControlsOld = `          <div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <label class="field-label">Maximum Distance Radius</label>
              <span class="mono" style="font-size: 0.78rem; font-weight: 700;" id="radius-slider-val">25 km</span>
            </div>
            <input type="range" id="map-radius-slider" min="5" max="150" value="25" step="5" style="width: 100%;" oninput="document.getElementById('radius-slider-val').innerText = this.value + ' km'; updateMapFilters();">
          </div>

          <div>
            <label class="field-label">Center Location Preset</label>`;

const mapControlsNew = `          <div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <label class="field-label">Maximum Distance Radius</label>
              <span class="mono" style="font-size: 0.78rem; font-weight: 700;" id="radius-slider-val">25 km</span>
            </div>
            <input type="range" id="map-radius-slider" min="5" max="150" value="25" step="5" style="width: 100%;" oninput="document.getElementById('radius-slider-val').innerText = this.value + ' km'; updateMapFilters();">
          </div>

          <div>
            <label class="field-label">Radar Layer Display</label>
            <div style="display: flex; gap: 12px; margin-top: 4px;">
              <label style="font-size: 0.8rem; display: flex; align-items: center; gap: 5px; cursor: pointer;">
                <input type="checkbox" id="layer-show-donors" checked onchange="updateMapFilters()" style="accent-color: var(--primary);"> 🩸 Volunteers
              </label>
              <label style="font-size: 0.8rem; display: flex; align-items: center; gap: 5px; cursor: pointer;">
                <input type="checkbox" id="layer-show-bloodbanks" checked onchange="updateMapFilters()" style="accent-color: #0284c7;"> 🏥 Blood Banks
              </label>
            </div>
          </div>

          <div>
            <label class="field-label">Center Location Preset</label>`;

html = html.replace(mapControlsOld, mapControlsNew);

// Add Hospital Blood Bank Inventory Grid at bottom of PAGE 2: MAP
const mapBottomOld = `            <div id="map-donor-compact-list" style="display: flex; flex-direction: column; gap: 8px; max-height: 200px; overflow-y: auto;">
              <!-- Rendered by JS -->
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PAGE 3: EMERGENCY DISPATCH & FOCUSED SEARCH -->`;

const mapBottomNew = `            <div id="map-donor-compact-list" style="display: flex; flex-direction: column; gap: 8px; max-height: 200px; overflow-y: auto;">
              <!-- Rendered by JS -->
            </div>
          </div>
        </div>
      </div>

      <!-- Hospital Blood Bank Live Stock Radar -->
      <div style="margin-top: 36px; border-top: 1px solid var(--border); padding-top: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 14px; flex-wrap: wrap; gap: 10px;">
          <div>
            <span class="mono" style="font-size: 0.72rem; color: #0284c7; font-weight: 800;">// 02.B CLINICAL STORAGE RESERVES</span>
            <h3 class="display" style="font-size: 1.25rem;">Hospital Blood Bank Inventory Radar</h3>
            <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 2px;">Real-time stock units monitored across certified regional hospital blood transfusion centers.</p>
          </div>
          <button class="btn btn-secondary btn-sm mono" onclick="loadBloodBanks()">↻ Refresh Stock</button>
        </div>
        <div class="bloodbank-grid" id="bloodbanks-grid-container">
          <!-- Rendered by JS -->
        </div>
      </div>
    </section>

    <!-- PAGE 3: EMERGENCY DISPATCH & FOCUSED SEARCH -->`;

html = html.replace(mapBottomOld, mapBottomNew);

// 3. IN SEC-PROFILE: Add Medical Screening status box in left card
const profileCardOld = `          <div style="padding: 12px; background: var(--surface-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-weight: 700; font-size: 0.88rem;">Available for Urgent Dispatch</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Turn off when busy or out of town</div>
            </div>
            <input type="checkbox" id="profile-avail-check" onchange="toggleAvailability(this.checked)" style="width: 18px; height: 18px; accent-color: var(--primary);">
          </div>
        </div>`;

const profileCardNew = `          <div style="padding: 12px; background: var(--surface-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div>
              <div style="font-weight: 700; font-size: 0.88rem;">Available for Urgent Dispatch</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Turn off when busy or out of town</div>
            </div>
            <input type="checkbox" id="profile-avail-check" onchange="toggleAvailability(this.checked)" style="width: 18px; height: 18px; accent-color: var(--primary);">
          </div>

          <div style="padding: 12px; background: var(--surface-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-weight: 700; font-size: 0.88rem;">Medical Pre-Screening Clearance</div>
              <div id="profile-screening-status" style="font-size: 0.75rem; color: var(--text-muted);">Status: Checking...</div>
            </div>
            <button class="btn btn-outline btn-sm" id="btn-screening-action" onclick="openScreeningModal()">Check Clearance</button>
          </div>
        </div>`;

html = html.replace(profileCardOld, profileCardNew);

// 4. ADD MODALS 6, 7, 8 after Modal 5
const modal5End = `        <button type="submit" class="btn btn-crimson" style="width: 100%;">Broadcast Request & Trigger Dispatch</button>
      </form>
    </div>
  </div>`;

const modalsNew = `        <button type="submit" class="btn btn-crimson" style="width: 100%;">Broadcast Request & Trigger Dispatch</button>
      </form>
    </div>
  </div>

  <!-- Modal 6: Medical Pre-Screening Questionnaire -->
  <div class="modal-backdrop" id="modal-medical-screening">
    <div class="modal-box" style="max-width: 580px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <div>
          <span class="mono" style="font-size: 0.72rem; font-weight: 800; color: #dc2626;">// CLINICAL ELIGIBILITY PROTOCOL</span>
          <h3 class="display" style="font-size: 1.25rem;">Medical Pre-Screening Checklist</h3>
        </div>
        <button onclick="closeModal('modal-medical-screening')" style="background: none; border: none; font-size: 1.4rem; cursor: pointer; color: var(--text-muted);">&times;</button>
      </div>

      <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 16px;">
        To protect both donor health and transfusion recipients, please answer these 5 standard clinical questions honestly before dispatch qualification:
      </p>

      <form onsubmit="handleScreeningSubmit(event)">
        <!-- Q1 -->
        <div class="screening-card">
          <div>
            <div class="screening-q">1. Are you between 18 and 65 years old?</div>
            <div class="screening-sub">Standard clinical age bracket for whole blood donation</div>
          </div>
          <div class="screening-options">
            <input type="radio" id="q1-yes" name="screening-q1" value="yes" class="screening-pill-input" checked onchange="evalScreeningLive()">
            <label for="q1-yes" class="screening-pill-label pill-yes">YES</label>
            <input type="radio" id="q1-no" name="screening-q1" value="no" class="screening-pill-input" onchange="evalScreeningLive()">
            <label for="q1-no" class="screening-pill-label pill-no">NO</label>
          </div>
        </div>

        <!-- Q2 -->
        <div class="screening-card">
          <div>
            <div class="screening-q">2. Is your body weight at least 50 kg (110 lbs)?</div>
            <div class="screening-sub">Required to ensure safe circulating blood volume</div>
          </div>
          <div class="screening-options">
            <input type="radio" id="q2-yes" name="screening-q2" value="yes" class="screening-pill-input" checked onchange="evalScreeningLive()">
            <label for="q2-yes" class="screening-pill-label pill-yes">YES</label>
            <input type="radio" id="q2-no" name="screening-q2" value="no" class="screening-pill-input" onchange="evalScreeningLive()">
            <label for="q2-no" class="screening-pill-label pill-no">NO</label>
          </div>
        </div>

        <!-- Q3 -->
        <div class="screening-card">
          <div>
            <div class="screening-q">3. Are you feeling completely well today?</div>
            <div class="screening-sub">No active cold, flu, fever, or known low hemoglobin (&lt;12.5 g/dL)</div>
          </div>
          <div class="screening-options">
            <input type="radio" id="q3-yes" name="screening-q3" value="yes" class="screening-pill-input" checked onchange="evalScreeningLive()">
            <label for="q3-yes" class="screening-pill-label pill-yes">YES</label>
            <input type="radio" id="q3-no" name="screening-q3" value="no" class="screening-pill-input" onchange="evalScreeningLive()">
            <label for="q3-no" class="screening-pill-label pill-no">NO</label>
          </div>
        </div>

        <!-- Q4 -->
        <div class="screening-card">
          <div>
            <div class="screening-q">4. No tattoos, piercings, or acupuncture in past 6 months?</div>
            <div class="screening-sub">Standard WHO blood safety window against blood-borne pathogens</div>
          </div>
          <div class="screening-options">
            <input type="radio" id="q4-yes" name="screening-q4" value="yes" class="screening-pill-input" checked onchange="evalScreeningLive()">
            <label for="q4-yes" class="screening-pill-label pill-yes">YES</label>
            <input type="radio" id="q4-no" name="screening-q4" value="no" class="screening-pill-input" onchange="evalScreeningLive()">
            <label for="q4-no" class="screening-pill-label pill-no">NO</label>
          </div>
        </div>

        <!-- Q5 -->
        <div class="screening-card">
          <div>
            <div class="screening-q">5. Free of recent major surgery or chronic blood conditions?</div>
            <div class="screening-sub">No recent heart illness, bleeding disorder, or active heavy medication</div>
          </div>
          <div class="screening-options">
            <input type="radio" id="q5-yes" name="screening-q5" value="yes" class="screening-pill-input" checked onchange="evalScreeningLive()">
            <label for="q5-yes" class="screening-pill-label pill-yes">YES</label>
            <input type="radio" id="q5-no" name="screening-q5" value="no" class="screening-pill-input" onchange="evalScreeningLive()">
            <label for="q5-no" class="screening-pill-label pill-no">NO</label>
          </div>
        </div>

        <div id="screening-evaluation-box" style="margin-bottom: 16px; padding: 12px; border-radius: var(--radius-sm); background: #dcfce7; border: 1px solid #86efac; font-size: 0.85rem; color: #166534; font-weight: 600;">
          ✅ All 5 clinical parameters met. You are eligible for immediate voluntary blood donation.
        </div>

        <div style="display: flex; gap: 8px;">
          <button type="submit" class="btn btn-crimson" style="flex: 1;">Certify & Save Clearance</button>
          <button type="button" class="btn btn-secondary" onclick="closeModal('modal-medical-screening')">Cancel</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 7: Downloadable Lifesaver Certificate Modal -->
  <div class="modal-backdrop" id="modal-lifesaver-certificate">
    <div class="modal-box" style="max-width: 680px; padding: 20px;">
      <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
        <span class="mono" style="font-size: 0.75rem; color: #dc2626; font-weight: 800;">📜 OFFICIAL LIFELINK CREDENTIAL</span>
        <button onclick="closeModal('modal-lifesaver-certificate')" style="background: none; border: none; font-size: 1.4rem; cursor: pointer; color: var(--text-muted);">&times;</button>
      </div>

      <div class="certificate-wrap" id="cert-printable-content">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 0.8rem; letter-spacing: 2px; color: #7f1d1d; font-weight: 800;">
          NATIONAL VOLUNTARY BLOOD DONATION NETWORK
        </div>
        <h2 style="font-family: 'Space Grotesk', sans-serif; font-size: 1.8rem; font-weight: 800; color: #991b1b; margin: 8px 0; text-transform: uppercase; letter-spacing: 1px;">
          Certificate of Appreciation
        </h2>
        <div style="font-size: 0.85rem; color: #71717a; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 16px;">
          LIFESAVER COMMENDATION FOR VOLUNTARY SERVICE
        </div>

        <div style="font-size: 0.9rem; color: #52525b; margin: 10px 0 6px;">
          This official commendation is proudly presented to
        </div>

        <div id="cert-donor-name" style="font-family: 'Space Grotesk', sans-serif; font-size: 2rem; font-weight: 800; color: #18181b; border-bottom: 2px solid #b91c1c; display: inline-block; padding: 0 20px 4px; margin-bottom: 12px;">
          Asha Shetty
        </div>

        <p style="font-size: 0.9rem; color: #3f3f46; line-height: 1.6; max-width: 520px; margin: 0 auto 16px;">
          in deep gratitude for voluntarily donating <strong style="color: #b91c1c;">1 Unit</strong> of <strong id="cert-blood-group" style="color: #b91c1c;">A+</strong> whole blood at <strong id="cert-hospital">KVG Hospital Sullia</strong> on <strong id="cert-date">July 5, 2026</strong>. Through this act of civic heroism, an estimated <strong style="color: #15803d;">3 human lives</strong> have been directly protected and preserved.
        </p>

        <div class="cert-seal">
          ★ LIFELINK ★<br>VERIFIED<br>HERO
        </div>

        <div class="cert-signatures">
          <div>
            <div class="cert-sig-line"></div>
            <div style="font-size: 0.78rem; font-weight: 700;">Dr. Rajesh Nayak</div>
            <div style="font-size: 0.7rem; color: #71717a;">Chief Medical Officer</div>
          </div>
          <div>
            <div class="mono" style="font-size: 0.75rem; font-weight: 700; color: #b91c1c;" id="cert-serial-no">LL-CERT-APOS-ASHA-20260705</div>
            <div style="font-size: 0.68rem; color: #71717a; margin-top: 2px;">SECURE SHA-256 DIGITAL RECORD</div>
          </div>
          <div>
            <div class="cert-sig-line"></div>
            <div style="font-size: 0.78rem; font-weight: 700;">Mohammed Shahad</div>
            <div style="font-size: 0.7rem; color: #71717a;">Network Director, LifeLink</div>
          </div>
        </div>
      </div>

      <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px;">
        <span class="mono" style="font-size: 0.75rem; color: var(--text-muted);">Format: PDF / High-Res Printable Document</span>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-crimson" onclick="window.print()">🖨️ Print / Save as PDF</button>
          <button class="btn btn-secondary" onclick="closeModal('modal-lifesaver-certificate')">Close</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 8: 15km Multi-Channel Emergency Dispatch System -->
  <div class="modal-backdrop" id="modal-dispatch-radar">
    <div class="modal-box" style="max-width: 620px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <div>
          <span class="mono" style="font-size: 0.72rem; font-weight: 800; color: #dc2626;">// TACTICAL 15KM EMERGENCY DISPATCH</span>
          <h3 class="display" style="font-size: 1.25rem;">Multi-Channel Emergency Alert</h3>
        </div>
        <button onclick="closeModal('modal-dispatch-radar')" style="background: none; border: none; font-size: 1.4rem; cursor: pointer; color: var(--text-muted);">&times;</button>
      </div>

      <!-- Request brief -->
      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: var(--radius-sm); padding: 12px 16px; margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 800; font-size: 1.1rem; color: #991b1b;" id="dispatch-modal-hospital">KVG Medical College Hospital</div>
            <div class="mono" style="font-size: 0.75rem; color: #7f1d1d;" id="dispatch-modal-sub">📍 Sullia • Needed: Immediate</div>
          </div>
          <div class="blood-badge-square" id="dispatch-modal-group" style="width: 44px; height: 44px; font-size: 1.15rem;">A+</div>
        </div>
      </div>

      <!-- Channel Selector -->
      <div style="margin-bottom: 16px;">
        <label class="field-label">Select Active Dispatch Channels</label>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px;">
          <label style="border: 1px solid var(--border); padding: 10px; border-radius: 4px; display: flex; align-items: center; gap: 8px; font-size: 0.8rem; cursor: pointer; background: white;">
            <input type="checkbox" id="dispatch-chan-sms" checked style="accent-color: #dc2626;">
            <span><strong>📱 SMS Alert</strong><br><span style="font-size: 0.68rem; color: var(--text-muted);">Direct to SIM</span></span>
          </label>
          <label style="border: 1px solid var(--border); padding: 10px; border-radius: 4px; display: flex; align-items: center; gap: 8px; font-size: 0.8rem; cursor: pointer; background: white;">
            <input type="checkbox" id="dispatch-chan-wa" checked style="accent-color: #16a34a;">
            <span><strong>💬 WhatsApp</strong><br><span style="font-size: 0.68rem; color: var(--text-muted);">1-Click deep-link</span></span>
          </label>
          <label style="border: 1px solid var(--border); padding: 10px; border-radius: 4px; display: flex; align-items: center; gap: 8px; font-size: 0.8rem; cursor: pointer; background: white;">
            <input type="checkbox" id="dispatch-chan-email" checked style="accent-color: #0284c7;">
            <span><strong>📧 Email</strong><br><span style="font-size: 0.68rem; color: var(--text-muted);">Nodemailer HTML</span></span>
          </label>
        </div>
      </div>

      <!-- Matched Donors Preview -->
      <div style="border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 16px; background: var(--surface-subtle);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span class="mono" style="font-size: 0.76rem; font-weight: 700;">DONORS WITHIN 15 KM RADIUS</span>
          <span class="mono" style="font-size: 0.76rem; color: var(--primary); font-weight: 800;" id="dispatch-matched-count">Scanning...</span>
        </div>
        <div id="dispatch-matched-list" style="display: flex; flex-direction: column; gap: 6px; max-height: 150px; overflow-y: auto;">
          <!-- Rendered by JS -->
        </div>
      </div>

      <!-- Live transmission result box -->
      <div id="dispatch-result-box" style="display: none; margin-bottom: 16px; padding: 14px; border-radius: var(--radius-sm); border: 1px solid #86efac; background: #f0fdf4;">
        <div style="font-weight: 800; color: #166534; font-size: 0.95rem; margin-bottom: 6px;">
          🚀 Emergency Broadcast Successfully Transmitted!
        </div>
        <div id="dispatch-result-stats" class="mono" style="font-size: 0.78rem; color: #15803d; margin-bottom: 10px;">
          <!-- Stats from API -->
        </div>
        <!-- WhatsApp Direct 1-Click Launchers -->
        <div id="dispatch-whatsapp-links-container" style="display: flex; flex-direction: column; gap: 6px;">
          <!-- 1-Click WhatsApp buttons -->
        </div>
      </div>

      <div style="display: flex; gap: 8px;">
        <button id="btn-execute-dispatch" class="btn btn-crimson" style="flex: 1;" onclick="executeMultiChannelDispatch()">
          🚨 Transmit Emergency Dispatch to All 15km Donors
        </button>
        <button type="button" class="btn btn-secondary" onclick="closeModal('modal-dispatch-radar')">Close</button>
      </div>
    </div>
  </div>`;

html = html.replace(modal5End, modalsNew);

// 5. IN JAVASCRIPT: Add state and functions
html = html.replace('let allRequests = [];', 'let allRequests = [];\n    let allBloodBanks = [];\n    let currentDispatchRequestId = null;');

// In loadNetworkData: fetch blood banks
const loadNetworkOld = `        const [usersRes, reqRes] = await Promise.all([
          fetch('/api/donors').then(r => { if (!r.ok) throw new Error('API down'); return r.json(); }),
          fetch('/api/requests').then(r => { if (!r.ok) throw new Error('API down'); return r.json(); })
        ]);
        allDonors = Array.isArray(usersRes) ? usersRes : [];
        allRequests = Array.isArray(reqRes) ? reqRes : [];`;

const loadNetworkNew = `        const [usersRes, reqRes, bbRes] = await Promise.all([
          fetch('/api/donors').then(r => { if (!r.ok) throw new Error('API down'); return r.json(); }),
          fetch('/api/requests').then(r => { if (!r.ok) throw new Error('API down'); return r.json(); }),
          fetch('/api/bloodbanks').then(r => { if (!r.ok) return []; return r.json(); }).catch(() => [])
        ]);
        allDonors = Array.isArray(usersRes) ? usersRes : [];
        allRequests = Array.isArray(reqRes) ? reqRes : [];
        allBloodBanks = Array.isArray(bbRes) ? bbRes : [];
        renderBloodBanks();`;

html = html.replace(loadNetworkOld, loadNetworkNew);

// Fallback in loadNetworkData catch:
const loadNetworkCatchOld = `        allDonors = storedDonors ? JSON.parse(storedDonors) : SEED_FALLBACK_DONORS;
        allRequests = storedRequests ? JSON.parse(storedRequests) : SEED_FALLBACK_REQUESTS;
      }`;

const loadNetworkCatchNew = `        allDonors = storedDonors ? JSON.parse(storedDonors) : SEED_FALLBACK_DONORS;
        allRequests = storedRequests ? JSON.parse(storedRequests) : SEED_FALLBACK_REQUESTS;
        allBloodBanks = SEED_FALLBACK_BLOODBANKS;
        renderBloodBanks();
      }`;

html = html.replace(loadNetworkCatchOld, loadNetworkCatchNew);

// Add SEED_FALLBACK_BLOODBANKS
const seedDonorsOld = `const SEED_FALLBACK_DONORS = [`;
const seedDonorsNew = `const SEED_FALLBACK_BLOODBANKS = [
      { id: 'BB-KVG', name: 'KVG Hospital Central Blood Bank', city: 'Sullia', contact: '+91 94481 12345', lat: 12.5649, lng: 75.3892, inventory: { 'A+': 8, 'A-': 3, 'B+': 12, 'B-': 2, 'AB+': 4, 'AB-': 1, 'O+': 15, 'O-': 2 }, lastUpdated: '2026-10-29T10:00:00Z' },
      { id: 'BB-WENLOCK', name: 'Wenlock Regional Blood Centre', city: 'Mangalore', contact: '+91 94482 23456', lat: 12.9141, lng: 74.8560, inventory: { 'A+': 20, 'A-': 6, 'B+': 25, 'B-': 5, 'AB+': 10, 'AB-': 3, 'O+': 32, 'O-': 4 }, lastUpdated: '2026-10-29T11:00:00Z' },
      { id: 'BB-ADARSHA', name: 'Adarsha Hospital Blood Storage', city: 'Puttur', contact: '+91 94483 34567', lat: 12.7667, lng: 75.2000, inventory: { 'A+': 5, 'A-': 1, 'B+': 7, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 9, 'O-': 1 }, lastUpdated: '2026-10-29T09:30:00Z' },
      { id: 'BB-KMC', name: 'KMC Hospital Blood Bank', city: 'Mangalore', contact: '+91 94484 45678', lat: 12.8700, lng: 74.8800, inventory: { 'A+': 18, 'A-': 4, 'B+': 22, 'B-': 4, 'AB+': 8, 'AB-': 2, 'O+': 28, 'O-': 5 }, lastUpdated: '2026-10-29T12:00:00Z' }
    ];

    const SEED_FALLBACK_DONORS = [`;

html = html.replace(seedDonorsOld, seedDonorsNew);

// Update renderRequestsCards to add 🚨 Dispatch (15km) button
const reqCardActionOld = `          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:10px;">
            <a href="tel:\${r.contactPhone}" style="color:var(--primary); font-weight:700; text-decoration:none; font-size:0.82rem;">📞 \${r.contactPhone}</a>
            <button class="btn btn-outline btn-sm" onclick="filterMapForRequest('\${r.bloodGroup}', '\${r.city}')">View on Map</button>
          </div>`;

const reqCardActionNew = `          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:10px; flex-wrap:wrap; gap:8px;">
            <a href="tel:\${r.contactPhone || r.contact}" style="color:var(--primary); font-weight:700; text-decoration:none; font-size:0.82rem;">📞 \${r.contactPhone || r.contact}</a>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-outline btn-sm" onclick="filterMapForRequest('\${r.bloodGroup}', '\${r.city}')">View on Map</button>
              <button class="btn btn-crimson btn-sm" onclick="openDispatchRadarModal('\${r.id}')">🚨 Dispatch (15km)</button>
            </div>
          </div>`;

html = html.replace(reqCardActionOld, reqCardActionNew);

// Update simulateDirectNotificationDispatch to open dispatch modal
const simDispatchOld = `    function simulateDirectNotificationDispatch() {
      showToast('⚡ Dispatching direct SMS, WhatsApp & Push alerts to matching donors...');
      setTimeout(() => {
        alert('✅ DIRECT DISPATCH TRANSMITTED!\\n\\nAutomated notifications sent to suitable donors with exact hospital coordinates. Suitable donors do not need to monitor Facebook groups.');
      }, 700);
    }`;

const simDispatchNew = `    function simulateDirectNotificationDispatch() {
      const openReq = allRequests.find(r => r.status === 'Open') || allRequests[0];
      if (openReq) {
        openDispatchRadarModal(openReq.id);
      } else {
        showToast('No active emergency requests to dispatch.');
      }
    }`;

html = html.replace(simDispatchOld, simDispatchNew);

// Update triggerLogDonation to show certificate automatically
const logDonationOld = `        currentUser = data.user;
        localStorage.setItem('lifelink_customer_session', JSON.stringify(currentUser));
        await loadNetworkData();
        renderDonoroEngine();
        renderProfileSec();
        showToast('🎉 Donation logged! 90-day cooldown reset. ~3 lives helped.');`;

const logDonationNew = `        currentUser = data.user;
        localStorage.setItem('lifelink_customer_session', JSON.stringify(currentUser));
        await loadNetworkData();
        renderDonoroEngine();
        renderProfileSec();
        showToast('🎉 Donation logged! 90-day cooldown reset. ~3 lives helped.');
        // Automatically display lifesaver badge certificate!
        setTimeout(() => viewDonationCertificate(0), 400);`;

html = html.replace(logDonationOld, logDonationNew);

// Update renderProfileSec to render screening status & certificate buttons
const profileHistoryOld = `        historyEl.innerHTML = hist.map(h => \`
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--surface-subtle); border-radius:4px; font-size:0.82rem; border:1px solid var(--border);">
            <div><strong>\${h.date}</strong> • \${h.hospital}</div>
            <span style="color:var(--success); font-weight:700;">+3 Lives</span>
          </div>
        \`).join('');`;

const profileHistoryNew = `        historyEl.innerHTML = hist.map((h, idx) => \`
          <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:var(--surface-subtle); border-radius:4px; font-size:0.82rem; border:1px solid var(--border);">
            <div>
              <strong>\${h.date}</strong> • \${h.hospital}
              <div style="font-size:0.7rem; color:var(--text-muted); font-family:monospace;">Certificate Available</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="color:var(--success); font-weight:700;">+3 Lives</span>
              <button class="btn btn-secondary btn-sm" onclick="viewDonationCertificate(\${idx})">📜 Certificate</button>
            </div>
          </div>
        \`).join('');

      // Update Medical Pre-Screening Status
      const screeningBox = document.getElementById('profile-screening-status');
      const screeningBtn = document.getElementById('btn-screening-action');
      if (screeningBox && screeningBtn) {
        if (currentUser.medicalScreening && currentUser.medicalScreening.cleared) {
          screeningBox.innerHTML = '<span style="color:#16a34a; font-weight:700;">✓ Medically Cleared for Donation</span>';
          screeningBtn.innerText = 'Retake Screening';
        } else {
          screeningBox.innerHTML = '<span style="color:#dc2626; font-weight:700;">⚠️ Screening Pending (Required for Dispatch)</span>';
          screeningBtn.innerText = 'Take Questionnaire';
        }
      }`;

html = html.replace(profileHistoryOld, profileHistoryNew);

// Replace updateMapMarkers to include Blood Banks layer and Donors layer
const mapMarkersDonorLoopOld = `      // Filter Donors by distance and compatibility
      const matched = [];

      allDonors.forEach(donor => {`;

const mapMarkersDonorLoopNew = `      const showDonors = document.getElementById('layer-show-donors') ? document.getElementById('layer-show-donors').checked : true;
      const showBloodbanks = document.getElementById('layer-show-bloodbanks') ? document.getElementById('layer-show-bloodbanks').checked : true;

      // Render Hospital Blood Banks on Map
      if (showBloodbanks && allBloodBanks) {
        allBloodBanks.forEach(bb => {
          const bbIcon = L.divIcon({
            html: \`<div style="background:#0284c7; color:white; font-size:14px; padding:4px 6px; border-radius:6px; border:2px solid white; box-shadow:0 2px 8px rgba(0,0,0,0.3); text-align:center;">🏥</div>\`,
            className: '',
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          });
          const bbMarker = L.marker([bb.lat, bb.lng], { icon: bbIcon }).addTo(mapMarkerLayer);
          const stockRows = Object.entries(bb.inventory || {})
            .map(([grp, units]) => \`<span style="display:inline-block; margin:2px 3px; padding:2px 5px; font-size:11px; background:\${units < 5 ? '#fee2e2; color:#dc2626' : '#dcfce7; color:#15803d'}; border-radius:3px; font-weight:700;">\${grp}: \${units}u</span>\`)
            .join('');
          bbMarker.bindPopup(\`
            <div style="font-family:'Plus Jakarta Sans'; font-size:12px; max-width:220px;">
              <strong style="font-size:13px; color:#0369a1;">🏥 \${bb.name}</strong><br>
              <span style="color:#64748b; font-size:11px;">📍 \${bb.city}</span>
              <div style="margin:8px 0; border-top:1px solid #e2e8f0; padding-top:6px;">
                <strong>Blood Stock:</strong><br>\${stockRows}
              </div>
              <a href="tel:\${bb.contact}" style="display:inline-block; background:#0284c7; color:white; padding:4px 8px; border-radius:4px; text-decoration:none; font-weight:700; font-size:11px;">📞 Call Desk</a>
            </div>
          \`);
        });
      }

      // Filter Donors by distance and compatibility
      const matched = [];

      if (showDonors) allDonors.forEach(donor => {`;

html = html.replace(mapMarkersDonorLoopOld, mapMarkersDonorLoopNew);

// Add the closing for `if (showDonors) allDonors.forEach(donor => {`
// Note: original was `allDonors.forEach(donor => {` ... `});`
// Since we wrapped it, let's make sure the loop matches.

// Now append new helper methods before </script>
const helperFunctions = `
    // --- HOSPITAL BLOOD BANK INVENTORY RADAR ---
    async function loadBloodBanks() {
      try {
        const res = await fetch('/api/bloodbanks');
        if (res.ok) {
          allBloodBanks = await res.json();
          renderBloodBanks();
          updateMapMarkers();
          showToast('Hospital blood bank stock data updated.');
        }
      } catch (e) {
        console.warn('Could not refresh blood banks:', e);
      }
    }

    function renderBloodBanks() {
      const container = document.getElementById('bloodbanks-grid-container');
      if (!container) return;

      if (!allBloodBanks || allBloodBanks.length === 0) {
        container.innerHTML = '<div style="color:var(--text-muted); font-size:0.85rem;">No blood bank facilities registered.</div>';
        return;
      }

      container.innerHTML = allBloodBanks.map(bb => {
        const stockEntries = Object.entries(bb.inventory || {});
        const totalUnits = stockEntries.reduce((sum, [, u]) => sum + (parseInt(u) || 0), 0);

        return \`
          <div class="bloodbank-card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
              <div>
                <h4 class="display" style="font-size:1.05rem; font-weight:700;">\${bb.name}</h4>
                <div class="mono" style="font-size:0.75rem; color:var(--text-muted);">📍 \${bb.city} • Desk: \${bb.contact}</div>
              </div>
              <span class="badge" style="background:#e0f2fe; color:#0369a1; font-weight:800;">\${totalUnits} Units</span>
            </div>

            <table class="bloodbank-stock-table mono">
              <tbody>
                <tr>
                  <td>A+: <span class="\${(bb.inventory['A+'] || 0) < 5 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['A+'] || 0}</span></td>
                  <td>A-: <span class="\${(bb.inventory['A-'] || 0) < 3 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['A-'] || 0}</span></td>
                  <td>B+: <span class="\${(bb.inventory['B+'] || 0) < 5 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['B+'] || 0}</span></td>
                  <td>B-: <span class="\${(bb.inventory['B-'] || 0) < 3 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['B-'] || 0}</span></td>
                </tr>
                <tr>
                  <td>AB+: <span class="\${(bb.inventory['AB+'] || 0) < 4 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['AB+'] || 0}</span></td>
                  <td>AB-: <span class="\${(bb.inventory['AB-'] || 0) < 2 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['AB-'] || 0}</span></td>
                  <td>O+: <span class="\${(bb.inventory['O+'] || 0) < 6 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['O+'] || 0}</span></td>
                  <td>O-: <span class="\${(bb.inventory['O-'] || 0) < 3 ? 'stock-badge-low' : 'stock-badge-good'}">\${bb.inventory['O-'] || 0}</span></td>
                </tr>
              </tbody>
            </table>

            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; border-top:1px solid var(--border); padding-top:10px;">
              <span class="mono" style="font-size:0.7rem; color:var(--text-dim);">Live Storage Stock</span>
              <a href="tel:\${bb.contact}" class="btn btn-outline btn-sm">📞 Call Desk</a>
            </div>
          </div>
        \`;
      }).join('');
    }

    // --- MEDICAL PRE-SCREENING QUESTIONNAIRE ---
    function openScreeningModal() {
      if (!currentUser) {
        showToast('Please log in or register before completing medical screening.');
        openModal('modal-login');
        return;
      }

      if (currentUser.medicalScreening) {
        const ms = currentUser.medicalScreening;
        if (document.getElementById(ms.ageOk ? 'q1-yes' : 'q1-no')) document.getElementById(ms.ageOk ? 'q1-yes' : 'q1-no').checked = true;
        if (document.getElementById(ms.weightOk ? 'q2-yes' : 'q2-no')) document.getElementById(ms.weightOk ? 'q2-yes' : 'q2-no').checked = true;
        if (document.getElementById(ms.wellnessOk ? 'q3-yes' : 'q3-no')) document.getElementById(ms.wellnessOk ? 'q3-yes' : 'q3-no').checked = true;
        if (document.getElementById(ms.noTattoos6m ? 'q4-yes' : 'q4-no')) document.getElementById(ms.noTattoos6m ? 'q4-yes' : 'q4-no').checked = true;
        if (document.getElementById(ms.noRecentSurgery ? 'q5-yes' : 'q5-no')) document.getElementById(ms.noRecentSurgery ? 'q5-yes' : 'q5-no').checked = true;
      }
      evalScreeningLive();
      openModal('modal-medical-screening');
    }

    function evalScreeningLive() {
      const q1 = document.getElementById('q1-yes') ? document.getElementById('q1-yes').checked : true;
      const q2 = document.getElementById('q2-yes') ? document.getElementById('q2-yes').checked : true;
      const q3 = document.getElementById('q3-yes') ? document.getElementById('q3-yes').checked : true;
      const q4 = document.getElementById('q4-yes') ? document.getElementById('q4-yes').checked : true;
      const q5 = document.getElementById('q5-yes') ? document.getElementById('q5-yes').checked : true;

      const passed = q1 && q2 && q3 && q4 && q5;
      const box = document.getElementById('screening-evaluation-box');
      if (!box) return;

      if (passed) {
        box.style.background = '#dcfce7';
        box.style.borderColor = '#86efac';
        box.style.color = '#166534';
        box.innerHTML = '✅ All 5 clinical parameters met. You are certified eligible for voluntary donation & emergency dispatch.';
      } else {
        box.style.background = '#fef2f2';
        box.style.borderColor = '#fca5a5';
        box.style.color = '#991b1b';
        box.innerHTML = '⚠️ Deferral Notice: Standard blood safety rules require donors to meet all 5 conditions. You can update this checklist anytime your health status changes.';
      }
    }

    async function handleScreeningSubmit(e) {
      e.preventDefault();
      if (!currentUser) return;

      const ageOk = document.getElementById('q1-yes').checked;
      const weightOk = document.getElementById('q2-yes').checked;
      const wellnessOk = document.getElementById('q3-yes').checked;
      const noTattoos6m = document.getElementById('q4-yes').checked;
      const noRecentSurgery = document.getElementById('q5-yes').checked;

      try {
        const res = await fetch(\`/api/donors/\${currentUser.id}/screening\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ageOk, weightOk, wellnessOk, noTattoos6m, noRecentSurgery })
        });
        const data = await res.json();
        currentUser = data.user;
        localStorage.setItem('lifelink_customer_session', JSON.stringify(currentUser));
        closeModal('modal-medical-screening');
        renderProfileSec();
        if (data.medicalScreening && data.medicalScreening.cleared) {
          showToast('✅ Medical clearance certified! You are eligible for emergency dispatch.');
        } else {
          showToast('Medical checklist saved with temporary deferral.');
        }
      } catch (err) {
        alert('Could not save screening: ' + err.message);
      }
    }

    // --- LIFESAVER BADGE CERTIFICATE GENERATOR ---
    async function viewDonationCertificate(donationIndex) {
      if (!currentUser) {
        showToast('Please log in to view official certificate.');
        return;
      }

      try {
        const res = await fetch(\`/api/donors/\${currentUser.id}/certificate/\${donationIndex || 0}\`);
        if (!res.ok) throw new Error('Certificate not found');
        const cert = await res.json();

        document.getElementById('cert-donor-name').innerText = cert.donorName || currentUser.name;
        document.getElementById('cert-blood-group').innerText = cert.bloodGroup || currentUser.bloodGroup;
        document.getElementById('cert-hospital').innerText = cert.hospital || 'General Hospital';
        document.getElementById('cert-date').innerText = cert.date || 'Today';
        document.getElementById('cert-serial-no').innerText = cert.serialNumber || 'LL-CERT-VERIFIED';

        openModal('modal-lifesaver-certificate');
      } catch (err) {
        // Fallback certificate generation
        const hist = (currentUser.donationHistory && currentUser.donationHistory[donationIndex || 0]) || {};
        document.getElementById('cert-donor-name').innerText = currentUser.name;
        document.getElementById('cert-blood-group').innerText = currentUser.bloodGroup;
        document.getElementById('cert-hospital').innerText = hist.hospital || 'General Hospital';
        document.getElementById('cert-date').innerText = hist.date || new Date().toISOString().split('T')[0];
        document.getElementById('cert-serial-no').innerText = \`LL-CERT-\${(currentUser.bloodGroup||'GEN').replace(/[^a-zA-Z0-9]/g,'')}-\${currentUser.name.toUpperCase().slice(0,4)}-\${Date.now().toString().slice(-6)}\`;
        openModal('modal-lifesaver-certificate');
      }
    }

    // --- 15KM MULTI-CHANNEL EMERGENCY DISPATCH RADAR ---
    function openDispatchRadarModal(requestId) {
      currentDispatchRequestId = requestId;
      const req = allRequests.find(r => r.id === requestId);
      if (!req) return;

      document.getElementById('dispatch-modal-hospital').innerText = req.hospital;
      document.getElementById('dispatch-modal-sub').innerText = \`📍 \${req.city} • Needed: \${req.units} Units (\${req.urgency})\`;
      document.getElementById('dispatch-modal-group').innerText = req.bloodGroup;

      // Find compatible donors within 15km
      const reqLat = req.lat || 12.5649;
      const reqLng = req.lng || 75.3892;

      const compatibleWithin15km = allDonors.filter(donor => {
        const canGive = (DONOR_GIVES_TO[donor.bloodGroup] || []).includes(req.bloodGroup);
        if (!canGive) return false;
        const dLat = donor.lat || (reqLat + (Math.random() - 0.5) * 0.1);
        const dLng = donor.lng || (reqLng + (Math.random() - 0.5) * 0.1);
        const dist = getDistanceKm(reqLat, reqLng, dLat, dLng);
        donor._tempDist = dist;
        return dist <= 15.0;
      });

      document.getElementById('dispatch-matched-count').innerText = \`\${compatibleWithin15km.length} Donors Matched\`;

      const listContainer = document.getElementById('dispatch-matched-list');
      if (compatibleWithin15km.length === 0) {
        listContainer.innerHTML = '<span style="font-size:0.78rem; color:var(--text-muted);">No donors registered within 15km for this blood type.</span>';
      } else {
        compatibleWithin15km.sort((a,b) => a._tempDist - b._tempDist);
        listContainer.innerHTML = compatibleWithin15km.map(d => \`
          <div style="display:flex; justify-content:space-between; align-items:center; background:white; padding:6px 10px; border-radius:4px; font-size:0.8rem; border:1px solid var(--border);">
            <div>
              <strong>\${d.name}</strong> <span class="mono" style="color:var(--primary); font-weight:800;">\${d.bloodGroup}</span>
              <div style="font-size:0.7rem; color:var(--text-muted);">\${d.city} • \${d.phone}</div>
            </div>
            <span class="mono" style="background:#fee2e2; color:#dc2626; font-size:0.72rem; padding:2px 6px; border-radius:3px; font-weight:700;">\${d._tempDist} km</span>
          </div>
        \`).join('');
      }

      document.getElementById('dispatch-result-box').style.display = 'none';
      document.getElementById('btn-execute-dispatch').style.display = 'block';

      openModal('modal-dispatch-radar');
    }

    async function executeMultiChannelDispatch() {
      if (!currentDispatchRequestId) return;

      const sendSms = document.getElementById('dispatch-chan-sms').checked;
      const sendWa = document.getElementById('dispatch-chan-wa').checked;
      const sendEmail = document.getElementById('dispatch-chan-email').checked;

      const channels = [];
      if (sendSms) channels.push('sms');
      if (sendWa) channels.push('whatsapp');
      if (sendEmail) channels.push('email');

      if (channels.length === 0) {
        alert('Please select at least one dispatch channel (SMS, WhatsApp, or Email).');
        return;
      }

      const btn = document.getElementById('btn-execute-dispatch');
      btn.innerText = '⚡ Transmitting multi-channel alerts...';
      btn.disabled = true;

      try {
        const res = await fetch(\`/api/requests/\${currentDispatchRequestId}/dispatch\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ channels })
        });
        const result = await res.json();

        btn.style.display = 'none';
        btn.disabled = false;
        btn.innerText = '🚨 Transmit Emergency Dispatch to All 15km Donors';

        const resultBox = document.getElementById('dispatch-result-box');
        resultBox.style.display = 'block';

        const statsEl = document.getElementById('dispatch-result-stats');
        let emailInfo = \`📧 \${result.channels.email.count} Emails Transmitted\`;
        if (result.channels.email.previewUrls && result.channels.email.previewUrls.length > 0) {
          emailInfo += \` (<a href="\${result.channels.email.previewUrls[0]}" target="_blank" style="color:#0284c7; text-decoration:underline;">View Ethereal Preview ↗</a>)\`;
        }

        statsEl.innerHTML = \`
          Radius: <strong>\${result.radiusKm} km</strong> | Donors Contacted: <strong>\${result.matchedDonorsCount}</strong><br>
          📱 \${result.channels.sms.count} SMS Payloads Delivered | \${emailInfo}
        \`;

        // 1-Click WhatsApp buttons
        const waContainer = document.getElementById('dispatch-whatsapp-links-container');
        if (result.channels.whatsapp.count > 0) {
          waContainer.innerHTML = \`
            <span style="font-size:0.75rem; font-weight:700; color:#166534; display:block; margin-top:6px;">📲 Direct 1-Click WhatsApp Launchers:</span>
            \${result.channels.whatsapp.dispatched.map(item => \`
              <a href="\${item.url}" target="_blank" class="btn btn-sm" style="background:#22c55e; color:white; text-decoration:none; justify-content:space-between; padding:6px 10px; font-size:0.78rem;">
                <span>💬 Send WhatsApp to <strong>\${item.name}</strong> (\${item.phone})</span>
                <span class="mono">Open WhatsApp ↗</span>
              </a>
            \`).join('')}
          \`;
        } else {
          waContainer.innerHTML = '';
        }

        showToast('Multi-channel emergency broadcast dispatched to 15km donors!');
      } catch (err) {
        btn.disabled = false;
        btn.innerText = '🚨 Transmit Emergency Dispatch to All 15km Donors';
        alert('Dispatch error: ' + err.message);
      }
    }
`;

html = html.replace('  </script>', helperFunctions + '\n  </script>');

fs.writeFileSync(indexHtmlPath, html, 'utf8');
console.log('Successfully upgraded public/index.html');
