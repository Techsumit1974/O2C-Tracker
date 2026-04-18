const express = require('express');
const { Op, fn, col, literal } = require('sequelize');
const Order = require('../models/Order');
const User  = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const total = await Order.count();

    // Count & revenue by stage
    const byStageRaw = await Order.findAll({
      attributes: ['stage', [fn('COUNT', col('id')), 'count'], [fn('SUM', col('totalAmount')), 'revenue']],
      group: ['stage'],
      raw: true,
    });

    // Count by priority
    const byPriorityRaw = await Order.findAll({
      attributes: ['priority', [fn('COUNT', col('id')), 'count']],
      group: ['priority'],
      raw: true,
    });

    // Total revenue from paid orders
    const revenueRow = await Order.findAll({
      where: { stage: 'Payment' },
      attributes: [[fn('SUM', col('totalAmount')), 'total']],
      raw: true,
    });
    const totalRevenue = parseFloat(revenueRow[0]?.total || 0);

    // DSO — avg days from createdAt to paymentDate
    const paidOrders = await Order.findAll({
      where: { stage: 'Payment', paymentDate: { [Op.ne]: null } },
      attributes: ['createdAt', 'paymentDate'],
      raw: true,
    });
    let dso = 0;
    if (paidOrders.length) {
      const totalDays = paidOrders.reduce((sum, o) => {
        return sum + (new Date(o.paymentDate) - new Date(o.createdAt)) / (1000 * 60 * 60 * 24);
      }, 0);
      dso = Math.round(totalDays / paidOrders.length);
    }

    // Monthly orders last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthly = await Order.findAll({
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      attributes: [
        [fn('MONTH', col('createdAt')), 'month'],
        [fn('YEAR',  col('createdAt')), 'year'],
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM',   col('totalAmount')), 'revenue'],
      ],
      group: [fn('YEAR', col('createdAt')), fn('MONTH', col('createdAt'))],
      order: [[fn('YEAR', col('createdAt')), 'ASC'], [fn('MONTH', col('createdAt')), 'ASC']],
      raw: true,
    });

    // Recent 5 orders
    const recentOrders = await Order.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [{ model: User, as: 'creator', attributes: ['name'] }],
    });

    res.json({
      total, totalRevenue, dso,
      byStage:    byStageRaw.map(r => ({ _id: r.stage,    count: Number(r.count), revenue: parseFloat(r.revenue||0) })),
      byPriority: byPriorityRaw.map(r => ({ _id: r.priority, count: Number(r.count) })),
      monthly, recentOrders,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
