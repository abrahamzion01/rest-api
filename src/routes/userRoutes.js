const express = require('express');
const {
  listUsers,
  getUser,
  createUser,
  replaceUser,
  patchUser,
  deleteUser,
} = require('../controllers/userController');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

const COLLECTION_METHODS = ['GET', 'HEAD', 'POST'];
const ITEM_METHODS = ['GET', 'HEAD', 'PUT', 'PATCH', 'DELETE'];

router.get('/', listUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', replaceUser);
router.patch('/:id', patchUser);
router.delete('/:id', deleteUser);

// Valid paths hit with unsupported methods get a proper 405 response
router.all('/', methodNotAllowed(COLLECTION_METHODS));
router.all('/:id', methodNotAllowed(ITEM_METHODS));

module.exports = router;
