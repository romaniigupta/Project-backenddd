const mongoose = require('mongoose');
const HolidayCacheSchema = new mongoose.Schema({
  countryCode: { type: String, required: true },
  year: { type: Number, required: true },
  holidays: { type: Array, default: [] },
  fetchedAt: { type: Date, default: Date.now }
});
HolidayCacheSchema.index({ countryCode:1, year:1 }, { unique: true });
module.exports = mongoose.model('HolidayCache', HolidayCacheSchema);
