var CORE2 = [
  {
    id: 'i07', cat: 'interview', type: 'single', level: 2,
    q: "TCP 正常关闭时，进入 TIME_WAIT 的一方按经典协议应等待多久？",
    options: [
      "1 MSL",
      "2 MSL",
      "2 RTT",
      "1 RTT"
    ],
    ans: [1],
    exp: "MSL 表示最大报文生存时间。等待两个 MSL 有助于旧报文消失，也让主动关闭方能在末次 ACK 丢失后响应重传的 FIN。具体系统的实现参数可有差异。"
  },
  {
    id: 'i08', cat: 'interview', type: 'multi', level: 2,
    q: '产生死锁的必要条件包括？（多选）',
    options: ['互斥条件', '请求与保持条件', '不可剥夺条件', '循环等待条件'],
    ans: [0, 1, 2, 3],
    exp: '四个条件必须同时成立才会死锁，破坏任意一个即可预防。常见手段：统一加锁顺序（破循环等待）、一次性申请全部资源（破请求与保持）、超时回滚（破不可剥夺）。'
  },
  {
    id: 'i09', cat: 'interview', type: 'judge', level: 2,
    q: 'C/C++ 中的 volatile 可以保证多线程下的数据原子性与可见性，因此可以替代 std::atomic 实现线程同步。',
    options: ['正确', '错误'],
    ans: [1],
    exp: '错误。volatile 只告诉编译器"该变量可能被程序之外的因素改变，不要做寄存器缓存等优化"，不提供内存屏障，也不保证原子性（如 ++ 仍是读-改-写三步）。线程同步应使用 std::atomic 或互斥量。'
  },
  {
    id: 'i10', cat: 'interview', type: 'judge', level: 1,
    q: "执行 int* p = new int(3); delete p; 后，继续解引用 p 或再次 delete p 都会导致未定义行为。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "delete 不会自动把 p 置空。手工置空可以避免经同一个变量重复删除，却不会修改其他别名。优先用 RAII 表达所有权。"
  },
  {
    id: 'i11', cat: 'interview', type: 'multi', level: 2,
    q: '关于 C++11 智能指针，正确的说法有？（多选）',
    options: [
      'unique_ptr 独占所有权，不可拷贝，但可通过 std::move 转移',
      'shared_ptr 通过引用计数管理，计数归零时释放资源',
      'weak_ptr 不增加引用计数，可用于打破循环引用',
      'shared_ptr 是线程安全的：引用计数与所指对象的读写都无需额外同步'
    ],
    ans: [0, 1, 2],
    exp: 'shared_ptr 的引用计数增减是原子操作，不同 shared_ptr 实例并发读写自身是安全的；但多个线程读写"同一个 shared_ptr 对象"或"所指对象的内容"仍需加锁。'
  },
  {
    id: 'i12', cat: 'interview', type: 'multi', level: 2,
    q: '关于 lambda 表达式的捕获，正确的说法有？（多选）',
    options: [
      '[=] 表示以值（拷贝）方式捕获使用的外部变量',
      '[&] 表示以引用方式捕获使用的外部变量',
      '引用捕获局部变量时，若 lambda 生命周期超过该变量，会产生悬垂引用',
      '[=] 捕获的变量在 lambda 内可以直接修改，且不影响外部原值'
    ],
    ans: [0, 1, 2],
    exp: 'lambda 的 operator() 默认为 const，值捕获的变量默认不可修改，需加 mutable 才行（且修改的是副本）。另外 [=] 捕获成员变量时实际捕获的是 this 指针，存在对象生命周期风险。'
  },
  {
    id: 'i13', cat: 'interview', type: 'single', level: 2,
    q: '遍历 std::vector 时删除满足条件的元素，正确的写法是？',
    code: '// A\nfor (auto it = v.begin(); it != v.end(); ++it)\n  if (cond(*it)) v.erase(it);\n\n// B\nfor (auto it = v.begin(); it != v.end(); )\n  if (cond(*it)) it = v.erase(it);\n  else ++it;',
    options: ['写法 A', '写法 B', '两种都可以', '两种都不行，只能用下标'],
    ans: [1],
    exp: 'erase 会使被删位置及其之后的迭代器全部失效，A 中继续使用 ++it 是未定义行为。B 用 erase 的返回值（指向下一个有效元素）重新赋值是标准做法；也可直接用 erase-remove 惯用法：v.erase(std::remove_if(...), v.end())。'
  },
  {
    id: 'i14', cat: 'interview', type: 'single', level: 2,
    q: '判断当前机器字节序（大端/小端），最直接的做法是？',
    code: 'int x = 1;\nreturn *(char*)&x == 1;',
    options: [
      '返回 true 表示小端（低字节存放在低地址）',
      '返回 true 表示大端',
      '无法判断，需要看 sizeof(int)',
      '该写法违反严格别名规则，永远返回 false'
    ],
    ans: [0],
    exp: 'int 为 1 时，其最低地址字节在 x86/ARM（小端）上是 0x01，故为真即小端。C++20 起可用 std::endian 直接查询，更规范。'
  },
  {
    id: 'i15', cat: 'interview', type: 'multi', level: 1,
    q: '关于栈与堆，正确的说法有？（多选）',
    options: [
      '栈由系统自动分配与回收，存放局部变量、函数参数与返回地址',
      '堆需要程序员手动申请释放（或借助智能指针）',
      '栈空间通常远小于堆（如 Linux 主线程默认栈约 8MB）',
      '栈的生长方向一定是从低地址向高地址'
    ],
    ans: [0, 1, 2],
    exp: '绝大多数架构（x86、ARM）中栈向低地址生长，D 的说法既不普遍也不属于标准保证。栈上分配极快（只需移动栈指针），但空间有限，大对象或运行时才确定大小的对象应放在堆上。'
  },
  {
    id: 'i16', cat: 'interview', type: 'single', level: 2,
    q: 'extern "C" 的主要作用是？',
    options: [
      "为声明指定 C 语言链接",
      "为同名重载自动生成多组 C 接口",
      "把函数体切换为 C 标准编译",
      "统一 C 与 C++ 的类对象内存布局"
    ],
    ans: [0],
    exp: "extern \"C\" 可以为具有外部链接的函数名指定 C 语言链接，便于按平台的 C ABI 调用。函数体仍按 C++ 编译，参数和返回类型也需要双方兼容。"
  },
  {
    id: 'i17', cat: 'interview', type: 'single', level: 2,
    q: '把拷贝构造函数写成 A(A other) 会导致？',
    options: [
      "复制对象时会递归直至栈溢出",
      "它不能成为合法构造函数，编译时应诊断",
      "该声明会由编译器改写成引用参数",
      "声明有效，但定义时必须使用委托构造"
    ],
    ans: [1],
    exp: "C++ 禁止这种按值接收自身且没有其他必需形参的构造函数声明。常规复制构造写作 A(const A& other)，通过引用避免初始化参数时再次要求复制对象。"
  },
  {
    id: 'i18', cat: 'interview', type: 'judge', level: 2,
    q: 'A* p = nullptr; p->f(); 若 f 是非静态成员函数，即使函数体不访问成员，这种调用仍是未定义行为，不能根据某次运行结果判断其合法性。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。通过空指针调用非静态成员函数不满足对象要求，是未定义行为。可能看似成功、崩溃或出现其他结果，标准不保证一定段错误。静态成员函数不依赖对象，是不同情形。'
  },
  {
    id: 'i19', cat: 'interview', type: 'judge', level: 2,
    q: '在基类的构造函数中调用虚函数，不会发生多态——实际调用的是基类自己的版本。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。构造基类子对象时，派生部分尚未构造，对象的动态类型被视为当前正在构造的类，因此虚调用解析到基类版本。析构函数同理。这也是"不要在构造/析构中调用虚函数"的原因。'
  },
  {
    id: 'i20', cat: 'interview', type: 'single', level: 2,
    q: '以下代码在 v 为空时的隐患是？',
    code: 'std::vector<int> v;\nfor (int i = v.size() - 1; i >= 0; --i) {\n  // ...\n}',
    options: [
      '编译错误',
      'v.size() 返回无符号 size_t，v.size()-1 会下溢成极大值，导致越界访问',
      '正常运行，循环体不执行',
      '抛出 std::out_of_range'
    ],
    ans: [1],
    exp: 'size() 返回 size_t（无符号），空容器时 0-1 回绕为 SIZE_MAX，i >= 0 恒成立，v[i] 越界崩溃。倒序遍历推荐用反向迭代器 rbegin/rend，或显式写成 for (size_t i = v.size(); i-- > 0;)。'
  },
  {
    id: 'i21', cat: 'interview', type: 'multi', level: 2,
    q: '关于 memcpy 与 memmove，正确的说法有？（多选）',
    options: [
      '两者都按字节进行拷贝',
      'memmove 能正确处理源与目标内存重叠的情况',
      'memcpy 在内存重叠时行为未定义',
      'memmove 一定比 memcpy 更快'
    ],
    ans: [0, 1, 2],
    exp: 'memmove 需要判断重叠方向，通常比 memcpy 略慢（现代实现在无重叠时会退化为 memcpy 路径）。另外两者都不适合拷贝非平凡（non-trivial）的 C++ 对象。'
  },
  {
    id: 'i22', cat: 'interview', type: 'single', level: 2,
    q: "C++17 中 T f(){ T obj; return obj; }，T 的默认、复制和移动构造均可用，哪项正确？",
    options: [
      "具名局部对象在 C++17 中保证消除复制",
      "可能发生 NRVO，否则可尝试隐式移动",
      "必须先复制局部对象，再移动到调用方",
      "必须显式写 std::move 才能调用移动构造"
    ],
    ans: [1],
    exp: "对同类型的非 volatile 自动局部变量，编译器可以执行 NRVO。未消除构造时这里可选择移动构造。显式写 return std::move(obj); 反而排除了 NRVO。"
  },
  {
    id: 'i23', cat: 'interview', type: 'judge', level: 1,
    q: 'std::vector 的 size() 返回元素个数，capacity() 返回已分配容量；clear() 只销毁元素使 size 归零，通常不会释放已分配的内存。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。若要真正归还内存，可用 v.shrink_to_fit()（非强制绑定）或 swap 技巧：std::vector<T>().swap(v)。'
  },
  {
    id: 'i24', cat: 'interview', type: 'single', level: 2,
    q: '关于 TCP 与 UDP，下列说法错误的是？',
    options: [
      "TCP 向应用提供有序的字节流",
      "UDP 接收接口保留数据报边界",
      "TCP 可通过接收窗口实施流量控制",
      "UDP 会按发送次序交付数据报"
    ],
    ans: [3],
    exp: "UDP 保留数据报边界，但协议本身不保证顺序、到达或去重。TCP 按序提供字节流，需要应用层自行定界消息。"
  },

  {
    id: 's23', cat: 'syntax', type: 'single', level: 2,
    q: '派生类中定义了与基类同名同参的函数，但基类该函数不是虚函数，这种现象称为？',
    options: ['重载（overload）', '覆盖/重写（override）', '隐藏（name hiding）', '编译错误'],
    ans: [2],
    exp: '同名同参但基类非 virtual → 派生类函数隐藏了基类版本，通过基类指针调用仍走基类实现。重载要求同一作用域且参数不同；覆盖要求基类函数为 virtual。可用 using Base::f; 把基类版本引入派生作用域。'
  },
  {
    id: 's24', cat: 'syntax', type: 'single', level: 1,
    q: '关于纯虚函数与抽象类，下列说法正确的是？',
    options: [
      '含有纯虚函数的类可以正常实例化',
      '纯虚函数的写法是 virtual void f() = 0;',
      '派生类可以不实现基类的纯虚函数而直接实例化',
      '纯虚函数必须有函数体'
    ],
    ans: [1],
    exp: '含纯虚函数（= 0）的类是抽象类，不能实例化；派生类必须实现全部纯虚函数才能实例化。纯虚函数也可以提供函数体（类外定义），供派生类显式调用 Base::f()。'
  },
  {
    id: 's25', cat: 'syntax', type: 'single', level: 3,
    q: '菱形继承（D→B、D→C，B、C 都继承 A）带来的主要问题与解决方式是？',
    options: [
      '命名冲突，用命名空间解决',
      '基类子对象重复、访问二义性，用虚继承解决',
      '无法多态，用虚函数解决',
      '构造顺序混乱，用初始化列表解决'
    ],
    ans: [1],
    exp: '普通继承下 D 中会存在两份 A 子对象，访问 A::x 产生二义性且浪费空间。写作 class B : virtual public A 后，派生体系中只保留一份共享的基类子对象，由最底层派生类负责初始化虚基类。'
  },
  {
    id: 's26', cat: 'syntax', type: 'single', level: 2,
    q: '将基类指针安全地向下转型为派生类指针，并在失败时返回 nullptr，应使用？',
    options: ['static_cast', 'dynamic_cast', 'reinterpret_cast', 'const_cast'],
    ans: [1],
    exp: 'dynamic_cast 在运行时检查类型，指针转换失败返回 nullptr，引用转换失败抛出 std::bad_cast。它要求基类含有虚函数（多态类型）；static_cast 不做运行时检查，向下转型不安全。'
  },
  {
    id: 's27', cat: 'syntax', type: 'multi', level: 2,
    q: '关于 C++ 四种强制类型转换，正确的说法有？（多选）',
    options: [
      'static_cast 用于相关类型间的转换（如数值转换、void* 回原类型），不做运行时检查',
      'dynamic_cast 依赖 RTTI，用于多态类型的安全向下转型',
      'const_cast 用于去除或添加 const / volatile 属性',
      'reinterpret_cast 做低层位模式重解释，可移植性最差'
    ],
    ans: [0, 1, 2, 3],
    exp: '四者分工明确：static_cast 最常用且编译期检查；dynamic_cast 唯一带运行时检查；const_cast 只改常量性（修改真正的 const 对象仍是 UB）；reinterpret_cast 仅用于低层场景，结果通常与平台相关。'
  },
  {
    id: 's28', cat: 'syntax', type: 'judge', level: 2,
    q: "reinterpret_cast 把对象指针转成其他对象指针后，不能仅凭转换成功就认定可按目标类型解引用。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "转换本身不创建目标类型的对象。需要考虑对齐、生命周期和类型可访问性。查看对象表示可使用 unsigned char 或 std::byte。"
  },
  {
    id: 's29', cat: 'syntax', type: 'single', level: 2,
    q: '对基类指针 Base* p 指向 Derived 对象，typeid(*p) 得到的结果是？',
    options: [
      '一定是 Base 的类型信息',
      '多态类型下得到运行时真实类型 Derived',
      '编译错误',
      '得到 void 类型'
    ],
    ans: [1],
    exp: 'typeid 作用于多态类型（含虚函数的类）的表达式时会在运行时求值，返回对象真实类型；作用于非多态类型或类型名时只做编译期推导。RTTI 可在部分工程中被编译器选项关闭。'
  },
  {
    id: 's30', cat: 'syntax', type: 'single', level: 2,
    q: '多个 catch 块同时存在时，正确的排列顺序是？',
    options: [
      '基类异常在前，派生类异常在后',
      '派生类异常在前，基类异常在后',
      '顺序无所谓，编译器自动匹配最优',
      '只能写一个 catch(...)'
    ],
    ans: [1],
    exp: '异常匹配按 catch 出现顺序自上而下检查，若基类在前，派生类异常会被提前捕获（甚至编译告警 unreachable）。catch(...) 必须放最后以兜底。'
  },
  {
    id: 's31', cat: 'syntax', type: 'judge', level: 2,
    q: '当异常试图逸出 noexcept(true) 函数时，会调用 std::terminate；函数内部抛出并自行捕获异常不违反 noexcept 承诺。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。noexcept（等价于 noexcept(true)）约束的是异常不能逸出函数，内部可以抛出并捕获。违反承诺时会调用 std::terminate，调用前是否展开栈是实现定义的。析构函数通常隐式 noexcept，但基类或成员的析构函数可能改变其异常说明。'
  },
  {
    id: 's32', cat: 'syntax', type: 'single', level: 2,
    q: "假设两个位域共用一个 4 字节的 unsigned 存储单元，结构体无其他填充，sizeof(S) 是？",
    code: 'struct S {\n  unsigned a : 3;\n  unsigned b : 5;\n};',
    options: ['1', '2', '4', '8'],
    ans: [2],
    exp: '位域成员共用同一个 unsigned 存储单元，共 8 位，结构体大小按 unsigned（4 字节）对齐，因此为 4。位域的布局顺序、跨单元规则由实现定义，不适合做跨平台序列化。'
  },
  {
    id: 's33', cat: 'syntax', type: 'single', level: 2,
    q: "假设 int 大小和对齐均为 4 字节，U 按 4 字节对齐且只做必要填充，sizeof(U) 是？",
    code: 'union U {\n  int  i;\n  char c[5];\n};',
    options: ['5', '4', '8', '1'],
    ans: [2],
    exp: 'union 大小至少容纳最大成员（char[5] = 5 字节），再按最大成员对齐值（int → 4）向上取整，得到 8。所有成员共享同一段内存，同一时刻只有一个成员有效。'
  },
  {
    id: 's34', cat: 'syntax', type: 'multi', level: 1,
    q: "C++17 中，关于 enum class 的说法哪些正确？（多选）",
    options: [
      '枚举值不会泄漏到外层作用域，避免命名污染',
      '是强类型的，不会隐式转换为整型',
      '可以指定底层类型，如 enum class E : uint8_t',
      '可以自动参与算术运算而无需转换'
    ],
    ans: [0, 1, 2],
    exp: "限定作用域枚举要求用枚举名限定枚举项，没有到 int 的隐式转换。普通枚举和限定作用域枚举都可以显式指定底层类型。"
  },
  {
    id: 's35', cat: 'syntax', type: 'single', level: 1,
    q: "在 GCC 默认搜索规则下，#include <header> 和 #include \"header\" 的常见区别是？",
    options: [
      '尖括号优先在当前目录查找，引号优先在系统目录查找',
      '尖括号优先在系统/标准目录查找，引号优先在当前源文件所在目录查找',
      '两者完全等价',
      '尖括号会递归展开，引号不会'
    ],
    ans: [1],
    exp: '约定俗成：自己项目的头文件用引号，标准库与第三方库用尖括号。具体搜索路径可由编译器的 -I 选项扩展。'
  },
  {
    id: 's36', cat: 'syntax', type: 'judge', level: 1,
    q: '#pragma once 与 #ifndef 头文件守卫都能防止头文件被重复包含；#pragma once 不属于标准，但主流编译器都支持。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。#pragma once 更简洁且能避免宏名冲突，但在极少数场景（同一文件通过不同路径软链接引入）可能失效；现代工程两者任选其一即可。'
  },
  {
    id: 's37', cat: 'syntax', type: 'single', level: 2,
    q: '构造函数初始化列表中各成员的初始化顺序取决于？',
    options: [
      '初始化列表中的书写顺序',
      '成员在类中的声明顺序',
      '编译器优化决定',
      '成员的访问级别（public 优先）'
    ],
    ans: [1],
    exp: '真实顺序永远是声明顺序，与初始化列表书写顺序无关。若成员间存在依赖（如用 b 初始化 a）而列表顺序写反，会产生未定义行为，编译器通常会给出 -Wreorder 警告。'
  },
  {
    id: 's38', cat: 'syntax', type: 'single', level: 2,
    q: 'explicit 关键字用于？',
    options: [
      '禁止类的拷贝构造',
      '防止单参数构造函数参与隐式类型转换',
      '强制内联展开',
      '声明函数为虚函数'
    ],
    ans: [1],
    exp: 'class A { explicit A(int); }; 后，A a = 1; 不再合法，必须写 A a(1)。这能避免意外的隐式转换导致的语义歧义。C++11 起 explicit 也可用于转换运算符。'
  },
  {
    id: 's39', cat: 'syntax', type: 'judge', level: 2,
    q: '友元关系既不能继承，也不具有传递性：A 是 B 的友元、B 是 C 的友元，并不能推出 A 可以访问 C 的私有成员。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。友元破坏了封装，应谨慎使用；常见合理场景是重载 << 运算符、单元测试访问内部状态。'
  },
  {
    id: 's40', cat: 'syntax', type: 'single', level: 2,
    q: '在 const 成员函数中，仍希望某个成员可以被修改，应给该成员加什么修饰？',
    options: ['static', 'mutable', 'volatile', 'constexpr'],
    ans: [1],
    exp: 'mutable 成员可在 const 成员函数中修改，典型用途是缓存（lazy eval）、互斥量、访问计数。原理上它把该成员排除在对象的"逻辑常量性"之外。'
  },
  {
    id: 's41', cat: 'syntax', type: 'single', level: 2,
    q: '把派生类对象按值赋给基类对象时会发生什么？',
    options: [
      '完整拷贝，派生部分保留',
      '对象切片（slicing）：派生部分被切掉，只剩基类部分',
      '编译错误',
      '自动调用虚函数保持多态'
    ],
    ans: [1],
    exp: '按值赋值/传参只会拷贝基类子对象，派生独有成员丢失，也不会有多态行为。若需要保留动态类型，应使用基类指针或引用。'
  },
  {
    id: 's42', cat: 'syntax', type: 'multi', level: 2,
    q: "A 只有普通默认构造与公开的常规拷贝构造，无移动构造。a 为已存在的非 volatile A 对象，哪些场景调用拷贝构造？（多选）",
    options: ["用一个已存在的对象初始化新对象：A b(a); 或 A b = a;","把左值 a 传给 void f(A) 的按值形参","A make(const A& x) { return x; } 中用 x 初始化返回对象","两个已存在对象之间赋值：b = a;"],
    ans: [0, 1, 2],
    exp: "用同类型左值初始化新对象或按值参数会拷贝。返回引用形参所指对象的值不适用 NRVO。已有对象之间的 b = a 是赋值。"
  },
  {
    id: 's43', cat: 'syntax', type: 'single', level: 2,
    q: '下列运算符中，不能被重载的是？',
    options: ['operator+', 'operator[]', 'operator::', 'operator<<'],
    ans: [2],
    exp: '不能重载的有 ::（作用域解析）、.（成员访问）、.*（成员指针访问）、?:（三目）、sizeof、typeid 等，重载它们会破坏语言基本语义。'
  },
  {
    id: 's44', cat: 'syntax', type: 'single', level: 2,
    q: '重载输出运算符 << 时，通常应定义为？',
    options: [
      '类的成员函数',
      '非成员（常为友元）函数，参数顺序为 (ostream&, const T&)',
      '静态成员函数',
      '全局的宏'
    ],
    ans: [1],
    exp: '成员函数的左操作数固定为 this（即 T），会导致 cout << t 无法匹配，只能写成 t << cout。因此流运算符必须定义为非成员函数，需要访问私有成员时声明为友元。'
  },
  {
    id: 's45', cat: 'syntax', type: 'single', level: 3,
    q: '重载后置 ++ 运算符时，为了与前置版本区分，需要？',
    options: [
      '返回值不同即可',
      '额外声明一个 int 类型的哑元参数',
      '加 const 修饰',
      '命名为 operator++2'
    ],
    ans: [1],
    exp: 'T& operator++(); 为前置，T operator++(int); 为后置（int 哑元仅用于区分，不参与调用）。后置版本需保存原值并返回临时对象，因此返回 T 而非 T&。'
  },
  {
    id: 's46', cat: 'syntax', type: 'multi', level: 1,
    q: '一个完整的 lambda 表达式可以包含哪些部分？（多选）',
    options: ['捕获列表 []', '参数列表 ()', 'mutable / noexcept 说明', '返回类型 -> T 与函数体'],
    ans: [0, 1, 2, 3],
    exp: '形式：[capture](params) specifiers -> ret { body }。捕获列表与函数体必填，其余可省略；编译器会为 lambda 生成一个唯一的闭包类型。'
  },
  {
    id: 's47', cat: 'syntax', type: 'single', level: 2,
    q: "C++17 中，std::function<int(int)> 能做什么？",
    options: ["定义函数模板","用统一接口保存可复制且调用方式和返回值满足要求的可调用对象","替代虚函数实现多态","把函数内联展开"],
    ans: [1],
    exp: "std::function 会对目标进行类型擦除，目标必须可复制。例如按值移动捕获 unique_ptr 的闭包通常不可复制，无法直接放入 C++17 的 std::function。"
  },
  {
    id: 's48', cat: 'syntax', type: 'multi', level: 2,
    q: '下列容器的迭代器属于随机访问迭代器的有？（多选）',
    options: ['std::vector', 'std::deque', 'std::list', 'std::array'],
    ans: [0, 1, 3],
    exp: 'vector/deque/array 支持 it + n、it1 - it2 等随机访问操作；list 是双向迭代器（只能 ++/--），forward_list 是前向迭代器。std::sort 只接受随机访问迭代器。'
  },
  {
    id: 's49', cat: 'syntax', type: 'single', level: 2,
    q: '关于 std::deque，正确的描述是？',
    options: ["内存完全连续，与 vector 相同","支持随机访问，首尾单元素插入和删除为常数复杂度","不支持随机访问","在尾部插入一定会使所有已有元素的引用失效"],
    ans: [1],
    exp: "deque 不要求连续存储。首尾插入会使迭代器失效，但不使已有元素的引用失效。中间插入的规则更严格。"
  },
  {
    id: 's50', cat: 'syntax', type: 'multi', level: 2,
    q: '关于 std::list 与 std::vector 的对比，正确的有？（多选）',
    options: [
      'list 在已知位置的插入删除为 O(1)，vector 为 O(n)',
      'vector 支持 O(1) 随机访问，list 不支持',
      '删除 list 元素只会使被删元素的迭代器失效',
      '由于缓存局部性差，list 在小数据量下的实际性能常不如 vector'
    ],
    ans: [0, 1, 2, 3],
    exp: '理论上 list 的插入删除更优，但节点分散导致缓存命中率低、每节点还有指针开销。工程实践中默认选 vector，只有确实需要稳定的元素地址/频繁中间插入时才考虑 list。'
  },
  {
    id: 's51', cat: 'syntax', type: 'judge', level: 2,
    q: 'std::sort 要求随机访问迭代器，因此不能直接用于 std::list；list 提供了自己的成员函数 sort()。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。list::sort() 用归并实现，稳定且不需要随机访问；容器的成员函数版本通常比通用算法更适合自身结构（同理还有 list::remove、list::splice）。'
  },
  {
    id: 's52', cat: 'syntax', type: 'single', level: 2,
    q: '在已排序数组上使用 lower_bound 与 upper_bound，返回值分别是？',
    options: [
      '第一个 > value 的位置 / 第一个 >= value 的位置',
      '第一个 >= value 的位置 / 第一个 > value 的位置',
      '等于 value 的位置 / 最后一个等于 value 的位置',
      '最后一个 < value 的位置 / 第一个 > value 的位置'
    ],
    ans: [1],
    exp: 'lower_bound 返回首个 >= value 的位置，upper_bound 返回首个 > value 的位置；二者之差即等于 value 的元素个数。它们要求区间已按同样比较器排好序。'
  },
  {
    id: 's53', cat: 'syntax', type: 'multi', level: 2,
    q: '关于 std::set / std::multiset，正确的说法有？（多选）',
    options: [
      'set 中元素唯一，multiset 允许重复',
      '两者元素都按键有序',
      '底层通常为红黑树，插入删除查找为 O(log n)',
      '可以直接修改 set 中已有元素的值'
    ],
    ans: [0, 1, 2],
    exp: 'set 的元素不能通过普通迭代器修改，因为会破坏有序性；可以先 erase 再 insert。C++17 起还可 extract 取得节点句柄，在脱离容器后修改值，再 insert，并处理键冲突。extract 不是 C++11 特性。'
  },
  {
    id: 's54', cat: 'syntax', type: 'judge', level: 2,
    q: 'std::pair 的比较规则是先比较 first，first 相等时再比较 second。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。因此 pair 天然适合作为"按主次关键字排序"的载体；std::tuple 的比较也是按成员顺序逐个进行。'
  }
]
if(typeof module!=="undefined" && module.exports) module.exports=CORE2
