const express = require('express');
const { Op } = require('sequelize');
const Order = require('../models/Order');
const User  = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

const STAGES = ['Inquiry','Quotation','Sales Order','Delivery','Goods Issue','Invoice','Payment'];

// GET all orders
router.get('/', protect, async (req, res) => {
  try {
    const { stage, priority, search, page = 1, limit = 10 } = req.query;
    const where = {};
    if (stage)    where.stage = stage;
    if (priority) where.priority = priority;
    if (search)   where[Op.or] = [
      { orderNumber:    { [Op.like]: `%${search}%` } },
      { customerName:   { [Op.like]: `%${search}%` } },
      { customerCompany:{ [Op.like]: `%${search}%` } },
    ];
    const offset = (page - 1) * limit;
    const { count, rows } = await Order.findAndCountAll({
      where, limit: Number(limit), offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'creator', attributes: ['id','name','email'] }],
    });
    res.json({ orders: rows, total: count, page: Number(page), pages: Math.ceil(count / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single order
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: User, as: 'creator', attributes: ['id','name','email'] }],
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// CREATE order
router.post('/', protect, async (req, res) => {
  try {
    const { customer, items, priority, notes, stage } = req.body;
    const history = [{ stage: stage || 'Inquiry', updatedBy: req.user.id, updatedAt: new Date(), note: 'Order created' }];
    const order = await Order.create({
      customerName:    customer.name,
      customerEmail:   customer.email,
      customerPhone:   customer.phone || '',
      customerCompany: customer.company || '',
      customerAddress: customer.address || '',
      items, priority, notes,
      stage: stage || 'Inquiry',
      stageHistory: history,
      createdBy: req.user.id,
    });
    res.status(201).json(order);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// UPDATE order
router.put('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    await order.update(req.body);
    res.json(order);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ADVANCE stage
router.patch('/:id/advance', protect, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const idx = STAGES.indexOf(order.stage);
    if (idx === STAGES.length - 1)
      return res.status(400).json({ message: 'Order already at final stage' });
    const nextStage = STAGES[idx + 1];
    const history = order.stageHistory;
    history.push({ stage: nextStage, updatedBy: req.user.id, updatedAt: new Date(), note: req.body.note || '' });
    const updates = { stage: nextStage, stageHistory: history };
    if (nextStage === 'Invoice') updates.invoiceDate = new Date();
    if (nextStage === 'Payment') updates.paymentDate = new Date();
    await order.update(updates);
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE order
router.delete('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    await order.destroy();
    res.json({ message: 'Order deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
