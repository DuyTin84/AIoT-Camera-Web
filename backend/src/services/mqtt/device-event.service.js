const Device = require("../../models/device.model.js");
const DeviceStatus = require("../../models/device-status.model.js");

async function saveDeviceStatus(camera, receivedAt, isRetained = false) {
  //1. Tim hoac tao camera
  const device = await Device.findOneAndUpdate(
    //findOneAndUpdate()	Tìm và cập nhật một document
    { cameraCode: camera.serial_number },
    {
      $setOnInsert: {
        //Chỉ gán giá trị khi tạo document mới
        cameraCode: camera.serial_number,
        name: camera.serial_number,
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true }, //upsert: true	Tạo mới nếu không tìm thấy; returnDocument: "after"	Trả về document sau thao tác; runValidators: true	Bật validation cho thao tác cập nhật
  );

  //2. Luu telemetry
  const telemetry = await DeviceStatus.create({
    deviceId: device._id,
    reportedStatus: camera.status,
    temperature: camera.temperature,
    cpuUsage: camera.cpu_usage,
    memoryUsage: camera.memory_usage,
    timezone: camera.timezone,
    recordedAt: new Date(camera.timestamp), //thời điểm camera ghi nhận dữ liệu
    receivedAt: receivedAt, //thời điểm server nhận dữ liệu
  });

  //3. Cap nhat thoi gian hoat dong gan nhat cua camera
  if (!isRetained) {
    await Device.updateOne(
      { _id: device._id },
      {
        $max: {
          //$max chỉ cập nhật khi giá trị mới lớn hơn giá trị hiện tại.
          lastSeenAt: receivedAt,
        },
      },
    );
  }
  return telemetry;
}

module.exports = { saveDeviceStatus };
