const Employee = require('../models/Employee');
const { validationResult } = require('express-validator');

// ── GET /api/employees ──────────────────────────────────────────────────────
exports.getEmployees = async (req, res) => {
  try {
    const {
      page = 1, limit = 10, search = '',
      department, status, employmentType, sort = '-createdAt',
    } = req.query;

    const query = {};

    // Text search
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName:  { $regex: search, $options: 'i' } },
        { email:     { $regex: search, $options: 'i' } },
        { position:  { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) query.department = department;
    if (status)     query.status = status;
    if (employmentType) query.employmentType = employmentType;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [employees, total] = await Promise.all([
      Employee.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('manager', 'firstName lastName employeeId')
        .populate('createdBy', 'name email'),
      Employee.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: employees,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/employees/stats ────────────────────────────────────────────────
exports.getStats = async (req, res) => {
  try {
    const [total, active, byDept, avgSalary, byStatus] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Employee.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Employee.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: null, avg: { $avg: '$salary' } } },
      ]),
      Employee.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        total,
        active,
        inactive: total - active,
        avgSalary: avgSalary[0]?.avg ? Math.round(avgSalary[0].avg) : 0,
        byDepartment: byDept,
        byStatus,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/employees/:id ──────────────────────────────────────────────────
exports.getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('manager', 'firstName lastName employeeId position')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }
    res.json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/employees ─────────────────────────────────────────────────────
exports.createEmployee = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  try {
    const employee = await Employee.create({
      ...req.body,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });
    res.status(201).json({ success: true, data: employee, message: 'Employee created successfully.' });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(409).json({ success: false, message: `This ${field} is already registered.` });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PUT /api/employees/:id ──────────────────────────────────────────────────
exports.updateEmployee = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedBy: req.user._id },
      { new: true, runValidators: true }
    );
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }
    res.json({ success: true, data: employee, message: 'Employee updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /api/employees/:id ───────────────────────────────────────────────
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }
    res.json({ success: true, message: `Employee ${employee.fullName} (${employee.employeeId}) deleted.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PATCH /api/employees/:id/status ────────────────────────────────────────
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['active', 'on_leave', 'terminated', 'probation'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { status, updatedBy: req.user._id },
      { new: true }
    );
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.' });
    res.json({ success: true, data: employee, message: `Status updated to "${status}".` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
