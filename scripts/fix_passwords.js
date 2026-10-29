const bcrypt = require('bcryptjs');
const fs = require('fs');

const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));

async function testPasswords() {
  const admin = db.users.find(u => u.email === 'admin@lifelink.com');
  const asha = db.users.find(u => u.email === 'asha@demo.com');

  console.log('Admin match admin123:', await bcrypt.compare('admin123', admin.password));
  console.log('Asha match password123:', await bcrypt.compare('password123', asha.password));
  console.log('Asha match asha123:', await bcrypt.compare('asha123', asha.password));
  console.log('Asha match 123456:', await bcrypt.compare('123456', asha.password));

  // If Asha's password hash was created from another seed, let's ensure standard demo passwords:
  // admin@lifelink.com -> admin123
  // asha@demo.com -> password123
  // ravi@demo.com -> password123
  // meera@demo.com -> password123
  const hashPass123 = await bcrypt.hash('password123', 10);
  const hashAdmin123 = await bcrypt.hash('admin123', 10);

  admin.password = hashAdmin123;
  db.users.forEach(u => {
    if (u.email.endsWith('@demo.com')) {
      u.password = hashPass123;
    }
  });

  fs.writeFileSync('data/db.json', JSON.stringify(db, null, 2), 'utf8');
  fs.writeFileSync('data/seed_backup.json', JSON.stringify(db, null, 2), 'utf8');
  console.log('All demo users updated to "password123" and admin to "admin123" with real bcrypt hashes!');
}

testPasswords();
