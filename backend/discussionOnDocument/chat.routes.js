const express = require('express');
const { handleUserQueries } = require('./chat.controller');
// const asyncHandler = require('../middlewares/asyncHandler');
// const validate = require('../middlewares/validate');
// const { signupSchema, loginSchema } = require('./auth.validation');
const chatRouter = express.Router();

chatRouter.post('/', handleUserQueries);

module.exports = chatRouter