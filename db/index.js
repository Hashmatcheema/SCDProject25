require('dotenv').config();
const mongoose = require('mongoose');
const vaultEvents = require('../events');

const recordSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Record = mongoose.model('Record', recordSchema);

async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
  }
}

async function addRecord({ name, value }) {
  await connectDB();
  const record = new Record({ name, value });
  await record.save();
  vaultEvents.emit('recordAdded', record.toObject());
  return record;
}

async function listRecords() {
  await connectDB();
  return await Record.find().sort({ createdAt: -1 });
}

async function updateRecord(id, newName, newValue) {
  await connectDB();
  const record = await Record.findByIdAndUpdate(
    id,
    { name: newName, value: newValue, updatedAt: Date.now() },
    { new: true }
  );
  if (record) vaultEvents.emit('recordUpdated', record.toObject());
  return record;
}

async function deleteRecord(id) {
  await connectDB();
  const record = await Record.findByIdAndDelete(id);
  if (record) vaultEvents.emit('recordDeleted', record.toObject());
  return record;
}

async function searchRecords(keyword) {
  await connectDB();
  const isObjectId = mongoose.Types.ObjectId.isValid(keyword);
  const query = isObjectId 
    ? { _id: keyword }
    : { name: { $regex: keyword, $options: 'i' } };
  return await Record.find(query);
}

async function getSortedRecords(field, order = 'asc') {
  await connectDB();
  const sortObj = {};
  sortObj[field === 'name' ? 'name' : 'createdAt'] = order === 'desc' ? -1 : 1;
  return await Record.find().sort(sortObj);
}

async function getStats() {
  await connectDB();
  const total = await Record.countDocuments();
  const agg = await Record.aggregate([
    { $group: {
        _id: null,
        longestName: { $max: { length: { $strLenCP: "$name" }, name: "$name" } },
        earliest: { $min: "$createdAt" },
        latest: { $max: "$createdAt" },
        lastModified: { $max: "$updatedAt" }
    }}
  ]);
  const stats = agg[0] || {};
  return {
    totalRecords: total,
    lastModified: stats.lastModified,
    longestName: stats.longestName ? { name: stats.longestName.name, length: stats.longestName.length } : null,
    earliestRecord: stats.earliest,
    latestRecord: stats.latest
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
