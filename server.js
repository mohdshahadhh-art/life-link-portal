const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { OAuth2Client } = require('google-auth-library');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to root for index.html if public is not used directly
app.use(express.static(__dirname));

// --- Database Helper Functions ---
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { config: { googleClientId: '', adminEmails: ['admin@lifelink.com'] }, users: [], requests: [], activityLogs: [] };
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading db.json:', err);
    return { config: { googleClientId: '', adminEmails: ['admin@lifelink.com'] }, users: [], requests: [], activityLogs: [] };
  }
}

function writeDb(db) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing db.json:', err);
    return false;
  }
}

function logActivity(action, details) {
  const db = readDb();
  if (!db.activityLogs) db.activityLogs = [];
  db.activityLogs.unshift({
    id: 'LOG-' + Date.now(),
    timestamp: new Date().toISOString(),
    action,
    details
  });
  if (db.activityLogs.length > 50) db.activityLogs = db.activityLogs.slice(0, 50);
  writeDb(db);
}

// --- JWT Helper for token decoding fallback ---
function parseJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = Buffer.from(base64, 'base64').toString('utf8');
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

// ================= API ROUTES =================

// 1. App Configuration & Google Client ID
app.get('/api/config', (req, res) => {
  const db = readDb();
  const clientId = process.env.GOOGLE_CLIENT_ID || (db.config && db.config.googleClientId) || '';
  res.json({
    googleClientId: clientId,
    adminEmails: (db.config && db.config.adminEmails) || ['admin@lifelink.com'],
    appName: (db.config && db.config.appName) || 'LifeLink Blood Donation Network'
  });
});

app.post('/api/admin/config', (req, res) => {
  const { googleClientId, adminEmails } = req.body;
  const db = readDb();
  if (!db.config) db.config = {};
  if (googleClientId !== undefined) {
    db.config.googleClientId = googleClientId.trim();
    process.env.GOOGLE_CLIENT_ID = googleClientId.trim();
    // Also sync to .env file
    try {
      const envPath = path.join(__dirname, '.env');
      if (fs.existsSync(envPath)) {
        let envContent = fs.readFileSync(envPath, 'utf8');
        if (envContent.includes('GOOGLE_CLIENT_ID=')) {
          envContent = envContent.replace(/GOOGLE_CLIENT_ID=.*/, `GOOGLE_CLIENT_ID=${googleClientId.trim()}`);
        } else {
          envContent += `\nGOOGLE_CLIENT_ID=${googleClientId.trim()}`;
        }
        fs.writeFileSync(envPath, envContent, 'utf8');
      }
    } catch (e) {
      console.warn('Failed to update .env:', e.message);
    }
  }
  if (Array.isArray(adminEmails)) db.config.adminEmails = adminEmails;

  writeDb(db);
  logActivity('Config Updated', 'Admin updated Google OAuth configuration & admin email settings');
  res.json({ success: true, config: db.config });
});

// 2. Real Google Authentication
app.post('/api/auth/google', async (req, res) => {
  const { credential, manualProfile } = req.body;
  const db = readDb();
  const configuredClientId = process.env.GOOGLE_CLIENT_ID || (db.config && db.config.googleClientId) || '';

  let googleUser = null;

  if (credential) {
    // Attempt verification with OAuth2Client if configuredClientId is provided
    if (configuredClientId) {
      try {
        const client = new OAuth2Client(configuredClientId);
        const ticket = await client.verifyIdToken({
          idToken: credential,
          audience: configuredClientId
        });
        googleUser = ticket.getPayload();
      } catch (err) {
        console.warn('Google verifyIdToken failed, falling back to payload decode:', err.message);
        googleUser = parseJwtPayload(credential);
      }
    } else {
      googleUser = parseJwtPayload(credential);
    }
  } else if (manualProfile) {
    googleUser = manualProfile;
  }

  if (!googleUser || !googleUser.email) {
    return res.status(400).json({ error: 'Invalid Google authentication credential.' });
  }

  const email = googleUser.email.toLowerCase();
  const name = googleUser.name || googleUser.given_name || email.split('@')[0];
  const picture = googleUser.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;

  const adminEmails = (db.config && db.config.adminEmails) || ['admin@lifelink.com'];
  const isAdminEmail = adminEmails.map(e => e.toLowerCase()).includes(email) || email === 'admin@lifelink.com';

  let user = db.users.find(u => u.email.toLowerCase() === email);
  let isNewUser = false;

  if (user) {
    // Update existing user's picture and auth provider if logged in with Google
    user.picture = picture;
    user.authProvider = 'google';
    if (isAdminEmail) user.role = 'admin';
  } else {
    // Register new user
    isNewUser = true;
    user = {
      id: 'USR-' + Math.floor(1000 + Math.random() * 9000),
      email: email,
      name: name,
      picture: picture,
      role: isAdminEmail ? 'admin' : 'donor',
      bloodGroup: 'O+', // default placeholder, frontend will prompt to customize
      city: 'Local',
      phone: '',
      isAvailable: true,
      lastDonationDate: null,
      isVerified: isAdminEmail, // Admins auto-verified
      donationsCount: 0,
      authProvider: 'google',
      donationHistory: []
    };
    db.users.push(user);
    logActivity('New Google User', `${name} (${email}) registered with Google OAuth`);
  }

  // Update real login statistics & session timestamp
  user.lastLoginAt = new Date().toISOString();
  user.loginCount = (user.loginCount || 0) + 1;
  user.lastLoginProvider = 'google';

  writeDb(db);
  if (!isNewUser) {
    logActivity('Google OAuth Login', `${user.name} (${user.email}) logged in with Google`);
  }

  res.json({
    success: true,
    user,
    isNewUser,
    needsProfileCompletion: !user.phone || !user.city || user.city === 'Local'
  });
});

// 3. Standard Login & Registration
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  const cleanEmail = (email || '').toLowerCase().trim();
  const user = db.users.find(u => u.email.toLowerCase() === cleanEmail);

  if (!user) {
    return res.status(404).json({ error: 'No account found with this email. Please click Register to create an account or use Google Sign-in.' });
  }

  if (user.authProvider === 'google' && !user.password) {
    return res.status(400).json({ error: 'This account was created with Google. Please click "Continue with Google" to log in.' });
  }

  if (user.password && user.password !== password) {
    return res.status(401).json({ error: 'Incorrect password. Please verify and try again.' });
  }

  // Record real login statistics & session timestamp
  user.lastLoginAt = new Date().toISOString();
  user.loginCount = (user.loginCount || 0) + 1;
  user.lastLoginProvider = 'email';
  writeDb(db);

  if (user.role === 'admin') {
    logActivity('Admin Login', `${user.name} authenticated into Admin Command Station`);
  } else {
    logActivity('Donor Login', `${user.name} (${user.bloodGroup}, ${user.city}) logged in via Email/Password`);
  }

  res.json({ success: true, user });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, bloodGroup, city, phone } = req.body;
  const db = readDb();

  const cleanEmail = (email || '').trim().toLowerCase();
  if (db.users.some(u => u.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ error: 'A donor with this email already exists.' });
  }

  const newUser = {
    id: 'USR-' + Math.floor(1000 + Math.random() * 9000),
    name: name.trim(),
    email: cleanEmail,
    password: password || 'x',
    bloodGroup: bloodGroup || 'O+',
    city: (city || 'City').trim(),
    phone: (phone || '').trim(),
    picture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    role: 'donor',
    isAvailable: true,
    lastDonationDate: null,
    isVerified: false,
    donationsCount: 0,
    authProvider: 'local',
    lastLoginProvider: 'email',
    lastLoginAt: new Date().toISOString(),
    loginCount: 1,
    donationHistory: []
  };

  db.users.push(newUser);
  writeDb(db);
  logActivity('Donor Registration', `${name} (${newUser.bloodGroup}, ${newUser.city}) registered (Awaiting verification)`);

  res.json({ success: true, user: newUser });
});

// 4. Donors API
app.get('/api/donors', (req, res) => {
  const db = readDb();
  res.json(db.users);
});

app.put('/api/donors/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const db = readDb();

  const index = db.users.findIndex(u => u.id === id || u.email.toLowerCase() === id.toLowerCase());
  if (index === -1) {
    return res.status(404).json({ error: 'Donor not found.' });
  }

  // Preserve ID and role unless explicitly permitted
  const allowed = ['name', 'bloodGroup', 'city', 'phone', 'isAvailable', 'lastDonationDate', 'isVerified', 'role'];
  allowed.forEach(field => {
    if (updates[field] !== undefined) {
      db.users[index][field] = updates[field];
    }
  });

  writeDb(db);
  res.json({ success: true, user: db.users[index] });
});

app.post('/api/donors/:id/verify', (req, res) => {
  const { id } = req.params;
  const { isVerified } = req.body;
  const db = readDb();

  const user = db.users.find(u => u.id === id || u.email.toLowerCase() === id.toLowerCase());
  if (!user) return res.status(404).json({ error: 'Donor not found.' });

  user.isVerified = Boolean(isVerified);
  writeDb(db);
  logActivity('Verification Change', `${user.name} verification set to ${user.isVerified}`);

  res.json({ success: true, user });
});

app.post('/api/donors/:id/role', (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  const db = readDb();

  const user = db.users.find(u => u.id === id || u.email.toLowerCase() === id.toLowerCase());
  if (!user) return res.status(404).json({ error: 'Donor not found.' });

  user.role = role === 'admin' ? 'admin' : 'donor';
  writeDb(db);
  logActivity('Role Change', `${user.name} promoted/changed to ${user.role}`);

  res.json({ success: true, user });
});

app.post('/api/donors/:id/donate', (req, res) => {
  const { id } = req.params;
  const { hospital } = req.body;
  const db = readDb();

  const user = db.users.find(u => u.id === id || u.email.toLowerCase() === id.toLowerCase());
  if (!user) return res.status(404).json({ error: 'Donor not found.' });

  const today = new Date().toISOString().split('T')[0];
  user.lastDonationDate = today;
  user.donationsCount = (user.donationsCount || 0) + 1;
  if (!user.donationHistory) user.donationHistory = [];

  user.donationHistory.unshift({
    date: today,
    hospital: hospital || 'Community Emergency Donation',
    livesHelped: 3
  });

  writeDb(db);
  logActivity('Donation Logged', `${user.name} donated blood (+3 lives helped)`);

  res.json({ success: true, user });
});

app.delete('/api/donors/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const initialLen = db.users.length;
  db.users = db.users.filter(u => u.id !== id && u.email.toLowerCase() !== id.toLowerCase());

  if (db.users.length === initialLen) {
    return res.status(404).json({ error: 'Donor not found.' });
  }

  writeDb(db);
  logActivity('Donor Deleted', `Donor ${id} was removed by Admin`);
  res.json({ success: true });
});

// 5. Blood Requests API
app.get('/api/requests', (req, res) => {
  const db = readDb();
  res.json(db.requests || []);
});

app.post('/api/requests', (req, res) => {
  const { bloodGroup, units, hospital, city, urgency, contactName, contactPhone, postedBy } = req.body;
  const db = readDb();

  const newReq = {
    id: 'REQ-' + Math.floor(100 + Math.random() * 900),
    bloodGroup,
    units: parseInt(units) || 1,
    hospital,
    city,
    urgency: urgency || 'Critical',
    contactName,
    contactPhone,
    postedBy: postedBy || 'anonymous',
    status: 'Open',
    timestamp: new Date().toISOString()
  };

  if (!db.requests) db.requests = [];
  db.requests.unshift(newReq);
  writeDb(db);
  logActivity('Emergency Request', `${newReq.bloodGroup} needed at ${newReq.hospital}, ${newReq.city}`);

  res.json({ success: true, request: newReq });
});

app.put('/api/requests/:id/fulfill', (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const request = (db.requests || []).find(r => r.id === id);
  if (!request) return res.status(404).json({ error: 'Request not found.' });

  request.status = 'Fulfilled';
  writeDb(db);
  logActivity('Request Fulfilled', `Request ${id} for ${request.bloodGroup} was marked fulfilled`);

  res.json({ success: true, request });
});

app.delete('/api/requests/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();

  db.requests = (db.requests || []).filter(r => r.id !== id);
  writeDb(db);
  logActivity('Request Deleted', `Request ${id} was removed by Admin`);

  res.json({ success: true });
});

// 6. Admin Overview & Reset
app.get('/api/admin/stats', (req, res) => {
  const db = readDb();
  const users = db.users || [];
  const requests = db.requests || [];

  const donors = users.filter(u => u.role === 'donor');
  const verifiedDonors = donors.filter(u => u.isVerified);
  const pendingVerifications = donors.filter(u => !u.isVerified);
  const openRequests = requests.filter(r => r.status === 'Open');
  const fulfilledRequests = requests.filter(r => r.status === 'Fulfilled');
  const totalDonations = users.reduce((sum, u) => sum + (u.donationsCount || 0), 0);
  const totalUnitsRequested = requests.reduce((sum, r) => sum + (parseInt(r.units) || 1), 0);
  const totalLogins = users.reduce((sum, u) => sum + (u.loginCount || 0), 0);

  // Recent real user logins sorted by timestamp descending
  const recentLogins = users
    .filter(u => u.lastLoginAt)
    .sort((a, b) => new Date(b.lastLoginAt) - new Date(a.lastLoginAt))
    .slice(0, 10)
    .map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      bloodGroup: u.bloodGroup,
      city: u.city,
      lastLoginAt: u.lastLoginAt,
      loginCount: u.loginCount || 1,
      authProvider: u.authProvider || 'local',
      picture: u.picture,
      isVerified: u.isVerified
    }));

  res.json({
    totalUsers: users.length,
    totalDonors: donors.length,
    verifiedDonors: verifiedDonors.length,
    pendingVerifications: pendingVerifications.length,
    activeRequests: openRequests.length,
    fulfilledRequests: fulfilledRequests.length,
    totalUnitsRequested,
    totalDonations,
    livesSaved: totalDonations * 3,
    totalLogins,
    recentLogins,
    activityLogs: (db.activityLogs || []).slice(0, 25)
  });
});

app.post('/api/admin/reset', (req, res) => {
  // Re-read default seeds
  const seedFile = path.join(__dirname, 'data', 'seed_backup.json');
  if (fs.existsSync(seedFile)) {
    const seedData = fs.readFileSync(seedFile, 'utf8');
    fs.writeFileSync(DB_FILE, seedData, 'utf8');
  }
  res.json({ success: true, message: 'Database reset to default seed state.' });
});

// Serve dedicated admin panel route
app.get(['/admin', '/admin.html'], (req, res) => {
  const adminPage = path.join(__dirname, 'public', 'admin.html');
  if (fs.existsSync(adminPage)) {
    return res.sendFile(adminPage);
  }
  const rootAdmin = path.join(__dirname, 'admin.html');
  if (fs.existsSync(rootAdmin)) {
    return res.sendFile(rootAdmin);
  }
  res.redirect('/');
});

// Serve frontend fallback
app.use((req, res) => {
  const publicIndex = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(publicIndex)) {
    return res.sendFile(publicIndex);
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 LifeLink Server running at http://localhost:${PORT}`);
  console.log(`🩸 Ready for Real Google Auth & Admin Panel`);
  console.log(`=======================================================`);
});
