const { randomUUID } = require("node:crypto");

//Mỗi HTTP Request được gán một mã định danh riêng để dễ theo dõi và tìm lỗi.
function requestId(req, res, next) {
  res.locals.requestId = randomUUID(); //Tạo ra một requestId duy nhất cho mỗi request

  res.setHeader("X-Request-Id", res.locals.requestId); //Gán requestId vào header của response
  next(); //Chuyen Request sang Middleware hoặc Controller tiếp theo
}

module.exports = requestId;
