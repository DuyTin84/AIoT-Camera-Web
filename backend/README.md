Luồng MQTT: server.js → mqtt.service.js → mqtt-message.handler.js (+ mqtt.constants.js) → device-status.handler.js → mqtt.validation.js.

| File                       | Trách nhiệm                                                                           |
| :------------------------- | :------------------------------------------------------------------------------------ |
| `device.service.js`        | Quản lý camera, tính toán trạng thái hoạt động, truy vấn danh sách và chi tiết camera |
| `device-status.service.js` | Lưu trữ và truy vấn telemetry                                                         |
| `device.model.js`          | Cấu trúc thông tin camera                                                             |
| `device-status.model.js`   | Cấu trúc lịch sử telemetry                                                            |
| `device.constants.js`      | Hằng số liên quan đến thiết bị                                                        |

Lệnh chạy tạo tài khoản admin: node src/scripts/seed-admin.js
