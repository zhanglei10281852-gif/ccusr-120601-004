# 再生粒料分仓与返料接续

料仓的原量程和下口物理采用以本地柜为准。旧线原始采样长度不是稳定称重区间，重算时须保留退等记录。

现场输入在 fixtures 下。work-period.json 包含交班起始状态、体验窗及此时同场物理数据，field-records.ndjson 每行为一份独立现场来件。scale.bin 的小端记录依次为 磅号 (u16), 设备毫秒 (u32), 负重回次 (u16), 仓口 (u16), 毛重十分之一公斤 (i16), 皮重暂读 (i16), 状态 (u8)，前 15 字节数据，尾部有四字节小端 CRC32 IEEE。给定同一共同时标的开始和实际接合，只有各自观察到的操作进入本机留存。

Node.js 22 或更高版本，无需第三方包。npm test 只跑设备和既有消费端。设备入口各自启动，分别用 node field-panel.mjs floor-scale 0 和 node field-panel.mjs sort-diverter 0，读取真实本地端口。独立接头、当前物理位和动作参数见 panel-map.json。

终端接收端独立启动，可分别用 node local-intake.mjs bond-store 0 路径 和 node local-intake.mjs furnace 0 另一路径。路径为本地日志位置，各自可单独恢复。对应口的消息结构见 desk-map.json。
