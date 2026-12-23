const {
  BadRequestError,
  UnprocessableError,
} = require("../core/errors/index.js");

function validate(schema, source = "query", statusCode = 422) {
  //Hàm validate nhận vào một schema (được định nghĩa bằng Joi) và trả về một middleware function để kiểm tra dữ liệu trong req.query dựa trên schema đó.
  return function (req, res, next) {
    const { error, value } = schema.validate(
      req[source], //Dữ liệu cần validate (mặc định là req.query)
      {
        abortEarly: false, //Nếu có nhiều lỗi, Joi sẽ không dừng lại ở lỗi đầu tiên mà sẽ tiếp tục kiểm tra tất cả các trường và trả về tất cả các lỗi cùng lúc.
        convert: true, //Joi sẽ tự động chuyển đổi các giá trị trong req.query sang kiểu dữ liệu mong muốn (ví dụ: từ chuỗi sang số) nếu có thể.
      },
    );

    if (error) {
      //ID sai định dạng
      if (statusCode === 400) {
        return next(new BadRequestError("Invalid request parameters"));
      }

      //Validation thong thuong
      //Nếu có lỗi xảy ra trong quá trình validate, tạo một mảng errors chứa thông tin chi tiết về từng lỗi.
      const errors = error.details.map((detail) => {
        //Mỗi lỗi được biểu diễn bằng một object chứa các thông tin: path (đường dẫn đến trường bị lỗi), message (thông báo lỗi), rule (quy tắc bị vi phạm), params (các tham số liên quan đến lỗi).
        const params = {};
        if (detail.context?.limit !== undefined) {
          params.limit = detail.context.limit;
        }
        return {
          field:
            detail.type === "object.unknown"
              ? "request"
              : detail.path.join("."),
          message: detail.message,
          rule: detail.type,
          params,
        };
      });

      return next(new UnprocessableError(errors));
    }

    //Luu du lieu da duoc kiem tra
    req.validated = req.validated || {};
    req.validated[source] = value;

    next();
  };
}

module.exports = validate;
