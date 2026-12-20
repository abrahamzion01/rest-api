const express = require('express');
const { listUsers, getUser } = require('../controllers/userController');

const router = express.Router();

router.get('/', listUsers);
router.get('/:id', getUser);

module.exports = router;
