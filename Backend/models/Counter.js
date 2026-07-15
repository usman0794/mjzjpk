const { mongoose } = require('../config/mongoose-connection');
const { Schema } = mongoose;

// Generic atomic counter, used to hand out race-free sequential numbers
// (e.g. human-readable report IDs) under concurrent requests. A single
// findOneAndUpdate with $inc + upsert is atomic in MongoDB, so two
// concurrent callers can never receive the same value.
const counterSchema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 10000 },
});

module.exports = mongoose.models.Counter || mongoose.model('Counter', counterSchema);
