const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getDashboard, getTicketReport, getDailySalesReport } = require('../controllers/reportController');

router.use(protect);
router.get('/dashboard', getDashboard);
router.get('/tickets', getTicketReport);
router.get('/daily-sales', getDailySalesReport);

module.exports = router;