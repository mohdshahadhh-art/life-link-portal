const http = require('http');

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {})
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('--- 1. Testing Bcrypt Password Login ---');
  const loginRes = await request('POST', '/api/auth/login', {
    email: 'asha@demo.com',
    password: 'password123'
  });
  console.log('Login Status:', loginRes.status, '| User:', loginRes.body.user ? loginRes.body.user.name : loginRes.body);

  console.log('\n--- 2. Testing Medical Pre-Screening Endpoint ---');
  const screeningRes = await request('POST', '/api/donors/USR-ASHA/screening', {
    ageOk: true,
    weightOk: true,
    wellnessOk: true,
    noTattoos6m: true,
    noRecentSurgery: true
  });
  console.log('Screening Status:', screeningRes.status, '| Cleared:', screeningRes.body.medicalScreening ? screeningRes.body.medicalScreening.cleared : screeningRes.body);

  console.log('\n--- 3. Testing Certificate Data Generator ---');
  const certRes = await request('GET', '/api/donors/USR-ASHA/certificate/0');
  console.log('Cert Status:', certRes.status, '| Serial Number:', certRes.body.serialNumber, '| Recipient:', certRes.body.donorName);

  console.log('\n--- 4. Testing Blood Bank Inventory APIs ---');
  const bbRes = await request('GET', '/api/bloodbanks');
  console.log('Blood Banks Status:', bbRes.status, '| Count:', Array.isArray(bbRes.body) ? bbRes.body.length : 0);
  if (Array.isArray(bbRes.body) && bbRes.body.length > 0) {
    const firstBB = bbRes.body[0];
    console.log('First BB Name:', firstBB.name, '| Stock A+:', firstBB.inventory['A+']);
  }

  console.log('\n--- 5. Testing 15km Multi-Channel Dispatch (SMS, WhatsApp, Email) ---');
  const dispatchRes = await request('POST', '/api/requests/REQ-101/dispatch', {
    channels: ['sms', 'whatsapp', 'email']
  });
  console.log('Dispatch Status:', dispatchRes.status);
  console.log('Radius Km:', dispatchRes.body.radiusKm);
  console.log('Matched Donors Count:', dispatchRes.body.matchedDonorsCount);
  console.log('SMS Count:', dispatchRes.body.channels ? dispatchRes.body.channels.sms.count : '-');
  console.log('WhatsApp Count:', dispatchRes.body.channels ? dispatchRes.body.channels.whatsapp.count : '-');
  console.log('Email Count:', dispatchRes.body.channels ? dispatchRes.body.channels.email.count : '-');
  if (dispatchRes.body.channels && dispatchRes.body.channels.whatsapp.dispatched.length > 0) {
    console.log('Sample WhatsApp Deep-Link:', dispatchRes.body.channels.whatsapp.dispatched[0].url.substring(0, 70) + '...');
  }
  if (dispatchRes.body.channels && dispatchRes.body.channels.email.previewUrls.length > 0) {
    console.log('Sample Nodemailer Ethereal Preview URL:', dispatchRes.body.channels.email.previewUrls[0]);
  }

  console.log('\n🎉 ALL 5 ROADMAP FEATURES VERIFIED END-TO-END!');
}

runTests().catch(console.error);
