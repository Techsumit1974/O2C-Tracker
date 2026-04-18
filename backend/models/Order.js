const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');

const Order = sequelize.define('Order', {
  id:           { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  orderNumber:  { type: DataTypes.STRING(20), unique: true },

  // Customer fields (flattened — no nested objects in SQL)
  customerName:    { type: DataTypes.STRING(100), allowNull: false },
  customerEmail:   { type: DataTypes.STRING(150), allowNull: false },
  customerPhone:   { type: DataTypes.STRING(30), defaultValue: '' },
  customerCompany: { type: DataTypes.STRING(100), defaultValue: '' },
  customerAddress: { type: DataTypes.TEXT, defaultValue: '' },

  // Items stored as JSON string (array of objects)
  items:        { type: DataTypes.TEXT, allowNull: false,
    get() { return JSON.parse(this.getDataValue('items') || '[]'); },
    set(val) { this.setDataValue('items', JSON.stringify(val)); }
  },
  totalAmount:  { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  currency:     { type: DataTypes.STRING(5), defaultValue: 'INR' },

  // O2C stage
  stage: {
    type: DataTypes.ENUM('Inquiry','Quotation','Sales Order','Delivery','Goods Issue','Invoice','Payment'),
    defaultValue: 'Inquiry',
  },

  // Stage history stored as JSON
  stageHistory: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { return JSON.parse(this.getDataValue('stageHistory') || '[]'); },
    set(val) { this.setDataValue('stageHistory', JSON.stringify(val)); }
  },

  quotationDate: { type: DataTypes.DATE, allowNull: true },
  validityDate:  { type: DataTypes.DATE, allowNull: true },
  deliveryDate:  { type: DataTypes.DATE, allowNull: true },
  invoiceNumber: { type: DataTypes.STRING(50), defaultValue: '' },
  invoiceDate:   { type: DataTypes.DATE, allowNull: true },
  paymentDate:   { type: DataTypes.DATE, allowNull: true },
  paymentRef:    { type: DataTypes.STRING(50), defaultValue: '' },

  priority: { type: DataTypes.ENUM('Low','Medium','High','Urgent'), defaultValue: 'Medium' },
  notes:    { type: DataTypes.TEXT, defaultValue: '' },
  createdBy:{ type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
}, {
  tableName: 'orders',
  timestamps: true,
  hooks: {
    beforeCreate: async (order) => {
      // Auto order number
      const count = await Order.count();
      order.orderNumber = `ORD-${String(count + 1).padStart(5, '0')}`;
      // Compute totals
      const items = order.items;
      const computed = items.map(i => ({ ...i, totalPrice: i.quantity * i.unitPrice }));
      order.items = computed;
      order.totalAmount = computed.reduce((s, i) => s + i.totalPrice, 0);
    },
    beforeUpdate: async (order) => {
      if (order.changed('items')) {
        const items = order.items;
        const computed = items.map(i => ({ ...i, totalPrice: i.quantity * i.unitPrice }));
        order.items = computed;
        order.totalAmount = computed.reduce((s, i) => s + i.totalPrice, 0);
      }
    },
  },
});

// Association
Order.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

module.exports = Order;
