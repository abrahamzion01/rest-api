const express = require('express');
const {
  listUsers,
  getUser,
  createUser,
  replaceUser,
} = require('../controllers/userController');

const router = express.Router();

router.get('/', listUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', replaceUser);

module.exports = router;
