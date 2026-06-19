const express = require('express');
const router = express.Router();
const { getHistoryByTaskId } = require('../controllers/historyController');

router.get('/:taskId', getHistoryByTaskId);

module.exports = router;
