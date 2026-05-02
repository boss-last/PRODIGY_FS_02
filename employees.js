const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/employeeController');
const { protect, canWrite, isAdmin } = require('../middleware/auth');

const employeeValidation = [
  body('firstName').trim().notEmpty().withMessage('First name required').isLength({ max: 50 }),
  body('lastName').trim().notEmpty().withMessage('Last name required').isLength({ max: 50 }),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('department').isIn(['Engineering','Product','Design','Marketing','Sales','HR','Finance','Operations','Legal','Support']).withMessage('Invalid department'),
  body('position').trim().notEmpty().withMessage('Position required'),
  body('salary').isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('phone').optional().matches(/^[+]?[\d\s\-().]{7,20}$/).withMessage('Invalid phone number'),
  body('status').optional().isIn(['active','on_leave','terminated','probation']),
  body('employmentType').optional().isIn(['full_time','part_time','contract','intern']),
];

router.use(protect); // all routes require auth

router.get('/stats',    ctrl.getStats);
router.get('/',         ctrl.getEmployees);
router.get('/:id',      ctrl.getEmployee);
router.post('/',        canWrite, employeeValidation, ctrl.createEmployee);
router.put('/:id',      canWrite, employeeValidation, ctrl.updateEmployee);
router.delete('/:id',   isAdmin,  ctrl.deleteEmployee);
router.patch('/:id/status', canWrite, ctrl.updateStatus);

module.exports = router;
