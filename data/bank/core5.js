var CORE5 = [
  {
    id: 'a97', cat: 'algo', type: 'multi', level: 2,
    q: '关于并查集的应用，正确的有？（多选）',
    options: [
      '判断图的连通分量',
      'Kruskal 最小生成树中判断是否形成环',
      '动态连通性问题（如社交网络好友关系合并）',
      '求单源最短路径'
    ],
    ans: [0, 1, 2],
    exp: '并查集只维护"是否属于同一集合"，不保存距离或路径信息，因此不能用于最短路（带权并查集是其变体，可维护相对关系）。'
  },
  {
    id: 'a98', cat: 'algo', type: 'single', level: 2,
    q: '算法分析中"均摊复杂度"的典型例子是？',
    options: [
      'vector::push_back 的扩容：单次最坏 O(n)，但连续 n 次操作的平均代价为 O(1)',
      '二分查找 O(log n)',
      '冒泡排序 O(n²)',
      '归并排序 O(n log n)'
    ],
    ans: [0],
    exp: '容量按倍数（通常 2 倍）增长时，扩容总拷贝次数不超过 2n，因此 n 次 push_back 的均摊代价为 O(1)。这是"几何扩容"策略的价值所在。'
  },
  {
    id: 'a99', cat: 'algo', type: 'judge', level: 1,
    q: '算法设计中的"空间换时间"指通过额外存储（缓存、哈希、预处理结果）来降低时间复杂度。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。典型案例：哈希表把查找从 O(n) 降到 O(1)、前缀和把区间查询从 O(n) 降到 O(1)、记忆化搜索避免重复子问题。'
  },
  {
    id: 'a100', cat: 'algo', type: 'single', level: 2,
    q: '分析递归式 T(n) = T(n/2) + O(1) 的时间复杂度是？',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    ans: [1],
    exp: '每层只处理常数工作量、规模减半，共 log n 层，因此 O(log n)。这正是二分查找的递归式；若每层工作量是 O(n) 且只有一个子问题（如某些分治），则也是 O(n log n)。'
  },

  {
    id: 'i25', cat: 'interview', type: 'single', level: 2,
    q: "同一主机的两个进程反复读取同一大块数据，希望直接访问同一份映射并减少中转复制，适合哪种 IPC？",
    options: [
      "本地流式套接字",
      "命名管道传输",
      "共享内存映射",
      "内核消息队列"
    ],
    ans: [2],
    exp: "共享内存允许不同进程映射同一块存储。可变数据仍要设计同步方式、对象生存期及偏移表示，实际性能与访问模式有关。"
  },
  {
    id: 'i26', cat: 'interview', type: 'multi', level: 2,
    q: '常见的 Linux 进程间通信方式有？（多选）',
    options: ['管道与命名管道（FIFO）', '消息队列', '共享内存 + 信号量', 'Unix Domain Socket'],
    ans: [0, 1, 2, 3],
    exp: '管道适合父子进程流式传输；消息队列按消息边界传递且自带优先级；共享内存 + 信号量适合高频大数据；Unix Domain Socket 支持双向且可传递文件描述符。'
  },
  {
    id: 'i27', cat: 'interview', type: 'single', level: 2,
    q: "POSIX 下 fork() 成功后，父子进程分别得到什么返回值？",
    options: [
      "父进程得到子进程 PID，子进程得到 0",
      "父进程得到 0，子进程得到父进程 PID",
      "父子进程都得到新创建的子进程 PID",
      "父进程得到自身 PID，子进程得到父进程 PID"
    ],
    ans: [0],
    exp: '这正是"一次调用、两次返回"的由来。fork 后子进程获得父进程地址空间的写时拷贝（COW）副本，父子从 fork 返回处继续执行，通过返回值区分身份。'
  },
  {
    id: 'i28', cat: 'interview', type: 'judge', level: 2,
    q: '僵尸进程是指子进程已退出但父进程尚未调用 wait/waitpid 回收，其进程表项仍然占用；大量僵尸进程会耗尽 PID 资源。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。解决方式：父进程 wait、或捕获 SIGCHLD 并忽略（由 init 收养回收）。孤儿进程则是父进程先退出、子进程被 init(PID 1) 收养，不会成为僵尸。'
  },
  {
    id: 'i29', cat: 'interview', type: 'multi', level: 2,
    q: '常见的进程/线程调度算法包括？（多选）',
    options: ['先来先服务（FCFS）', '时间片轮转（RR）', '多级反馈队列', '最短作业优先（SJF）与优先级调度'],
    ans: [0, 1, 2, 3],
    exp: '多级反馈队列综合了 RR 与优先级：新任务高优先级短时间片，用完降级，兼顾响应时间与吞吐量，是通用 OS 的主流方案。'
  },
  {
    id: 'i30', cat: 'interview', type: 'single', level: 2,
    q: '银行家算法属于死锁处理中的哪一类？',
    options: [
      "死锁检测",
      "死锁避免",
      "死锁预防",
      "死锁恢复"
    ],
    ans: [1],
    exp: '它在资源分配前先"试分配"并检测系统是否仍处于安全状态，不安全则拒绝。预防是通过破坏四个必要条件（如统一加锁顺序）来杜绝；检测恢复则允许发生后再回滚。'
  },
  {
    id: 'i31', cat: 'interview', type: 'single', level: 2,
    q: "页面置换算法的选择依据，哪一项正确？",
    options: [
      "OPT 按过去访问间隔预测下一次访问",
      "FIFO 淘汰上次访问最早的页",
      "LRU 淘汰累计访问次数最少的页",
      "OPT 淘汰未来最晚才会访问的页"
    ],
    ans: [3],
    exp: "OPT 选择最晚再次使用的页，永不再用的页优先。它需要未来访问序列，常用于离线比较。LRU 看最近一次使用，FIFO 看进入内存的时间。"
  },
  {
    id: 'i32', cat: 'interview', type: 'judge', level: 2,
    q: '分页管理会产生内部碎片（最后一页未用满），分段管理会产生外部碎片（段与段之间的空隙）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。现代 OS 多采用"段页式"：先按逻辑分段（便于共享与保护），再把每段分页（便于物理内存管理），兼顾两者优点。'
  },
  {
    id: 'i33', cat: 'interview', type: 'multi', level: 2,
    q: '下列哪些情况会导致 CPU 从用户态切换到内核态？（多选）',
    options: ['系统调用（如 read/write）', '异常（如除零、缺页）', '外部中断（如网卡数据到达）', '普通的函数调用'],
    ans: [0, 1, 2],
    exp: '前三种都需要陷入内核执行特权代码，涉及栈切换与上下文保存，因此系统调用开销远大于普通函数调用——这也是高性能程序要减少系统调用次数的原因。'
  },
  {
    id: 'i34', cat: 'interview', type: 'single', level: 2,
    q: "其他条件相近，哪种情况更适合短暂自旋等待锁？",
    options: [
      "临界区内需要等待磁盘读取完成",
      "持有锁的线程经常被调度器换出",
      "多核上持锁很短且持有者正运行",
      "单核上高优先级线程等待低优先级持锁者"
    ],
    ans: [2],
    exp: "持有者正在另一个核运行且很快能释放锁时，短暂自旋可能避免休眠和唤醒成本。长时间等待会占用 CPU。具体互斥量实现也可能先自旋再阻塞。"
  },
  {
    id: 'i35', cat: 'interview', type: 'multi', level: 2,
    q: '常用的线程同步机制包括？（多选）',
    options: ['互斥量（mutex）', '读写锁（shared_mutex）', '条件变量（condition_variable）', '原子操作与内存序（std::atomic）'],
    ans: [0, 1, 2, 3],
    exp: '条件变量必须与互斥量配合使用，且等待时应使用带谓词的 wait(lambda) 以处理虚假唤醒（spurious wakeup）。'
  },
  {
    id: 'i36', cat: 'interview', type: 'single', level: 2,
    q: '关于 select / poll / epoll，正确的说法是？',
    options: [
      "poll 会在内核长期保留上轮监听集合",
      "epoll_wait 每次都要重新传入全部描述符",
      "select 返回后原始集合仍能直接复用",
      "epoll 可复用注册集合并取回就绪事件"
    ],
    ans: [3],
    exp: 'select/poll 每次都要把整个 fd 集合拷入内核并线性扫描，为 O(n)；epoll 通过回调把就绪 fd 加入就绪队列，epoll_wait 只取就绪项，适合大量连接、少量活跃的场景（C10K）。'
  },
  {
    id: 'i37', cat: 'interview', type: 'judge', level: 2,
    q: 'epoll 的边缘触发（ET）模式要求 socket 设置为非阻塞，并且要一次性把数据读完（循环 read 直到 EAGAIN）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。ET 只在状态变化时通知一次，若没读完剩余数据就会丢失事件；LT（水平触发）则只要缓冲区有数据就持续通知，编程更友好但效率略低。'
  },
  {
    id: 'i38', cat: 'interview', type: 'multi', level: 2,
    q: 'select 的主要缺点包括？（多选）',
    options: [
      'fd 数量受 FD_SETSIZE（通常 1024）限制',
      '每次调用都要把 fd 集合从用户态拷贝到内核态',
      '返回后需 O(n) 遍历全部 fd 才能找出就绪者',
      '不支持可读/可写/异常事件分离'
    ],
    ans: [0, 1, 2],
    exp: 'select 其实支持 readfds/writefds/exceptfds 三类事件分离，D 不是缺点。poll 用链表突破了数量限制，但仍需遍历。'
  },
  {
    id: 'i39', cat: 'interview', type: 'single', level: 2,
    q: "Linux 非阻塞套接字配合 epoll，哪项正确？",
    options: [
      "阻塞等待就绪意味着之后的套接字只能阻塞读",
      "epoll 通知就绪，应用再发起读写",
      "非阻塞 read 返回后内核会自动完成余下读取",
      "就绪事件表示数据已复制到应用缓冲区"
    ],
    ans: [1],
    exp: "就绪通知表示可以尝试读写，实际调用仍需处理短读写、EAGAIN 和错误。异步完成通知则对应已提交操作的完成结果。"
  },
  {
    id: 'i40', cat: 'interview', type: 'single', level: 2,
    q: 'TCP 建立连接需要三次握手，最核心的原因是？',
    options: [
      "确认双方初始序列号和双向可达性",
      "先独立协商两个方向的拥塞窗口",
      "为后续每次传输确定不变的超时时间",
      "分别验证双方应用已接收第一条消息"
    ],
    ans: [0],
    exp: '两次握手无法让双方都确认"对方能收到自己的信息"；三次握手同时完成了双方初始序列号（ISN）的同步，并为防止历史重复连接请求提供基础。'
  },
  {
    id: 'i41', cat: 'interview', type: 'multi', level: 2,
    q: 'TCP 断开连接需要四次挥手的原因包括？（多选）',
    options: [
      'TCP 是全双工的，每个方向都要单独关闭',
      '被动关闭方在收到 FIN 后可能还有数据未发送完，需等发完再发自己的 FIN',
      'ACK 与 FIN 通常不能合并（除非开启延迟确认且恰好同时关闭）',
      '因为要等待 2MSL'
    ],
    ans: [0, 1, 2],
    exp: 'TIME_WAIT 的 2MSL 等待发生在挥手之后，不是挥手需要四次的原因。'
  },
  {
    id: 'i42', cat: 'interview', type: 'single', level: 2,
    q: "TCP 进入 TIME_WAIT 的目的不包括哪一项？",
    options: [
      "降低旧连接报文干扰后续连接的风险",
      "允许末次确认丢失时再确认重传的 FIN",
      "通知对端应用已处理完全部请求",
      "为网络里仍在传输的旧报文留出消失时间"
    ],
    ans: [2],
    exp: "TIME_WAIT 保留状态以便再次确认重传的 FIN，也有助于旧连接报文过期。TCP 的确认无法证明对端应用已经处理了请求。"
  },
  {
    id: 'i43', cat: 'interview', type: 'multi', level: 2,
    q: 'TCP 拥塞控制的四个阶段包括？（多选）',
    options: ['慢启动（slow start）', '拥塞避免（congestion avoidance）', '快速重传（fast retransmit）', '快速恢复（fast recovery）'],
    ans: [0, 1, 2, 3],
    exp: '慢启动指数增长直到 ssthresh，之后线性增长（拥塞避免）；收到 3 个重复 ACK 触发快重传而非等超时，随后进入快恢复。'
  },
  {
    id: 'i44', cat: 'interview', type: 'judge', level: 2,
    q: 'TCP 的滑动窗口用于流量控制（接收方通告窗口大小限制发送速率），而拥塞窗口用于拥塞控制，实际发送窗口取二者较小值。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。窗口为 0 时发送方停止并启动持续定时器探测（避免死锁）；糊涂窗口综合征（Silly Window Syndrome）需要通过 Nagle 算法等手段缓解。'
  },
  {
    id: 'i45', cat: 'interview', type: 'single', level: 2,
    q: "为什么 TCP 的两次 send 可能被一次 recv 读出？",
    options: [
      "TCP 只提供连续字节流，不记录消息起止边界",
      "接收端窗口大小决定每条消息的边界",
      "每个 TCP 报文段都必须对应一次 recv",
      "只有开启 Nagle 算法才会合并消息"
    ],
    ans: [0],
    exp: "TCP 提供字节流。应用可以加长度前缀、使用有转义规则的分隔符或约定固定长度。接收端要处理不足一帧和同时收到多帧的情形。"
  },
  {
    id: 'i46', cat: 'interview', type: 'multi', level: 2,
    q: 'TCP 保证可靠传输的机制包括？（多选）',
    options: ['序列号与确认应答', '超时重传与快速重传', '校验和', '排序去重、流量控制与拥塞控制'],
    ans: [0, 1, 2, 3],
    exp: '这些机制叠加使 TCP 成为可靠有序的字节流服务；代价是首部开销大、握手与重传带来延迟，因此实时音视频常用 UDP + 自定义可靠性策略。'
  },
  {
    id: 'i47', cat: 'interview', type: 'single', level: 1,
    q: 'HTTP 状态码 502 表示？',
    options: [
      "服务器暂时无法提供服务",
      "网关等待上游响应超时",
      "源服务器发生未分类的内部错误",
      "网关收到无效的上游响应"
    ],
    ans: [3],
    exp: '常见对照：500 服务器内部错误、404 资源不存在、403 无权限、401 未认证、503 服务不可用（过载或维护）、504 网关超时、301/302 重定向。'
  },
  {
    id: 'i48', cat: 'interview', type: 'multi', level: 2,
    q: '关于 GET 与 POST，正确的说法有？（多选）',
    options: [
      '语义上 GET 用于获取资源且应为幂等，POST 用于提交并可能改变服务器状态',
      'GET 请求通常可被缓存、可收藏为书签，参数出现在 URL 中',
      'HTTP 协议本身并未硬性限制 GET 的 URL 长度，限制来自浏览器与服务器实现',
      'POST 一定比 GET 安全'
    ],
    ans: [0, 1, 2],
    exp: '两者都不安全（明文传输，除非用 HTTPS）；POST 参数在 body 中只是"不易被直接看到"，不能替代加密。'
  },
  {
    id: 'i49', cat: 'interview', type: 'single', level: 2,
    q: "关于常规 HTTPS 连接中 TLS 的作用，哪项正确？",
    options: [
      "握手完成后每条业务消息仍用证书公钥直接加密",
      "握手建立共享密钥，记录层用对称密钥保护数据",
      "服务器证书直接充当双方传输业务数据的密钥",
      "握手只验证身份，后续业务内容依靠 TCP 保密"
    ],
    ans: [1],
    exp: "握手协商参数并建立密钥，常见的证书模式还要验证服务器身份。记录层用协商得到的对称密钥保护数据。"
  },
  {
    id: 'i50', cat: 'interview', type: 'judge', level: 2,
    q: 'HTTP/2 通过二进制分帧与多路复用解决了 HTTP/1.1 的队头阻塞问题，并支持头部压缩（HPACK）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。但它仍基于 TCP，TCP 层的丢包重传仍会造成队头阻塞；HTTP/3 改用基于 UDP 的 QUIC，把流级别的可靠性上移，彻底解决了这一问题。'
  },
  {
    id: 'i51', cat: 'interview', type: 'single', level: 2,
    q: "典型的服务端 Session 配合会话标识 Cookie 时，数据如何分工？",
    options: [
      "浏览器用 Cookie 保存标识，服务端保存会话数据",
      "Cookie 只存于服务器，会话存于浏览器",
      "浏览器保存会话数据，服务端只保存标识",
      "浏览器和服务端各自维护完整且同步的会话副本"
    ],
    ans: [0],
    exp: 'Session 通常依赖 Cookie 传递 Session ID（也可 URL 重写）。Cookie 可设 HttpOnly（防 JS 读取）、Secure（仅 HTTPS）、SameSite（防 CSRF）。'
  },
  {
    id: 'i52', cat: 'interview', type: 'multi', level: 2,
    q: '关于 DNS，正确的说法有？（多选）',
    options: [
      '查询通常基于 UDP 53 端口，响应过大或区域传送时使用 TCP',
      '解析顺序通常是：浏览器缓存 → 系统缓存/hosts → 本地 DNS 服务器 → 根/顶级/权威服务器',
      'DNS 结果会被 TTL 控制缓存时长',
      'DNS 一定返回唯一 IP'
    ],
    ans: [0, 1, 2],
    exp: '一个域名可对应多个 IP（如 CDN、负载均衡），DNS 也可基于来源返回不同结果（智能解析）。'
  },
  {
    id: 'i53', cat: 'interview', type: 'single', level: 2,
    q: "首次访问一个域名，使用 HTTPS 和 HTTP/1.1，无缓存、代理、连接复用或提前数据，哪个顺序正确？",
    options: [
      "TCP → DNS → TLS → HTTP 请求",
      "DNS → TCP → HTTP 请求 → TLS",
      "DNS → TCP → TLS → HTTP 请求",
      "DNS → TLS → TCP → HTTP 请求"
    ],
    ans: [2],
    exp: '完整链路还包括：URL 解析、缓存判断、可能的重定向、连接复用（keep-alive）、资源下载、DOM/CSSOM 构建、布局与绘制。'
  },
  {
    id: 'i54', cat: 'interview', type: 'multi', level: 2,
    q: '关于 WebSocket 与 HTTP 长轮询，正确的说法有？（多选）',
    options: [
      'WebSocket 是全双工长连接，服务端可主动推送',
      'WebSocket 通过 HTTP Upgrade 握手建立，之后使用独立的帧协议',
      '长轮询是客户端反复发起请求模拟推送，开销更大',
      'WebSocket 无法穿过代理'
    ],
    ans: [0, 1, 2],
    exp: 'WebSocket 使用 ws/wss（80/443），通常可穿透常规代理；需要心跳（ping/pong）保活并处理断线重连。'
  },
  {
    id: 'i55', cat: 'interview', type: 'single', level: 1,
    q: "使用 IPv4、显式绑定端口的 TCP 服务端，建立监听并获取连接的常规顺序是？",
    options: [
      "socket → connect → listen → accept",
      "socket → bind → accept → listen",
      "socket → bind → listen → accept",
      "socket → listen → bind → accept"
    ],
    ans: [2],
    exp: '客户端侧是 socket → connect。服务端 accept 返回的是新 socket（与监听 socket 分开），监听 socket 只负责接受连接。'
  },
  {
    id: 'i56', cat: 'interview', type: 'judge', level: 2,
    q: '数据库索引可以显著加快查询，但会降低写入（INSERT/UPDATE/DELETE）性能并占用额外存储空间。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。每次写入都要维护索引结构（B+ 树的分裂合并）。因此要为高频查询列建索引，避免对低区分度列（如性别）或很少被查询的列建索引。'
  },
  {
    id: 'i57', cat: 'interview', type: 'multi', level: 1,
    q: '数据库事务的 ACID 分别指？（多选）',
    options: ['原子性（Atomicity）', '一致性（Consistency）', '隔离性（Isolation）', '持久性（Durability）'],
    ans: [0, 1, 2, 3],
    exp: '实现手段：原子性靠 undo log，持久性靠 redo log，隔离性靠锁与 MVCC，一致性是前三者的共同结果。'
  },
  {
    id: 'i58', cat: 'interview', type: 'single', level: 2,
    q: '下列哪种现象与隔离级别的对应是正确的？',
    options: [
      "读未提交可能读到他人尚未提交的值",
      "幻读专指同一行被其他事务更新了字段",
      "不可重复读是指读到已回滚事务写入的值",
      "读已提交要求同一事务两次查询结果相同"
    ],
    ans: [0],
    exp: '读未提交 → 脏读；读已提交 → 避免脏读但存在不可重复读；可重复读 → 避免不可重复读，仍可能幻读（MySQL InnoDB 靠 MVCC + 间隙锁缓解）；串行化 → 全部避免但并发度最低。'
  },
  {
    id: 'i59', cat: 'interview', type: 'judge', level: 3,
    q: 'MySQL InnoDB 的默认隔离级别是可重复读（RR），它同时依赖 MVCC（快照读）与 next-key 锁（当前读）来避免幻读。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。快照读（普通 SELECT）通过 ReadView 看到事务开始时的版本；当前读（SELECT ... FOR UPDATE、UPDATE、DELETE）通过行锁 + 间隙锁锁住区间，阻止新行插入。'
  },
  {
    id: 'i60', cat: 'interview', type: 'multi', level: 2,
    q: '下列哪些写法可能导致索引失效？（多选）',
    options: [
      '在索引列上使用函数或表达式，如 WHERE YEAR(date_col) = 2024',
      'LIKE 以通配符开头，如 LIKE "%abc"',
      '联合索引未从最左列开始使用',
      '索引列发生隐式类型转换（如字符串列传入数字）'
    ],
    ans: [0, 1, 2, 3],
    exp: '排查手段：EXPLAIN 查看 type/key/rows/Extra（Using filesort、Using temporary 通常是告警信号）。'
  },
  {
    id: 'i61', cat: 'interview', type: 'single', level: 2,
    q: "普通 B+ 树联合索引 (a,b,c)，哪个条件直接给出了连续两列的最左等值前缀？",
    options: [
      "a=1 AND b=2",
      "a>1 AND b=2",
      "a=1 AND c=3",
      "b=2 AND c=3"
    ],
    ans: [0],
    exp: "按 (a,b,c) 字典序排列时，a 和 b 都固定可直接缩小到对应范围。跳过 b 无法形成两列连续等值前缀。后续列仍可能用于过滤，能否实际选用索引取决于优化器。"
  },
  {
    id: 'i62', cat: 'interview', type: 'multi', level: 1,
    q: 'Redis 常用的数据类型包括？（多选）',
    options: ['String', 'Hash / List', 'Set / Sorted Set（ZSet）', 'Bitmap / HyperLogLog / Stream'],
    ans: [0, 1, 2, 3],
    exp: 'ZSet 用跳表 + 哈希表实现，支持按分数范围查询，是排行榜与延迟队列的基础；HyperLogLog 用极小内存做基数统计（有约 0.81% 误差）。'
  },
  {
    id: 'i63', cat: 'interview', type: 'multi', level: 2,
    q: '关于 Redis 持久化，正确的说法有？（多选）',
    options: [
      'RDB 是某一时刻的内存快照，恢复快但可能丢失最后一次快照后的数据',
      'AOF 以追加日志方式记录写命令，数据更安全但文件更大',
      '可以同时开启两者，Redis 重启时优先使用 AOF 恢复',
      'RDB 每次写操作都会落盘'
    ],
    ans: [0, 1, 2],
    exp: '生产环境常采用混合持久化（AOF 重写时以 RDB 格式写入头部），兼顾恢复速度与数据安全。'
  },
  {
    id: 'i64', cat: 'interview', type: 'multi', level: 2,
    q: '缓存穿透、击穿、雪崩的常见应对手段包括？（多选）',
    options: [
      '穿透：布隆过滤器过滤不存在的 key、缓存空值并设置短过期',
      '击穿：热点 key 过期时用互斥锁或逻辑过期，只允许一个请求回源',
      '雪崩：过期时间加随机抖动、多级缓存、限流降级',
      '三者都可以通过无限增大缓存容量解决'
    ],
    ans: [0, 1, 2],
    exp: '核心思路：让"到数据库的请求"可控可预测。此外还有预热、熔断（如 Sentinel/Hystrix 思路）等手段。'
  },
  {
    id: 'i65', cat: 'interview', type: 'single', level: 2,
    q: 'Redis 的过期键删除策略是？',
    options: [
      "每个键各自创建定时线程并准时执行删除",
      "仅在下一次读取相应键时检查并删除",
      "仅在可用内存不足时按淘汰策略删除",
      "访问时检查过期，另有周期性主动清理"
    ],
    ans: [3],
    exp: '惰性删除在访问时判断是否过期（省 CPU），定期删除随机抽样清理（避免内存堆积）。内存不足时再由 maxmemory-policy（如 allkeys-lru）淘汰。'
  },
  {
    id: 'i66', cat: 'interview', type: 'judge', level: 3,
    q: '用 Redis 实现分布式锁时，加锁必须设置过期时间且要保证"加锁与设过期"的原子性，释放锁时应先校验持有者再删除（通常用 Lua 脚本保证原子）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。否则会出现"业务超时导致锁被别人获取后又被误删"的问题。SET key value NX PX 30000 是标准写法；Redlock 在时钟漂移等场景下存在争议，需谨慎评估。'
  },
  {
    id: 'i67', cat: 'interview', type: 'multi', level: 2,
    q: '常见的负载均衡策略包括？（多选）',
    options: ['轮询与加权轮询', '最少连接数', '源地址哈希', '一致性哈希（节点变化时仅少量 key 需要迁移）'],
    ans: [0, 1, 2, 3],
    exp: '一致性哈希通过虚拟节点解决数据倾斜；它在分布式缓存扩缩容场景下能把重分布代价从 O(n) 降到约 1/n。'
  },
  {
    id: 'i68', cat: 'interview', type: 'single', level: 2,
    q: "CAP 模型下，发生网络分区仍要继续服务时，哪两项无法同时对所有请求保证？",
    options: [
      "线性一致性与可用性",
      "事务隔离性与可用性",
      "线性一致性与本地持久性",
      "持久性与事务原子性"
    ],
    ans: [0],
    exp: "分区期间，若每个非故障节点都必须响应，隔离一侧可能无法获知另一侧的新写入。若要保证线性一致性，就可能需要等待或拒绝某些请求。"
  },
  {
    id: 'i69', cat: 'interview', type: 'judge', level: 1,
    q: '引入消息队列的主要收益是削峰填谷、异步处理与系统解耦，代价是引入了额外的复杂性与一致性考量。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。配套问题包括：消息丢失（持久化 + 确认）、重复消费（幂等设计）、顺序性（分区内有序）、堆积（扩容消费者 + 限流）。'
  },
  {
    id: 'i70', cat: 'interview', type: 'multi', level: 2,
    q: 'C/C++ 程序从源码到可执行文件，通常经历的阶段有？（多选）',
    options: ['预处理（宏展开、头文件包含）', '编译（词法/语法/语义分析、优化、生成汇编）', '汇编（生成目标文件 .o）', '链接（符号解析与重定位，合并静态库与动态库）'],
    ans: [0, 1, 2, 3],
    exp: '链接错误常见两类：undefined reference（找不到定义）与 multiple definition（重复定义）。'
  }
]
if(typeof module!=="undefined" && module.exports) module.exports=CORE5
