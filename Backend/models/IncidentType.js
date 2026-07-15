
const { mongoose } = require('../config/mongoose-connection');
const { Schema } = mongoose;

const incidentTypeSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Scam category name is required.'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters.'],
      maxlength: 60,
    },
    description: { type: String, maxlength: 240, default: null },
    roleId: {
      type: Schema.Types.ObjectId,
      ref: 'Role',
      required: [true, 'Role is required for a scam category.'],
      index: true,
    },
    reportsCount: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], required: true, default: 'active' },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'incident_types' }
);

// Compound unique: same name allowed under different roles, but not under the same role
incidentTypeSchema.index({ name: 1, roleId: 1 }, { unique: true });
incidentTypeSchema.index({ status: 1, roleId: 1, displayOrder: 1 });

module.exports = mongoose.models.IncidentType || mongoose.model('IncidentType', incidentTypeSchema);
