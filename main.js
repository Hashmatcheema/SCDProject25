const readline = require('readline');
const db = require('./db');
require('./events/logger'); // Initialize event logger
require('./events/backup'); 
const { exportData } = require('./utils/export');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Search Records
6. Sort Records
7. Export Data
8. View Vault Statistics
9. Exit
=====================
  `);

  rl.question('Choose option: ', ans => {
    switch (ans.trim()) {
      case '1':
        rl.question('Enter name: ', name => {
          rl.question('Enter value: ', value => {
            db.addRecord({ name, value });
            console.log('✅ Record added successfully!');
            menu();
          });
        });
        break;

      case '2': {
        const records = db.listRecords();
        if (records.length === 0) console.log('No records found.');
        else records.forEach(r =>
          console.log(
            `ID: ${r.id} | Name: ${r.name} | Value: ${r.value}${
              r.createdAt ? ' | Created: ' + r.createdAt : ''
            }`
          )
        );
        menu();
        break;
      }

      case '3':
        rl.question('Enter record ID to update: ', id => {
          rl.question('New name: ', name => {
            rl.question('New value: ', value => {
              const updated = db.updateRecord(Number(id), name, value);
              console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
              menu();
            });
          });
        });
        break;

      case '4':
        rl.question('Enter record ID to delete: ', id => {
          const deleted = db.deleteRecord(Number(id));
          console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
          menu();
        });
        break;

      case '5':
        rl.question('Enter search keyword (name or ID): ', keyword => {
          const results = db.searchRecords(keyword);
          if (results.length === 0) {
            console.log('No records found.');
          } else {
            console.log(`Found ${results.length} matching record(s):`);
            results.forEach((r, index) => {
              console.log(
                `${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`
              );
            });
          }
          menu();
        });
        break;

      case '6':
        rl.question('Choose field to sort by (name/createdAt): ', field => {
          rl.question('Choose order (asc/desc): ', order => {
            const sorted = db.getSortedRecords(field.trim(), order.trim());
            console.log('Sorted Records:');
            if (sorted.length === 0) {
              console.log('No records found.');
            } else {
              sorted.forEach((r, index) => {
                console.log(
                  `${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${
                    r.value
                  }${r.createdAt ? ' | Created: ' + r.createdAt : ''}`
                );
              });
            }
            menu();
          });
        });
        break;

      case '7':
        try {
          const filePath = exportData();
          console.log(`Data exported successfully to ${filePath}.`);
        } catch (err) {
          console.error('❌ Failed to export data:', err.message);
        }
        menu();
        break;

      case '8': {
        const stats = db.getStats();
        console.log('Vault Statistics:');
        console.log('--------------------------');
        console.log(`Total Records: ${stats.totalRecords}`);
        console.log(
          `Last Modified: ${
            stats.lastModified ? stats.lastModified.toISOString() : 'N/A'
          }`
        );
        if (stats.longestName) {
          console.log(
            `Longest Name: ${stats.longestName.name} (${stats.longestName.length} characters)`
          );
        } else {
          console.log('Longest Name: N/A');
        }
        console.log(`Earliest Record: ${stats.earliestRecord || 'N/A'}`);
        console.log(`Latest Record: ${stats.latestRecord || 'N/A'}`);
        menu();
        break;
      }

      case '9':
        console.log('👋 Exiting NodeVault...');
        rl.close();
        break;

      default:
        console.log('Invalid option.');
        menu();
    }
  });
}


menu();
