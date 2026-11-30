const express = require('express');
const { handleFileUpload } = require('./upload.controller');
// const asyncHandler = require('../middlewares/asyncHandler');
// const validate = require('../middlewares/validate');
// const { signupSchema, loginSchema } = require('./auth.validation');
const uploadRouter = express.Router();

uploadRouter.post('/',handleFileUpload);

module.exports = uploadRouter