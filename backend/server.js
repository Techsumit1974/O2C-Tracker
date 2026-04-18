const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');


// Import models so Sequelize registers them before sync
require('./models/User');
require('./models/Order');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/orders',    require('./routes/orders'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.get('/', (req, res) => res.json({ message: 'O2C Tracker API running (MySQL)' }));

// Sync DB tables then start server
sequelize.sync({ alter: true })
  .then(() => {
    console.log('MySQL connected & tables synced');
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch(err => console.error('DB connection error:', err));
