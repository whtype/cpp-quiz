var CORE6 = [
  {
    id: 'i71', cat: 'interview', type: 'single', level: 2,
    q: "使用普通静态归档库链接应用时，哪项正确？",
    options: [
      "静态链接通常将所需目标代码并入程序",
      "静态链接运行时仍需从原归档库装入符号",
      "动态库更新后所有调用方都必须重新编译源文件",
      "动态链接在编译每个源文件时复制完整库代码"
    ],
    ans: [0],
    exp: "静态链接通常把所需目标代码并入链接产物。程序仍可能依赖其他动态库。动态链接则需要在装载或运行时解析对应库的符号。"
  },
  {
    id: 'i72', cat: 'interview', type: 'multi', level: 2,
    q: '常见的设计模式及其用途，匹配正确的有？（多选）',
    options: [
      '单例：全局唯一实例（如配置管理、日志器）',
      '工厂/抽象工厂：把对象创建与使用解耦',
      '观察者：一对多的发布订阅通知',
      '策略：把可替换的算法封装起来，运行时选择'
    ],
    ans: [0, 1, 2, 3],
    exp: '面试常追问"线程安全单例"：C++11 起最简洁的写法是函数内静态局部变量（Meyers Singleton），标准保证其初始化线程安全。'
  },
  {
    id: 'i73', cat: 'interview', type: 'single', level: 2,
    q: 'SOLID 中的"开闭原则"指的是？',
    options: [
      "通过稳定接口扩展行为，少改已有逻辑",
      "让客户端仅依赖自己实际使用的接口",
      "合并所有同类逻辑到一个可修改的分支表",
      "让每个模块只具有一个发生变化的原因"
    ],
    ans: [0],
    exp: '其余四条：单一职责（一个类只有一个变化原因）、里氏替换（子类可替换父类）、接口隔离（小而专的接口）、依赖倒置（依赖抽象而非具体实现）。'
  },
  {
    id: 'i74', cat: 'interview', type: 'judge', level: 2,
    q: '#define MAX(a, b) ((a) > (b) ? (a) : (b)) 在 MAX(i++, j++) 这样的调用中会产生副作用（参数被多次求值）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。宏是文本替换，参数会被求值两次。应使用 inline 函数或模板（std::max），它们只求值一次且带类型检查。'
  },
  {
    id: 'i75', cat: 'interview', type: 'multi', level: 1,
    q: '常见的 C/C++ 内存错误包括？（多选）',
    options: ['内存泄漏（分配后未释放）', '越界访问与缓冲区溢出', '使用已释放内存（悬垂指针）与重复释放', '读取未初始化的内存'],
    ans: [0, 1, 2, 3],
    exp: '防御手段：优先使用智能指针与容器、RAII、边界检查；排查工具：AddressSanitizer、Valgrind、静态分析。'
  },
  {
    id: 'i76', cat: 'interview', type: 'single', level: 2,
    q: "C++ 测试中需要定位堆越界和释放后使用，允许重新编译，优先启用哪种检查？",
    options: [
      "LeakSanitizer 泄漏检查",
      "AddressSanitizer 地址检查",
      "MemorySanitizer 未初始化读取检查",
      "ThreadSanitizer 竞争检查"
    ],
    ans: [1],
    exp: "ASan 利用编译器插桩和运行时检查报告许多越界与释放后使用问题。TSan 主要检测数据竞争，MSan 关注未初始化值的使用，LSan 关注泄漏。"
  },
  {
    id: 'i77', cat: 'interview', type: 'judge', level: 2,
    q: '协程的切换在用户态完成，不需要陷入内核，因此比线程切换开销更小，适合高并发 IO 密集型场景。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。协程拥有独立的栈（可以是分段栈或有栈/无栈实现），由程序自己调度；C++20 提供 co_await/co_yield 语言级协程支持。'
  },
  {
    id: 'i78', cat: 'interview', type: 'single', level: 2,
    q: '使用线程池的主要目的是？',
    options: [
      "用固定数量线程自动约束待处理队列长度",
      "通过复用工作线程减少创建开销，限制并发任务数",
      "按提交顺序保证任务也按相同顺序完成",
      "使每项任务拥有独占线程且无需额外同步"
    ],
    ans: [1],
    exp: '核心参数：核心线程数、最大线程数、队列容量、拒绝策略。IO 密集型可设较多线程，CPU 密集型通常设为核数左右。'
  },
  {
    id: 'i79', cat: 'interview', type: 'multi', level: 2,
    q: '提升高并发服务性能的常见手段有？（多选）',
    options: ['多级缓存（本地缓存 + 分布式缓存）', '池化（连接池、线程池、对象池）', '异步化与批量处理', '限流、降级、熔断与读写分离'],
    ans: [0, 1, 2, 3],
    exp: '优化的顺序应是"先测量再优化"：用压测与 profiling 找到真正的瓶颈，避免过早优化。'
  },
  {
    id: 'i80', cat: 'interview', type: 'single', level: 2,
    q: '网络编程中"网络字节序"是？',
    options: [
      "由连接双方协商本次传输的字节序",
      "小端，低位字节先传",
      "大端，高位字节先传",
      "按发送主机的本地字节序"
    ],
    ans: [2],
    exp: '主机字节序因架构而异（x86/ARM 多为小端），因此跨平台通信前必须统一转换为网络字节序，否则多字节字段会被解析错。'
  },
  {
    id: 'i81', cat: 'interview', type: 'judge', level: 1,
    q: 'sizeof 是编译期运算符而不是函数，其操作数不会被求值（如 sizeof(i++) 不会真的执行自增）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。除变长数组（VLA，C99，C++ 不支持）外，sizeof 的结果在编译期确定，因此也能用于数组长度、模板参数等常量上下文。'
  },
  {
    id: 'i82', cat: 'interview', type: 'multi', level: 2,
    q: '影响一个 C++ 类对象大小的因素包括？（多选）',
    options: ['非静态数据成员的大小与内存对齐', '含虚函数时引入的虚表指针 vptr', '继承带来的基类子对象', '虚继承引入的虚基类指针及相关开销'],
    ans: [0, 1, 2, 3],
    exp: '静态成员与成员函数不占对象空间（静态成员在静态存储区，函数代码在代码段）。多重继承可能引入多个 vptr。'
  },
  {
    id: 'i83', cat: 'interview', type: 'single', level: 3,
    q: "C++11 起，哪种按需初始化方式能让并发调用者共享同一实例且由语言保证首次初始化同步？",
    options: [
      "用 volatile 标记初始化完成的布尔变量",
      "将实例声明为 thread_local 局部变量",
      "函数内定义 static T instance;",
      "用普通静态指针判空后按需 new"
    ],
    ans: [2],
    exp: "函数内 static 对象需要动态初始化时，并发进入的其他线程会等待初始化完成。初始化抛出异常可在后续进入时重试。此保证不覆盖初始化后的普通成员访问。"
  },
  {
    id: 'i84', cat: 'interview', type: 'judge', level: 2,
    q: '虚函数可以被声明为 inline，但通过基类指针/引用的多态调用无法内联；只有在编译期能确定对象真实类型时才可能被内联。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。这个组合看似矛盾实则常见：inline 只是建议，多数情况下虚函数不会内联，除非编译器做了去虚拟化（devirtualization）优化或使用了 final。'
  },
  {
    id: 'i85', cat: 'interview', type: 'single', level: 3,
    q: '关于 C++ 的 ABI（应用二进制接口），正确的说法是？',
    options: [
      "链接兼容性取决于具体平台与 ABI 约定",
      "不同编译器生成的目标文件一定不能互相链接",
      "相同的 C++ 语言版本足以保证二进制兼容",
      "函数签名相同即可忽略标准库的 ABI 配置"
    ],
    ans: [0],
    exp: '这正是动态库接口常要写成 extern "C" 的原因：C 的 ABI 相对稳定。此外标准库实现（libstdc++ vs libc++）、编译选项（如 _GLIBCXX_USE_CXX11_ABI）也会影响兼容性。'
  },
  {
    id: 'i86', cat: 'interview', type: 'multi', level: 2,
    q: '加快 C++ 大型项目编译速度的常用手段有？（多选）',
    options: ['前置声明代替不必要的 #include', 'pimpl 惯用法隐藏实现细节', '预编译头文件（PCH）', '减少模板实例化与启用增量/并行编译'],
    ans: [0, 1, 2, 3],
    exp: 'C++20 的模块（modules）从机制上替代头文件文本包含，是解决编译慢的根本方向；工程上还可用 ccache 缓存编译结果。'
  },
  {
    id: 'i87', cat: 'interview', type: 'single', level: 2,
    q: "已知 int&& r = 42;，以下关于表达式值类别的判断哪项正确？",
    options: [
      "r 是左值，std::move(r) 是纯右值",
      "r 是将亡值，std::move(r) 是左值",
      "r 是左值，std::move(r) 是将亡值",
      "r 是将亡值，std::move(r) 是纯右值"
    ],
    ans: [2],
    exp: "变量声明类型和值类别是两个问题。用名字指代一个右值引用变量时表达式为左值，std::move(r) 将它转换为将亡值。"
  },
  {
    id: 'i88', cat: 'interview', type: 'judge', level: 2,
    q: 'vector<T>::emplace_back(args...) 直接在容器内存中构造元素，相比 push_back(T(args)) 通常可省去一次临时对象的构造与移动。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。但对已存在的对象调用 emplace_back(obj) 与 push_back(obj) 效果相同（都是拷贝）。注意 emplace 系列也可能因扩容导致迭代器失效。'
  },
  {
    id: 'i89', cat: 'interview', type: 'multi', level: 2,
    q: "按 C++17，以下普通运行时操作哪些属于未定义行为？（多选）",
    options: ["数组越界访问","通过空 int 指针读取整数","有符号整数溢出","用未初始化的自动局部 int 的值做加法"],
    ans: [0, 1, 2, 3],
    exp: 'UB 的可怕之处在于"看似能跑"：编译器可基于"UB 不会发生"做激进优化，导致开启 -O2 后行为突变。无符号整数回绕是有定义的，不属于 UB。'
  },
  {
    id: 'i90', cat: 'interview', type: 'single', level: 2,
    q: "局部文件包装器采用 RAII，与依赖追踪式垃圾回收的清理方式相比，哪项正确？",
    options: [
      "追踪式 GC 可以根据局部变量作用域及时解锁",
      "RAII 依赖定期扫描来确定最后一次使用",
      "RAII 把资源释放时机绑定到资源所有者的析构",
      "追踪式 GC 保证在离开作用域时同步回收"
    ],
    ans: [2],
    exp: "所有者正常离开作用域或随异常展开时会执行析构，可以在此释放文件等资源。若所有权已转移，则由新所有者负责。追踪式垃圾回收通常不保证同样的清理时点。"
  },
  {
    id: 'i91', cat: 'interview', type: 'judge', level: 2,
    q: '在头文件中定义非 inline 的全局变量或函数，被多个 .cpp 包含后会导致链接阶段的重复定义错误。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。正确做法：头文件只放声明（extern / 函数原型），定义放在单一 .cpp；或把定义写成 inline / constexpr / static（各自独立副本）/ C++17 inline 变量。'
  },
  {
    id: 'i92', cat: 'interview', type: 'multi', level: 2,
    q: 'C++ 性能优化的常见方向包括？（多选）',
    options: [
      '减少不必要拷贝：const 引用传参、移动语义、reserve 预留容量',
      '减少动态内存分配：对象池、arena、小对象优化',
      '提高缓存命中：数据布局紧凑、顺序访问、结构体拆分（SoA）',
      '减少分支与利用 SIMD 向量化'
    ],
    ans: [0, 1, 2, 3],
    exp: '务必先用 perf / VTune 等工具定位热点：多数程序的瓶颈集中在少数代码路径上，盲目优化往往适得其反。'
  },
  {
    id: 'i93', cat: 'interview', type: 'single', level: 3,
    q: '现代 CPU 中分支预测失败的主要代价是？',
    options: [
      "清空各级数据缓存并重新从内存取数",
      "由操作系统切换到专用线程执行正确分支",
      "重新编译当前函数以更改分支预测方向",
      "丢弃错误路径上的工作并重新取指"
    ],
    ans: [3],
    exp: '优化手段：让分支具有规律性、用查表或位运算消除分支、使用 [[likely]]/[[unlikely]]（C++20）或编译器的 __builtin_expect 引导布局。'
  },
  {
    id: 'i94', cat: 'interview', type: 'judge', level: 2,
    q: '链表的缓存局部性优于数组，因为节点是按需分配的。',
    options: ['正确', '错误'],
    ans: [1],
    exp: '错误。恰恰相反：数组元素连续存放，可充分利用预取与缓存行（一次加载 64 字节能用上多个元素）；链表节点分散且带指针开销，遍历时缓存命中率低。这也是"理论复杂度更优的链表实际常慢于 vector"的主因。'
  },
  {
    id: 'i95', cat: 'interview', type: 'multi', level: 2,
    q: '线上程序崩溃（coredump）后的常用排查手段有？（多选）',
    options: [
      'gdb 加载 core 文件并用 bt 查看调用栈',
      '结合编译时的调试符号（-g）与日志定位',
      '用 AddressSanitizer 复现内存类问题',
      '直接重启机器'
    ],
    ans: [0, 1, 2],
    exp: '实践中还要保留符号表（分离 debug info）、开启 ulimit -c、记录崩溃时的版本与输入，才能有效复现。'
  },
  {
    id: 'i96', cat: 'interview', type: 'single', level: 1,
    q: 'CMake 的主要作用是？',
    options: [
      "直接将 C++ 源代码编译为目标机器码",
      "为所有操作系统提供统一的运行时链接器",
      "根据项目描述生成目标构建系统文件",
      "在程序运行时加载并解析源文件之间的依赖"
    ],
    ans: [2],
    exp: '现代 CMake 强调 target 化：target_link_libraries、target_include_directories，避免全局变量污染。'
  },
  {
    id: 'i97', cat: 'interview', type: 'judge', level: 2,
    q: '头文件中定义全局变量时，加上 static 可以让每个包含它的 .cpp 各持有一份独立副本，从而避免链接冲突（但会造成"变量不共享"的陷阱）。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。static 把链接性限制为内部链接，因此不冲突，但每个翻译单元各有一份，修改互不可见——用于常量尚可，用于状态则会产生难以察觉的 bug。'
  },
  {
    id: 'i98', cat: 'interview', type: 'multi', level: 1,
    q: '关于面向对象与多态，正确的说法有？（多选）',
    options: [
      '封装、继承、多态是三大基本特性',
      '编译期多态：函数重载与模板；运行期多态：虚函数',
      '多态让调用方依赖抽象而非具体实现，降低耦合',
      '多态没有任何运行时开销'
    ],
    ans: [0, 1, 2],
    exp: '运行期多态的代价：每个对象多一个 vptr、虚调用多一次间接寻址、通常无法内联。这也是性能敏感代码偏向模板（编译期多态）的原因。'
  },
  {
    id: 'i99', cat: 'interview', type: 'single', level: 2,
    q: "深复制赋值时，哪种策略能同时处理自赋值，并在复制失败时保留原值？",
    options: [
      "先复制到临时对象，成功后无抛出交换",
      "先覆盖长度字段，再分配用于替换的新缓冲区",
      "先释放旧缓冲区，再按新大小申请内存",
      "检查自赋值后释放旧资源，再复制右侧内容"
    ],
    ans: [0],
    exp: "先复制到临时对象，若复制失败，原对象尚未改变。复制成功后用不会抛出的交换操作提交，再由临时对象销毁旧资源。"
  },
  {
    id: 'i100', cat: 'interview', type: 'judge', level: 2,
    q: '拷贝赋值运算符通常应返回 T&（以支持链式赋值 a = b = c），并检查自赋值。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。返回引用避免了无谓的临时对象；返回 void 虽然能编译，但会破坏与内置类型一致的使用习惯，也不符合容器的要求。'
  },

  {
    id: 's81', cat: 'syntax', type: 'judge', level: 3,
    q: "C++17 下，int i = 0; f(i++, ++i); 中 f 的两个参数均为 int。两次自增不会因此产生未定义行为，但实参求值次序未指定。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "C++17 起两个形参初始化不交错。先算左边得到参数 (0,2)，先算右边得到 (1,1)，最后 i 均为 2。C++17 以前这两次修改没有定序，行为未定义。"
  },
  {
    id: 's82', cat: 'syntax', type: 'judge', level: 2,
    q: 'C++17 起函数实参之间的求值顺序仍然未指定（只是不再允许交错执行），因此 g(f1(), f2()) 中 f1 与 f2 的先后不可依赖。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。不同编译器的求值顺序可能不同（常见为从右到左）。若两参数存在副作用依赖，应拆成两条语句，明确顺序。'
  },
  {
    id: 's83', cat: 'syntax', type: 'single', level: 2,
    q: '对含有 std::string 成员或虚函数的对象使用 memset(this, 0, sizeof(*this)) 初始化，结果是？',
    options: [
      '安全且高效',
      '不能保证合法初始化，可能破坏对象内部状态并导致未定义行为',
      '等同于默认构造',
      '只是性能略差'
    ],
    ans: [1],
    exp: '应通过构造函数和成员初始化列表初始化这类对象，清零字节可能破坏 std::string 或虚函数机制所需的内部状态。平凡可拷贝只提供满足条件时复制和恢复对象表示的保证，不保证全零字节是合法值或等价于默认初始化。memcpy 复制有效对象表示与 memset 写入全零字节不能混为一谈。'
  },
  {
    id: 's84', cat: 'syntax', type: 'single', level: 2,
    q: 'typedef 与 using 在定义"模板别名"时的区别是？',
    options: [
      '两者都支持模板别名',
      '只有 using 支持模板别名：template<class T> using Vec = std::vector<T>;',
      '只有 typedef 支持',
      '模板别名需要宏实现'
    ],
    ans: [1],
    exp: 'typedef 无法直接声明带参数的别名（只能借助模板结构体间接实现）。using 语法更直观且可用于模板，现代 C++ 推荐统一使用 using。'
  },
  {
    id: 's85', cat: 'syntax', type: 'multi', level: 2,
    q: '关于迭代器失效，正确的说法有？（多选）',
    options: [
      'vector 插入/删除（含扩容）会使被操作位置及其之后的迭代器、引用、指针失效',
      'list 删除元素只使指向被删元素的迭代器失效',
      'map / set 的 insert 不会使任何迭代器失效；erase 只使被删元素迭代器失效',
      'unordered_map 发生 rehash 时所有迭代器失效'
    ],
    ans: [0, 1, 2, 3],
    exp: '记住这条规律：节点式容器（list、map、set）只在删除时失效单个迭代器；连续/半连续容器（vector、deque、string）插入删除都可能大范围失效；哈希表在 rehash 时全部失效。'
  },
  {
    id: 's86', cat: 'syntax', type: 'single', level: 2,
    q: '调用 vector::shrink_to_fit() 后，capacity 一定会等于 size 吗？',
    options: [
      '一定相等',
      '不一定：标准只说它是"非强制的请求"，实现可忽略',
      '一定会释放全部内存',
      '会导致元素丢失'
    ],
    ans: [1],
    exp: '想要确定性地释放内存，惯用写法是 std::vector<T>().swap(v);（与临时空向量交换）。'
  },
  {
    id: 's87', cat: 'syntax', type: 'multi', level: 2,
    q: "关于 std::vector<std::string> 的 emplace_back，哪些说法正确？（多选）",
    options: ["可以直接在新元素的位置构造字符串","可以传入长度和字符，如 emplace_back(3, 'a')","传入已有的普通 std::string 左值时会拷贝构造新元素","emplace 一定比 push_back 快，应无条件替换"],
    ans: [0, 1, 2],
    exp: "emplace_back 转发构造参数。传入字符串左值仍会拷贝，扩容也可能搬移旧元素，不能由此断言它总是更快。"
  },
  {
    id: 's88', cat: 'syntax', type: 'single', level: 3,
    q: 'decltype(auto) 的作用是？',
    options: [
      '与 auto 完全相同',
      '按 decltype 的规则推导，可保留引用与 const，常用于返回类型推导',
      '强制推导为值类型',
      '只能用于变量'
    ],
    ans: [1],
    exp: 'auto 会剥去引用与顶层 const，而 decltype(auto) 保留表达式的确切类型。返回容器元素的函数常用它避免意外拷贝。'
  },
  {
    id: 's89', cat: 'syntax', type: 'judge', level: 3,
    q: 'if constexpr 的条件必须在编译期确定，且不满足的分支会被丢弃（在模板中不会被实例化），因此可替代部分 SFINAE 写法。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。注意它只能用于模板上下文才能真正"丢弃"分支（非模板中另一分支仍要做语法与类型检查）。'
  },
  {
    id: 's90', cat: 'syntax', type: 'single', level: 3,
    q: 'C++17 折叠表达式 (args + ...) 的作用是？',
    options: [
      '折叠所有参数为一个值，如求和 ((a + b) + c)',
      '递归展开参数包',
      '把参数反转',
      '计算参数个数'
    ],
    ans: [0],
    exp: '一元右折叠 (args op ...) 展开为 (a1 op (a2 op a3))，一元左折叠 (... op args) 为 ((a1 op a2) op a3)，还可带初值做二元折叠。它大幅简化了可变参数模板的写法。'
  },
  {
    id: 's91', cat: 'syntax', type: 'multi', level: 3,
    q: '下列属于 C++20 引入的特性有？（多选）',
    options: ['概念（Concepts）与 requires 约束', '范围库（Ranges）与管道式组合', '协程（co_await / co_yield / co_return）', '三向比较运算符 <=>'],
    ans: [0, 1, 2, 3],
    exp: 'C++20 是继 C++11 之后最大的一次更新，另外还有模块（Modules）、指定初始化、consteval、std::span、std::format 等重要特性。'
  },
  {
    id: 's92', cat: 'syntax', type: 'single', level: 3,
    q: 'C++20 的三向比较运算符 <=> 的返回值属于哪类比较类别？',
    options: [
      'bool',
      'std::strong_ordering / weak_ordering / partial_ordering',
      'int',
      'void'
    ],
    ans: [1],
    exp: 'strong_ordering 表示全序等价（如整数），weak_ordering 允许等价但可区分（如大小写不敏感字符串），partial_ordering 支持"不可比较"（如浮点 NaN）。定义 <=> 后编译器可自动合成 <、<=、>、>=。'
  },
  {
    id: 's93', cat: 'syntax', type: 'judge', level: 2,
    q: '移动构造函数应尽可能声明为 noexcept，否则 std::vector 扩容时可能因为无法保证不抛异常而退回使用拷贝。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。在需要迁移已有元素的扩容操作中，若移动可能抛异常且元素可拷贝，vector 通常使用拷贝以维持强异常保证；若元素不可拷贝，仍可能使用会抛异常的移动，此时一旦移动抛出，强异常保证可能不再成立。只有确实能保证异常不逸出时才应声明 noexcept，不能为了性能随意添加。'
  },
  {
    id: 's94', cat: 'syntax', type: 'single', level: 2,
    q: '匿名命名空间（namespace { ... }）的作用是？',
    options: [
      '让其中的名字具有内部链接，仅在当前翻译单元可见（替代 C 风格的 static）',
      '让名字全局可见',
      '加快编译',
      '定义内联函数'
    ],
    ans: [0],
    exp: 'C++11 起匿名命名空间成员自动具有内部链接，可用于定义只在本 .cpp 内使用的辅助函数/变量，避免污染全局符号表。'
  },
  {
    id: 's95', cat: 'syntax', type: 'multi', level: 3,
    q: "按 C++17，关于单一定义规则（ODR），哪些正确？（多选）",
    options: ["同一翻译单元内，一个类/模板/内联函数可以被多次声明但只能有一次定义","被 ODR 使用的普通外部链接非 inline、非模板函数在程序中必须恰有一个定义","满足相同记号序列、名字查找等 ODR 条件时，inline 函数可在多个翻译单元定义","头文件里随意定义普通函数不会有任何问题"],
    ans: [0, 1, 2],
    exp: "同一个翻译单元内不能重复定义同一个类。跨翻译单元的定义需要满足 ODR 条件，部分违反规则的程序不要求编译器诊断。"
  },
  {
    id: 's96', cat: 'syntax', type: 'single', level: 2,
    q: 'std::variant 与 std::any 的主要区别是？',
    options: ["两者完全相同","variant 限定候选类型，any 可在运行时保存不同的可复制值类型","any 更快且无分配","variant 只能存一个 int"],
    ans: [1],
    exp: "variant 的候选类型在编译期确定。C++17 的 any 要求所存类型可复制，可用 any_cast 检查并取值。"
  },
  {
    id: 's97', cat: 'syntax', type: 'judge', level: 2,
    q: "按值返回可复制的普通局部 int 是安全的，返回该自动存储期局部变量的引用会使调用者拿到悬垂引用。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "按值返回时，返回对象在局部变量销毁前完成初始化。返回引用不会延长局部变量的生命周期。静态局部变量的生命周期不同。"
  },
  {
    id: 's98', cat: 'syntax', type: 'single', level: 2,
    q: '循环中拼接大量字符串（s += part）效率较低，主要原因是？',
    options: [
      '字符串不可拼接',
      '可能多次重新分配内存与拷贝，应先用 reserve 预留容量',
      '+= 运算符有锁',
      '编译器禁止'
    ],
    ans: [1],
    exp: 'std::string 多有小字符串优化（SSO，通常 15 字节内联），超过后才会堆分配；预计算总长度后 reserve 可把拼接降到单次分配，是最直接的优化手段。'
  },
  {
    id: 's99', cat: 'syntax', type: 'multi', level: 1,
    q: '下列有助于写出更安全、更现代的 C++ 代码的实践有？（多选）',
    options: [
      '用 RAII 与智能指针管理资源，避免裸 new/delete',
      '尽量使用 const 与引用传参，减少拷贝与意外修改',
      '用容器与算法代替裸数组与手写循环',
      '用 const / constexpr / enum class / inline 代替宏'
    ],
    ans: [0, 1, 2, 3],
    exp: '现代 C++ 的核心准则可以概括为：让编译器帮你检查错误，让类型系统表达意图，让资源的生命周期绑定到作用域。'
  },
  {
    id: 's100', cat: 'syntax', type: 'single', level: 2,
    q: "形参写作 void f(int a[10])。在函数内求 sizeof(a) 会得到什么？若调用时必须保留长度，应怎样声明？",
    options: [
      "得到指针大小，可改用数组引用形参 int (&a)[10]",
      "得到整个数组大小，形参中的 10 限制了实参长度",
      "得到单个元素大小，给数组元素加 const 即可保留长度",
      "表达式不能编译，改写成 int* 就可以取出实参数组长度"
    ],
    ans: [0],
    exp: "数组形式的形参会调整为 int*，因此 sizeof(a) 等于 sizeof(int*)。数组引用可以保留数组类型，还能通过模板参数推导长度。C++20 也可以用 std::span<int> 传递数据和长度。"
  }
]
if(typeof module!=="undefined" && module.exports) module.exports=CORE6
