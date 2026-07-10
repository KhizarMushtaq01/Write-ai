// utils/apiResponse.js
const apiResponse = {
  success: (res, data, message = 'Success', statusCode = 200) => {
    return res.status(statusCode).json({ success: true, message, data });
  },
  error: (res, message = 'Something went wrong', statusCode = 500, errors = []) => {
    return res.status(statusCode).json({ success: false, message, errors });
  }
};

module.exports = apiResponse;
