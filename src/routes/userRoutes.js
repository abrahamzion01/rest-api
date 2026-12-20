const express = require('express');
const {
  listUsers,
  getUser,
  createUser,
  replaceUser,
  patchUser,
  deleteUser,
} = require('../controllers/userController');

const router = express.Router();

router.get('/', listUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', replaceUser);
router.patch('/:id', patchUser);
router.delete('/:id', deleteUser);

module.exports = router;
