// routes/blogRoutes.js
const express = require('express');
const router = express.Router();
const { getAll, getOne, create, update, remove } = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');
router.get('/', getAll);
router.get('/:slug', getOne);
router.post('/', protect, create);
router.put('/:id', protect, update);
router.delete('/:id', protect, remove);
module.exports = router;
