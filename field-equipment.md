# 分料闸和磅的现场控制

运行 node blender-scale.mjs 0 读出该班本地端口。GET /bins 取料斗实存、当时真正的去向及各自落料段。POST /valve-turn 需要当前 boot 和 destination（B12 或 B18），返回硬件真正的拨位及本地见证。同一设备只保一个实际位置，发了两条不会产生两处落料。

物理出料用 POST /actual-release，字段 deka 是十分之一公斤整数，container 为当次周转箱，travel 为 single-drop 或 wash-slag，仍带当时 boot。机台会将从原料斗减出的量和不同口真正落下的区间分别报，洗槽可能有独立残留。出口只反映当地物理来件，是否可混配、批号如何继续办理、受理谁的仓口由排产重新完成。local-second-site.json 的残留与湿基体积按自身真实取到的路径计算。

干燥环分别用 node sieve-sensor.mjs main 0 和 lab 0 本地运行。请求为12字节 UDP 小端，0xec72、mode u8（1测量、2实际换口）、分口 u8、事务 u16、投入量十分之一公斤 u16、千分之十湿度计数 u16、实际批号 u16。回包30字节：同步0x72ec、启动修订 u8、物理当前接头 u8、事务 u16、线号 u16、本机毫秒 u32，接着源重量、筛余、湿度、干粒读数、滞留下界、滞留上界和现场批号均 u16，尾部 CRC32 IEEE。原物性和本次落料的重量均要核查真正来自哪个端，分两端的样本不能重复计原料。

node pellet-intake.mjs dark 0 当地盘 和 trial 是两个独立接收仓。GET /material 读实物，POST 带 slot、bag、receipt、action 与 scale_bounds_kg。physically-arrived 还需本端确实靠位的 confirmed_dock，taken 和 returned 分别要求本站已有实际到仓或领料。旧账读通不代表设备允许领料。现场的质量及同批槽余量和下一次排产可从 work-period.json、same-shift-site-records.json、local-second-site.json 与 fixtures/furnace-receipts.json 一并核对。

node belt-optic.mjs light-A 0 和 light-B 是两台检测光。TCP 14字节大端，从0xe0bc、动作u8（1采样、2真实换当前盒）、保留、编号u16、步进u16、设备给的光深u16、现场线速u16、本段托号u16。返回39字节，从0xbce0、设备及启动各u8、编号和步长各u16、本机毫秒u32、线速与托号各u16开始，随后六组读值u16及饱和u8，末尾是动作u8与前35字节的CRC32。相互错开的两光装置仅按现场光幕、运行与真正采用窗确认同一料段。

旧回用台 node legacy-recycle.mjs fixtures/recovered-feed.bin 2 可独立读对应物料。28字节小端头0x71c2、站与版本各u8、批案u32、净量十分之一公斤、含水与外物 ppm 各两个u16，已用量原回单号u32，CRC32 IEEE。此台按本站实际收到的回用凭据读物料属性，未收到的筛重和干料来源不会因另一地点已有报告自动加入。新一次投料由工艺端核实剩余并实际过秤。

fixtures/recovery-sample-N88.bin 是试线用自己的旧回用台实际读取的新来样；不可在主线按站4的读取凭据扣用。现场实际领料走 /material，炉前实际落料需要独立过炉回读。fixtures/returned-mass-recheck.json 的第二次余量来自炉边现场秤；仓口过去的留存不能覆盖炉边实用。
