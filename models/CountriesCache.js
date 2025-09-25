
const mongoose = require('mongoose');

const CountriesCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, 
  countries: { type: Array, default: [] }, 
  fetchedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CountriesCache', CountriesCacheSchema);
