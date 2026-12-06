# 分料闸和磅的现场控制

运行 node blender-scale.mjs 0 读出该班本地端口。GET /bins 取料斗实存、当时真正的去向及各自落料段。POST /valve-turn 需要当前 boot 和 destination（B12 或 B18），返回硬件真正的拨位及本地见证。同一设备只保一个实际位置，发了两条不会产生两处落料。

物理出料用 POST /actual-release，字段 deka 是十分之一公斤整数，container 为当次周转箱，travel 为 single-drop 或 wash-slag，仍带当时 boot。机台会将从原料斗减出的量和不同口真正落下的区间分别报，洗槽可能有独立残留。出口只反映当地物理来件，是否可混配、批号如何继续办理、受理谁的仓口由排产重新完成。local-second-site.json 的残留与湿基体积按自身真实取到的路径计算。
