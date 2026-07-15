
const { mongoose } = require('../config/mongoose-connection');
const { Schema } = mongoose;

const REPORT_STATUSES = ['reported', 'on_hold', 'in_progress', 'approved', 'rejected'];

const reportSchema = new Schema(
  {
    reportId: { type: String, required: true, unique: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    reporterName:  { type: String, required: [true, 'Reporter name is required.'], maxlength: 80 },
    reporterEmail: { type: String, required: [true, 'Reporter email is required.'], match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'] },
    reporterPhone: { type: String, required: [true, 'Reporter phone is required.'], match: [/^\+[1-9]\d{6,14}$/, 'Enter a valid international phone number.'] },

    scammerName: { type: String, maxlength: 150, default: '' },
    scammerPhone: { type: String, index: true },
    // Changed from hardcoded String enum to ObjectId ref — fully dynamic
    scammerRole: { type: Schema.Types.ObjectId, ref: 'Role', default: null },
    scammerProfilePic: { type: String, default: null },

    platform: { type: Schema.Types.ObjectId, ref: 'Platform', required: true },
    dynamicFields: { type: Schema.Types.Mixed, default: {} },

    incidentType: { type: Schema.Types.ObjectId, ref: 'IncidentType', required: true },
    incidentDate: { type: Date, required: [true, 'Date of scam is required.'] },

    description: { type: String, required: [true, 'Description is required.'], maxlength: 1000 },

    evidenceImages: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length >= 0 && v.length <= 5,
        message: 'Maximum 5 evidence images are allowed.',
      },
    },

    status: { type: String, enum: REPORT_STATUSES, required: true, default: 'reported', index: true },
    cancelledByUser: { type: Boolean, default: false },
    reason: { type: String, maxlength: 500, default: null },
    publicVisibility: { type: String, enum: ['hidden', 'public'], required: true, default: 'hidden', index: true },

    remarks: [
      {
        message: { type: String, required: true, maxlength: 1000 },
        authorName: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

reportSchema.index({ submittedBy: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ publicVisibility: 1, status: 1 });

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema);
