const fs = require('fs');
const path = require('path');
const vaultEvents = require('./index');
const fileDB = require('../db/file');

const backupsDir = path.join(__dirname, '..', 'backups');

if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir);
}

function createBackup(reason) {
  const data = fileDB.readDB();
  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.]/g, '-');
  const filename = `backup_${timestamp}.json`;
  const filePath = path.join(backupsDir, filename);

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log(`[BACKUP] Backup created (${reason}): ${filePath}`);
}

vaultEvents.on('recordAdded', () => createBackup('recordAdded'));
vaultEvents.on('recordDeleted', () => createBackup('recordDeleted'));
