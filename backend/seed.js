const dotenv = require('dotenv');
dotenv.config();

const sequelize = require('./config/db');
const User  = require('./models/User');
const Order = require('./models/Order');

const STAGES = ['Inquiry','Quotation','Sales Order','Delivery','Goods Issue','Invoice','Payment'];

const customers = [
  { name:'Rajesh Kumar',  email:'rajesh@tatagroup.com',  phone:'+91 98765 43210', company:'Tata Group',    address:'Mumbai, Maharashtra' },
  { name:'Priya Sharma',  email:'priya@infosys.com',     phone:'+91 87654 32109', company:'Infosys Ltd',   address:'Bangalore, Karnataka' },
  { name:'Amit Patel',    email:'amit@reliance.com',     phone:'+91 76543 21098', company:'Reliance Ind.', address:'Ahmedabad, Gujarat' },
  { name:'Sunita Verma',  email:'sunita@wipro.com',      phone:'+91 65432 10987', company:'Wipro Ltd',     address:'Pune, Maharashtra' },
  { name:'Vikram Singh',  email:'vikram@mahindra.com',   phone:'+91 54321 09876', company:'Mahindra & M.', address:'Delhi, NCR' },
  { name:'Deepika Nair',  email:'deepika@hcl.com',       phone:'+91 43210 98765', company:'HCL Tech',      address:'Chennai, Tamil Nadu' },
  { name:'Arjun Mehta',   email:'arjun@bajaj.com',       phone:'+91 32109 87654', company:'Bajaj Auto',    address:'Pune, Maharashtra' },
  { name:'Kavitha Reddy', email:'kavitha@lnt.com',       phone:'+91 21098 76543', company:'L&T Group',     address:'Hyderabad, Telangana' },
];

const materials = [
  { materialCode:'MAT-1001', description:'Industrial Pump Unit A-Series',  unitPrice:125000 },
  { materialCode:'MAT-1002', description:'Control Panel Assembly v2',       unitPrice:45000  },
  { materialCode:'MAT-1003', description:'Hydraulic Cylinder 50mm',         unitPrice:18500  },
  { materialCode:'MAT-1004', description:'Servo Motor 3kW',                unitPrice:62000  },
  { materialCode:'MAT-1005', description:'PLC Module Siemens S7-300',      unitPrice:95000  },
  { materialCode:'MAT-1006', description:'Stainless Steel Pipe DN150',     unitPrice:8200   },
  { materialCode:'MAT-1007', description:'Pressure Transmitter 4-20mA',   unitPrice:14500  },
  { materialCode:'MAT-1008', description:'Industrial Gear Box 1:20',       unitPrice:38000  },
];

async function seed() {
  await sequelize.sync({ force: true }); // drops & recreates tables
  console.log('Tables created');

  // Create users (passwords hashed via model hook)
  const admin   = await User.create({ name:'Admin User',    email:'admin@o2c.com',  password:'admin123', role:'admin' });
  const sales   = await User.create({ name:'Ravi Shankar',  email:'ravi@o2c.com',   password:'ravi123',  role:'sales_rep' });
  const finance = await User.create({ name:'Meera Iyer',    email:'meera@o2c.com',  password:'meera123', role:'finance' });
  console.log('Created 3 users');

  const priorities = ['Low','Medium','High','Urgent'];
  const creators   = [admin, sales, finance];

  for (let i = 0; i < 20; i++) {
    const cust     = customers[i % customers.length];
    const stage    = STAGES[i % STAGES.length];
    const stageIdx = STAGES.indexOf(stage);
    const priority = priorities[i % priorities.length];
    const creator  = creators[i % 3];

    const items = Array.from({ length: (i % 3) + 1 }, (_, j) => {
      const mat = materials[(i + j) % materials.length];
      return { ...mat, quantity: (j + 1) * 2, totalPrice: mat.unitPrice * (j + 1) * 2 };
    });

    const history = STAGES.slice(0, stageIdx + 1).map((s, idx) => ({
      stage: s, updatedBy: creator.id,
      updatedAt: new Date(Date.now() - (stageIdx - idx) * 2 * 86400000),
      note: idx === 0 ? 'Order initiated' : `Advanced to ${s}`,
    }));

    await Order.create({
      customerName:    cust.name,
      customerEmail:   cust.email,
      customerPhone:   cust.phone,
      customerCompany: cust.company,
      customerAddress: cust.address,
      items, stage, priority,
      stageHistory: history,
      notes: `Sample order ${i + 1} for demo purposes`,
      createdBy: creator.id,
      ...(stageIdx >= 6 ? { paymentDate: new Date(), paymentRef: `PAY-${String(i+1).padStart(4,'0')}` } : {}),
      ...(stageIdx >= 5 ? { invoiceDate: new Date(Date.now() - 3*86400000), invoiceNumber: `INV-${String(i+1).padStart(4,'0')}` } : {}),
      ...(stageIdx >= 3 ? { deliveryDate: new Date(Date.now() + 5*86400000) } : {}),
    });
  }

  console.log('Created 20 sample orders');
  console.log('\n✅ Seed complete!');
  console.log('─────────────────────────────────');
  console.log('Login credentials:');
  console.log('  Admin   → admin@o2c.com  / admin123');
  console.log('  Sales   → ravi@o2c.com   / ravi123');
  console.log('  Finance → meera@o2c.com  / meera123');
  console.log('─────────────────────────────────');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
