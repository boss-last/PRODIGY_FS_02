const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      unique: true,
      // Auto-generated like EMP-0001
    },
    firstName: { type: String, required: [true, 'First name required'], trim: true, maxlength: 50 },
    lastName:  { type: String, required: [true, 'Last name required'],  trim: true, maxlength: 50 },
    email: {
      type: String, required: [true, 'Email required'],
      unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    phone: {
      type: String,
      match: [/^[+]?[\d\s\-().]{7,20}$/, 'Invalid phone number'],
    },
    department: {
      type: String,
      required: [true, 'Department required'],
      enum: ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Support'],
    },
    position: { type: String, required: [true, 'Position required'], trim: true, maxlength: 100 },
    salary: {
      type: Number,
      required: [true, 'Salary required'],
      min: [0, 'Salary cannot be negative'],
    },
    currency: { type: String, default: 'USD', enum: ['USD', 'EUR', 'GBP', 'XOF', 'GHS', 'NGN'] },
    startDate: { type: Date, required: [true, 'Start date required'] },
    endDate:   { type: Date },
    status: {
      type: String,
      enum: ['active', 'on_leave', 'terminated', 'probation'],
      default: 'active',
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'part_time', 'contract', 'intern'],
      default: 'full_time',
    },
    address: {
      street: String,
      city:   String,
      state:  String,
      country: { type: String, default: 'Côte d\'Ivoire' },
    },
    avatar: { type: String, default: '' },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    skills: [{ type: String, trim: true }],
    notes: { type: String, maxlength: 1000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: full name
employeeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual: years of service
employeeSchema.virtual('yearsOfService').get(function () {
  const end = this.endDate || new Date();
  const diff = (end - this.startDate) / (1000 * 60 * 60 * 24 * 365);
  return Math.max(0, parseFloat(diff.toFixed(1)));
});

// Auto-generate employeeId before saving
employeeSchema.pre('save', async function (next) {
  if (!this.isNew || this.employeeId) return next();
  const count = await this.constructor.countDocuments();
  this.employeeId = `EMP-${String(count + 1).padStart(4, '0')}`;
  next();
});

// Index for search performance
employeeSchema.index({ firstName: 'text', lastName: 'text', email: 'text', position: 'text' });
employeeSchema.index({ department: 1, status: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
