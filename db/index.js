const fileDB = require('./file');
const recordUtils = require('./record');
const vaultEvents = require('../events');

function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });
  const data = fileDB.readDB();
  const now = new Date().toISOString();
  const newRecord = { id: recordUtils.generateId(), name, value, createdAt: now, updatedAt: now };
  data.push(newRecord);
  fileDB.writeDB(data);
  vaultEvents.emit('recordAdded', newRecord);
  return newRecord;
}

function listRecords() {
  return fileDB.readDB();
}

function updateRecord(id, newName, newValue) {
  const data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  record.name = newName;
  record.value = newValue;
  record.updatedAt = new Date().toISOString();
  fileDB.writeDB(data);
  vaultEvents.emit('recordUpdated', record);
  return record;
}

function deleteRecord(id) {
  let data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  data = data.filter(r => r.id !== id);
  fileDB.writeDB(data);
  vaultEvents.emit('recordDeleted', record);
  return record;
}

function searchRecords(keyword) {
  const data = fileDB.readDB();
  const lower = keyword.toLowerCase();
  const isNumeric = /^\d+$/.test(keyword);

  return data.filter(r => {
    const matchesName = r.name && r.name.toLowerCase().includes(lower);
    const matchesId = isNumeric && String(r.id) === keyword;
    return matchesName || matchesId;
  });
}

// sorted view 
function getSortedRecords(field, order = 'asc') {
  const data = [...fileDB.readDB()];
  const factor = order.toLowerCase() === 'desc' ? -1 : 1;

  if (field === 'name') {
    data.sort((a, b) => a.name.localeCompare(b.name) * factor);
  } else if (field === 'createdAt') {
    data.sort(
      (a, b) =>
        (new Date(a.createdAt || 0) - new Date(b.createdAt || 0)) * factor
    );
  }

  return data;
}

// Vault stats
function getStats() {
  const data = fileDB.readDB();
  const total = data.length;

  if (total === 0) {
    return {
      totalRecords: 0,
      lastModified: null,
      longestName: null,
      earliestRecord: null,
      latestRecord: null
    };
  }

  let longestNameRecord = data[0];
  let earliest = data[0];
  let latest = data[0];

  for (const r of data) {
    if (r.name && r.name.length > (longestNameRecord.name || '').length) {
      longestNameRecord = r;
    }

    if (r.createdAt && new Date(r.createdAt) < new Date(earliest.createdAt || 0)) {
      earliest = r;
    }

    if (r.createdAt && new Date(r.createdAt) > new Date(latest.createdAt || 0)) {
      latest = r;
    }
  }

  const lastModified = data.reduce((acc, r) => {
    const t = new Date(r.updatedAt || r.createdAt || 0);
    return t > acc ? t : acc;
  }, new Date(0));

  return {
    totalRecords: total,
    lastModified,
    longestName: {
      name: longestNameRecord.name,
      length: longestNameRecord.name.length
    },
    earliestRecord: earliest.createdAt || null,
    latestRecord: latest.createdAt || null
  };
}

module.exports = {
  addRecord,
  listRecords,
  updateRecord,
  deleteRecord,
  searchRecords,
  getSortedRecords,
  getStats
};
