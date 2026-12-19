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
    q: '下列进程间通信（IPC）方式中，通常效率最高的是？',
    options: [
      '管道（pipe）',
      '消息队列',
      '共享内存',
      '信号（signal）'
    ],
    ans: [2],
    exp: '共享内存把同一块物理内存映射到多个进程地址空间，数据无需在内核与用户态之间拷贝，因此最快；代价是需要额外机制（信号量、互斥锁）保证同步。'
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
    q: 'fork() 系统调用的返回值特点是？',
    options: [
      '父进程返回子进程 PID，子进程返回 0，失败返回 -1',
      '父子进程都返回子进程 PID',
      '父进程返回 0，子进程返回自己 PID',
      '两者都返回 0'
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
    options: ['死锁预防（prevention）', '死锁避免（avoidance）', '死锁检测与恢复', '死锁忽略'],
    ans: [1],
    exp: '它在资源分配前先"试分配"并检测系统是否仍处于安全状态，不安全则拒绝。预防是通过破坏四个必要条件（如统一加锁顺序）来杜绝；检测恢复则允许发生后再回滚。'
  },
  {
    id: 'i31', cat: 'interview', type: 'single', level: 2,
    q: '关于虚拟内存与页面置换，正确的说法是？',
    options: [
      'LRU 是理论上最优的置换算法',
      'OPT（最佳置换）不可实现，仅作评价基准；LRU 是常用近似',
      'FIFO 不会出现 Belady 异常',
      '缺页中断不需要操作系统介入'
    ],
    ans: [1],
    exp: 'OPT 需要预知未来访问序列，无法实现。FIFO 存在 Belady 异常（增加物理块反而可能增加缺页次数），LRU 没有该问题。缺页中断由 MMU 触发、OS 的缺页处理程序负责调页。'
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
    q: '自旋锁与互斥锁的适用场景区别是？',
    options: [
      '自旋锁适合临界区很长的情况',
      '互斥锁适合临界区很短的情况',
      '自旋锁适合临界区很短、且不希望发生线程切换的场景（会占用 CPU 忙等）',
      '两者完全相同'
    ],
    ans: [2],
    exp: '互斥锁获取失败会睡眠（有上下文切换开销）；自旋锁忙等消耗 CPU，若锁持有时间长或临界区可阻塞则严重浪费。单核非抢占场景下自旋锁甚至可能死锁。'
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
      '三者都会随连接数增加线性退化，性能相同',
      'epoll 用红黑树管理 fd、就绪事件放入链表，获取就绪 fd 的代价与总连接数无关',
      'epoll 在 Windows 上同样可用',
      'select 没有 fd 数量限制'
    ],
    ans: [1],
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
    q: '关于同步/异步与阻塞/非阻塞，正确的是？',
    options: [
      'select/epoll 属于异步 IO',
      'select/epoll 是同步 IO（读写仍由应用程序自己完成），真正的异步 IO 由内核完成并通知',
      '非阻塞 IO 一定是异步 IO',
      '阻塞 IO 一定比非阻塞慢'
    ],
    ans: [1],
    exp: 'POSIX 定义：同步 IO 中应用程序需自己执行 read/write；异步 IO（aio、IOCP）由内核完成数据拷贝后再通知。IO 多路复用是同步 IO（只是等待就绪的方式更高效）。'
  },
  {
    id: 'i40', cat: 'interview', type: 'single', level: 2,
    q: 'TCP 建立连接需要三次握手，最核心的原因是？',
    options: [
      '确认双方的初始序列号，并验证双向通信能力',
      '为了传输更多数据',
      '因为 UDP 需要两次',
      '为了实现拥塞控制'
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
    q: '主动关闭方进入 TIME_WAIT 并等待 2MSL 的目的不包括？',
    options: [
      '保证最后一个 ACK 能到达对端（丢失时对方可重发 FIN）',
      '让本次连接的残留报文在网络中消散，避免污染新连接',
      '保证连接能被可靠地重复建立',
      '防止旧连接的延迟报文被新连接接收'
    ],
    ans: [2],
    exp: 'TIME_WAIT 会带来端口占用问题（高并发短连接服务上常见），可通过 SO_REUSEADDR、长连接或让客户端主动关闭来缓解。'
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
    q: 'TCP 出现"粘包/拆包"的根本原因是？',
    options: [
      'TCP 是字节流协议，不保留消息边界',
      'TCP 不可靠',
      '网络延迟过大',
      '使用了 UDP'
    ],
    ans: [0],
    exp: '解决方式：固定长度消息、分隔符（如 \n）、或在头部加长度字段（最常用）。UDP 是面向报文的，不会粘包，但也不保证可靠与有序。'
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
      '服务器内部错误',
      '作为网关/代理的服务器从上游收到了无效响应',
      '请求的资源不存在',
      '服务不可用'
    ],
    ans: [1],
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
    q: 'HTTPS 的握手与数据传输特点是？',
    options: [
      '全程使用非对称加密',
      '握手阶段用非对称加密协商会话密钥，之后的业务数据用对称加密传输',
      '全程明文，仅校验域名',
      '不使用证书'
    ],
    ans: [1],
    exp: '非对称计算开销大，仅用于身份认证与密钥交换；真正的数据传输用 AES 等对称算法。CA 证书用于防止中间人攻击，证书链验证失败会导致连接被拒。'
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
    q: 'Cookie 与 Session 的主要区别是？',
    options: [
      'Cookie 存在客户端、Session 数据通常存在服务器，客户端只保存 Session ID',
      'Cookie 一定比 Session 安全',
      'Session 不需要 Cookie 配合',
      '两者都存储在浏览器中'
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
    q: '从浏览器输入 URL 到页面呈现，正确的先后顺序是？',
    options: [
      '渲染 → DNS → TCP → HTTP',
      'DNS 解析 → TCP 连接（HTTPS 还需 TLS 握手）→ 发送 HTTP 请求 → 服务器响应 → 解析渲染',
      'HTTP → DNS → TCP',
      'TCP → DNS → 渲染'
    ],
    ans: [1],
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
    q: 'TCP 服务端 socket 编程的正确调用顺序是？',
    options: [
      'bind → socket → listen → accept',
      'socket → bind → listen → accept → recv/send',
      'listen → socket → bind → accept',
      'socket → connect → listen'
    ],
    ans: [1],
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
      '脏读：读未提交级别下可能读到未提交的数据',
      '不可重复读：只可能在串行化下出现',
      '幻读：只在读未提交下出现',
      '读已提交可以完全避免幻读'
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
    q: '联合索引 (a, b, c) 的"最左前缀原则"意味着？',
    options: [
      '查询条件必须包含 a 才能有效利用该索引（除非满足索引覆盖等特殊情况）',
      '必须按 a、b、c 的顺序书写 WHERE 条件',
      '只能使用第一列',
      '与顺序无关，任意列组合都能用上'
    ],
    ans: [0],
    exp: '索引按 (a,b,c) 字典序排列，因此必须从最左列开始匹配；WHERE 中书写顺序不影响，优化器会重排。范围查询之后的列无法继续使用索引（如 a=1 AND b>2 后的 c 失效）。'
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
      '定时删除（到期立即删）',
      '惰性删除 + 定期删除相结合',
      '永不过期，靠内存淘汰',
      '每次访问全部扫描'
    ],
    ans: [1],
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
    q: 'CAP 理论指的是分布式系统无法同时完美满足？',
    options: [
      '一致性、可用性、分区容错性（三者最多同时满足两项，且 P 通常必须接受）',
      '并发、原子、持久',
      '缓存、异步、分区',
      '成本、可用、性能'
    ],
    ans: [0],
    exp: '网络分区（P）在现实中不可避免，因此实际取舍多在 C 与 A 之间：CP 系统（如 etcd/ZooKeeper）保证一致，AP 系统（如 Cassandra）保证可用并追求最终一致。'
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
