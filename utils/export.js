const fs = require('fs');
const path = require('path');
const fileDB = require('../db/file');

function exportData() {
  const data = fileDB.readDB();
  const exportFile = path.join(__dirname, '..', 'export.txt');
  const now = new Date();

  let content = '';
  content += 'Vault Export\n';
  content += '============\n';
  content += `Exported At: ${now.toISOString()}\n`;
  content += `Total Records: ${data.length}\n`;
  content += `File: export.txt\n`;
  content += '============\n\n';

  if (data.length === 0) {
    content += 'No records found.\n';
  } else {
    data.forEach((r, index) => {
      content += `${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`;
      if (r.createdAt) content += ` | Created: ${r.createdAt}`;
      content += '\n';
    });
  }

  fs.writeFileSync(exportFile, content, 'utf8');
  return exportFile;
}

module.exports = { exportData };
