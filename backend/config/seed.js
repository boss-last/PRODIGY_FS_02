const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Employee = require('../models/Employee');

const users = [
  { name: 'Super Admin', email: 'admin@prodigy.com', password: 'Admin@123', role: 'admin' },
  { name: 'HR Manager', email: 'hr@prodigy.com', password: 'Hr@12345', role: 'hr' },
  { name: 'Viewer', email: 'viewer@prodigy.com', password: 'View@123', role: 'viewer' },
];

const employees = [
  { firstName: 'Aminata', lastName: 'Koné', email: 'aminata.kone@prodigy.com', phone: '+225 07 00 11 22', department: 'Engineering', position: 'Senior Software Engineer', salary: 1800000, currency: 'XOF', startDate: '2021-03-15', status: 'active', employmentType: 'full_time', skills: ['React', 'Node.js', 'MongoDB'], address: { city: 'Abidjan', country: 'Côte d\'Ivoire' } },
  { firstName: 'Kofi', lastName: 'Asante', email: 'kofi.asante@prodigy.com', phone: '+225 05 22 33 44', department: 'Product', position: 'Product Manager', salary: 2000000, currency: 'XOF', startDate: '2020-06-01', status: 'active', employmentType: 'full_time', skills: ['Agile', 'Roadmapping', 'Analytics'], address: { city: 'Abidjan', country: 'Côte d\'Ivoire' } },
  { firstName: 'Fatou', lastName: 'Diallo', email: 'fatou.diallo@prodigy.com', phone: '+225 01 33 44 55', department: 'Design', position: 'UI/UX Designer', salary: 1500000, currency: 'XOF', startDate: '2022-01-10', status: 'active', employmentType: 'full_time', skills: ['Figma', 'Prototyping', 'User Research'], address: { city: 'Bouaké', country: 'Côte d\'Ivoire' } },
  { firstName: 'Kwame', lastName: 'Mensah', email: 'kwame.mensah@prodigy.com', phone: '+225 07 55 66 77', department: 'Marketing', position: 'Digital Marketing Lead', salary: 1400000, currency: 'XOF', startDate: '2021-09-20', status: 'on_leave', employmentType: 'full_time', skills: ['SEO', 'Google Ads', 'Analytics'], address: { city: 'Abidjan', country: 'Côte d\'Ivoire' } },
  { firstName: 'Aïcha', lastName: 'Traoré', email: 'aicha.traore@prodigy.com', phone: '+225 05 77 88 99', department: 'HR', position: 'HR Business Partner', salary: 1300000, currency: 'XOF', startDate: '2019-11-05', status: 'active', employmentType: 'full_time', skills: ['Recruitment', 'Payroll', 'Labor Law'], address: { city: 'Abidjan', country: 'Côte d\'Ivoire' } },
  { firstName: 'Seydou', lastName: 'Bamba', email: 'seydou.bamba@prodigy.com', phone: '+225 01 99 00 11', department: 'Finance', position: 'Financial Analyst', salary: 1600000, currency: 'XOF', startDate: '2020-02-14', status: 'active', employmentType: 'full_time', skills: ['Excel', 'Power BI', 'OHADA'], address: { city: 'Abidjan', country: 'Côte d\'Ivoire' } },
  { firstName: 'Mariama', lastName: 'Coulibaly', email: 'mariama.coulibaly@prodigy.com', phone: '+225 07 11 22 33', department: 'Engineering', position: 'DevOps Engineer', salary: 1700000, currency: 'XOF', startDate: '2022-07-01', status: 'probation', employmentType: 'full_time', skills: ['Docker', 'Kubernetes', 'CI/CD'], address: { city: 'Abidjan', country: 'Côte d\'Ivoire' } },
  { firstName: 'Issouf', lastName: 'Ouattara', email: 'issouf.ouattara@prodigy.com', phone: '+225 05 33 44 55', department: 'Sales', position: 'Sales Representative', salary: 1100000, currency: 'XOF', startDate: '2023-01-16', status: 'active', employmentType: 'contract', skills: ['Negotiation', 'CRM', 'B2B'], address: { city: 'Yamoussoukro', country: 'Côte d\'Ivoire' } },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  await User.deleteMany({});
  await Employee.deleteMany({});
  console.log('🗑️  Cleared existing data');

  const createdUsers = await User.create(users);
  const adminUser = createdUsers[0];
  console.log('👥 Users created');

  for (const emp of employees) {
    await Employee.create({ ...emp, createdBy: adminUser._id, updatedBy: adminUser._id });
  }
  console.log('🏢 Employees created');

  console.log('\n🎉 Seed complete!');
  console.log('─────────────────────────────');
  console.log('Admin:   admin@prodigy.com  / Admin@123');
  console.log('HR:      hr@prodigy.com     / Hr@12345');
  console.log('Viewer:  viewer@prodigy.com / View@123');
  console.log('─────────────────────────────\n');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
