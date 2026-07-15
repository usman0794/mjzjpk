
const { mongoose } = require('../config/mongoose-connection');
const { Schema } = mongoose;

const roleSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Role name is required.'],
      unique: true,
      trim: true,
      minlength: [2, 'Role name must be at least 2 characters.'],
      maxlength: [60, 'Role name cannot exceed 60 characters.'],
    },
    description: { type: String, maxlength: 240, default: null },
    status: { type: String, enum: ['active', 'inactive'], required: true, default: 'active' },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'roles' }
);

roleSchema.index({ status: 1, displayOrder: 1 });

module.exports = mongoose.models.Role || mongoose.model('Role', roleSchema);
