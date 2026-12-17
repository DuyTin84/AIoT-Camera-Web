function success(res, data, message = "Fetch successfully", statusCode = 200) {
  //Trả dữ liệu thành công thông thường
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta: {
      requestId: res.locals.requestId || null, //requestId được gán trong middleware -> ma dinh danh cua request
    },
  });
}

function paginated(res, data, pagination, message = "Fetch successfully") {
  //Trả danh sách dữ liệu có phân trang
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
    meta: {
      requestId: res.locals.requestId || null,
    },
  });
}

module.exports = {
  success,
  paginated,
};
