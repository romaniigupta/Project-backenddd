// const mongoose = require('mongoose');
// const VacSchema = new mongoose.Schema({
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   date: { type: String, required: true }, 
//   type: { type: String, enum: ['full','half','hour'], default: 'full' },
//   note: String
// }, { timestamps: true });
// VacSchema.index({ userId:1, date:1 }, { unique: false }); 
// module.exports = mongoose.model('Vacation', VacSchema);
