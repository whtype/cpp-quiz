var CORE3 = [
  {
    id: 's55', cat: 'syntax', type: 'multi', level: 2,
    q: "对普通类 T，关于 std::make_shared<T>(...) 哪些说法正确？（多选）",
    options: ["常见实现会把控制块和对象合在一次分配中","调用处无需显式写 new，直接获得管理对象的 shared_ptr","可以指定自定义删除器","合并分配可能改善缓存局部性"],
    ans: [0, 1, 3],
    exp: "合并分配是常见优化。make_shared 不接受自定义删除器。直接用 shared_ptr<T>(new T) 时，控制块分配失败也会清理 T。"
  },
  {
    id: 's56', cat: 'syntax', type: 'single', level: 2,
    q: '关于自定义删除器，正确的说法是？',
    options: [
      'unique_ptr 的删除器是类型的一部分，shared_ptr 的删除器不是',
      '两者的删除器都属于类型的一部分',
      'unique_ptr 不支持自定义删除器',
      'shared_ptr 的删除器必须是函数指针'
    ],
    ans: [0],
    exp: 'unique_ptr<T, D> 把删除器作为模板参数（零开销，但不同类型不兼容）；shared_ptr 的删除器类型被擦除，可以在运行时指定，代价是控制块多一次间接调用。'
  },
  {
    id: 's57', cat: 'syntax', type: 'single', level: 3,
    q: "按 C++17，关于模板特化，下列说法正确的是？",
    options: ["函数模板可以偏特化","类模板与变量模板可偏特化，函数模板不能偏特化","类模板不能全特化","模板特化必须在调用点之后声明"],
    ans: [1],
    exp: "函数模板可重载或显式全特化。类模板和 C++14 引入的变量模板支持偏特化，例如为指针类型提供不同实现。"
  },
  {
    id: 's58', cat: 'syntax', type: 'single', level: 3,
    q: '可变参数模板中获取参数包个数、展开参数包的正确方式是？',
    options: [
      'sizeof(Args) 与 args...',
      'sizeof...(Args) 与 args...（C++17 起可用折叠表达式）',
      'args.length 与 for 循环',
      '无法获取'
    ],
    ans: [1],
    exp: 'sizeof...(Args) 得到参数个数；展开可用递归（C++11）、初始化列表技巧或 C++17 的折叠表达式 (... op args)。典型应用是 std::make_shared、printf 风格日志、emplace 系列。'
  },
  {
    id: 's59', cat: 'syntax', type: 'single', level: 2,
    q: '关于 constexpr，正确的说法是？',
    options: [
      'constexpr 函数一定在编译期执行',
      'constexpr 函数当参数是常量表达式时可在编译期求值，否则退化为运行时',
      'constexpr 只能用于变量',
      'constexpr 与 const 完全等价'
    ],
    ans: [1],
    exp: 'constexpr 是"具备编译期求值能力"，是否真的在编译期求值取决于上下文是否需要（如用作数组长度、模板参数时必须编译期确定）。const 只表示不可修改。'
  },
  {
    id: 's60', cat: 'syntax', type: 'single', level: 2,
    q: 'decltype(a) 与 decltype((a)) 的区别是？',
    options: [
      '两者完全相同',
      '前者得到变量的声明类型，后者得到左值引用类型 T&',
      '前者是值，后者是指针',
      '后者会编译错误'
    ],
    ans: [1],
    exp: 'decltype 对"未加括号的标识符"返回其声明类型；对任意表达式返回表达式的类型并保留值类别（左值 → T&，亡值 → T&&，纯右值 → T）。这个细节在写泛型代码时经常踩坑。'
  },
  {
    id: 's61', cat: 'syntax', type: 'judge', level: 1,
    q: "若只有 void f(int); 和 void f(char*); 两个重载，调用 f(nullptr) 会选择指针版本。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "nullptr 的类型是 std::nullptr_t。它可以隐式转换为空指针，不能隐式转换为 int。若存在多个同等匹配的指针重载，则仍可能产生歧义。"
  },
  {
    id: 's62', cat: 'syntax', type: 'single', level: 2,
    q: '关于范围 for 循环，下列说法错误的是？',
    options: [
      'for (auto x : v) 会拷贝元素，for (auto& x : v) 不会',
      '遍历过程中增删容器元素可能导致迭代器失效',
      'for (const auto& x : v) 适合只读大对象',
      '范围 for 可以用于任意自定义类型，无需提供 begin/end'
    ],
    ans: [3],
    exp: '范围 for 要求类型提供 begin()/end()（成员或自由函数），或为数组。自定义容器必须实现这两者才能使用。'
  },
  {
    id: 's63', cat: 'syntax', type: 'judge', level: 3,
    q: 'C++17 的结构化绑定 auto [a, b] = expr; 可用于 std::pair、std::tuple、数组以及所有成员均为 public 的聚合类型。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。也可用于自定义类型（需特化 tuple_size/tuple_element/get）。遍历 map 时写成 for (auto& [k, v] : m) 可读性远超 it->first / it->second。'
  },
  {
    id: 's64', cat: 'syntax', type: 'single', level: 3,
    q: 'std::optional<int> o; 在未含值时调用 o.value() 会？',
    options: ['返回 0', '抛出 std::bad_optional_access 异常', '返回未定义值', '编译错误'],
    ans: [1],
    exp: 'value() 带检查，无值时抛异常；operator* 不做检查（UB）。安全用法：if (o) use(*o); 或 o.value_or(默认值)。optional 常用于"可能失败的返回值"，比输出参数或哨兵值更清晰。'
  },
  {
    id: 's65', cat: 'syntax', type: 'single', level: 3,
    q: '实现完美转发时，模板参数与转发函数的正确写法是？',
    code: 'template <typename T>\nvoid wrapper(T&& x) {\n  target(/* ? */);\n}',
    options: ['target(x);', 'target(std::forward<T>(x));', 'target(std::move(x));', 'target(static_cast<T>(x));'],
    ans: [1],
    exp: 'T&& 在模板中是转发引用（引用折叠后既能绑左值也能绑右值）。std::forward<T> 会按 T 的推导结果恢复原值类别：T 推导为 U& 时返回左值，推导为 U 时返回右值。'
  },
  {
    id: 's66', cat: 'syntax', type: 'judge', level: 2,
    q: '具名的右值引用变量本身是一个左值，因此把它传给另一个函数时仍需 std::move 才能保持右值属性。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。void f(int&& x) 内部，x 是有名字的变量 → 左值。这也是为什么层层转发必须配合 std::move / std::forward，否则会意外触发拷贝。'
  },
  {
    id: 's67', cat: 'syntax', type: 'single', level: 2,
    q: '=default 与 =delete 的作用分别是？',
    options: [
      '=default 删除函数，=delete 生成默认实现',
      '=default 显式要求编译器生成默认实现，=delete 禁止该函数被使用',
      '两者都用于禁用函数',
      '两者都用于强制内联'
    ],
    ans: [1],
    exp: 'A(A&&) = delete; 可禁用移动从而只保留拷贝；~A() = default; 常见于把析构函数声明在 .cpp 中以满足 pimpl 惯用法的完整类型要求。'
  },
  {
    id: 's68', cat: 'syntax', type: 'multi', level: 2,
    q: '关于 override 与 final，正确的说法有？（多选）',
    options: [
      'override 让编译器检查是否真的覆盖了基类虚函数，签名不符时报错',
      'final 修饰虚函数表示禁止派生类再覆盖它',
      'final 修饰类表示该类不能被继承',
      'override 可以用于非虚函数'
    ],
    ans: [0, 1, 2],
    exp: 'override 只能用于虚函数，是防止"签名写错导致意外隐藏"的利器（例如基类是 const 成员函数而派生类漏写 const）。final 还能配合优化去虚拟化。'
  },
  {
    id: 's69', cat: 'syntax', type: 'single', level: 2,
    q: '委托构造函数指的是？',
    options: [
      '构造函数调用基类的构造函数',
      '同一类的某构造函数在初始化列表中调用本类的另一个构造函数',
      '用 =default 生成的构造函数',
      '把构造工作委托给工厂函数'
    ],
    ans: [1],
    exp: 'A() : A(0, "") {} 可消除多个构造函数间的重复代码。注意委托不能形成环，且一旦委托执行完毕即视为该对象构造完成。'
  },
  {
    id: 's70', cat: 'syntax', type: 'single', level: 2,
    q: 'RAII 的核心思想是？',
    options: [
      '资源在堆上分配，由 GC 回收',
      '用对象的生命周期管理资源：构造时获取，析构时释放',
      '资源必须手动 new/delete 配对',
      '所有资源都必须是静态的'
    ],
    ans: [1],
    exp: '典型应用：std::lock_guard 管理锁、std::fstream 管理文件句柄、智能指针管理内存。RAII 保证异常发生时也能正确释放资源，是 C++ 异常安全的基石。'
  },
  {
    id: 's71', cat: 'syntax', type: 'judge', level: 2,
    q: '类内声明的 static 成员变量通常还需要在类外单独定义一次（C++17 的 inline static 除外），否则链接时报未定义符号。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。类内只是声明，定义需写在 .cpp：int A::count = 0;。static const 整型成员可类内初始化（若未被取地址），C++17 的 inline static 则彻底解决了这个问题。'
  },
  {
    id: 's72', cat: 'syntax', type: 'single', level: 2,
    q: 'int (*p)[10] 与 int *p[10] 分别表示？',
    options: [
      '指针数组 / 数组指针',
      '数组指针（指向含 10 个 int 的数组） / 指针数组（含 10 个 int*）',
      '两者含义相同',
      '函数指针 / 数组'
    ],
    ans: [1],
    exp: '判断口诀：先看括号——(*p) 说明 p 是指针，再看后面 [10] 说明指向数组；*p[10] 中 [] 优先级更高，p 先是数组，元素是 int*。'
  },
  {
    id: 's73', cat: 'syntax', type: 'single', level: 2,
    q: '指向"参数为 int、返回 void"的函数的指针，正确声明是？',
    options: ['void *f(int);', 'void (*f)(int);', 'void (f*)(int);', 'void f(*)(int);'],
    ans: [1],
    exp: '括号不可省：void *f(int) 会被解析为"返回 void*、参数为 int 的函数"。现代 C++ 更推荐用 using F = void(int); F* f; 或 std::function<void(int)> 提高可读性。'
  },
  {
    id: 's74', cat: 'syntax', type: 'judge', level: 1,
    q: "按 C++17 标准，char* p = \"hello\"; 不合法。只读访问可以写成 const char* p = \"hello\";。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "普通字符串字面量的类型是 const char[N]。若需要修改字符，可用 char buf[] = \"hello\"; 创建独立可写数组。"
  },
  {
    id: 's75', cat: 'syntax', type: 'single', level: 3,
    q: '异常安全的三种保证中，最强的是？',
    options: [
      '基本保证：不泄漏资源，对象保持有效状态',
      '强保证：操作要么完全成功，要么回滚到操作前状态',
      '不抛保证（nothrow）：承诺绝不抛出异常',
      '三种没有强弱之分'
    ],
    ans: [2],
    exp: '强度顺序：不抛 > 强 > 基本。std::vector::push_back 对"元素拷贝不抛"的类型提供强保证；swap、析构函数通常应提供不抛保证（析构抛异常会导致 terminate）。'
  },
  {
    id: 's76', cat: 'syntax', type: 'single', level: 2,
    q: 'alignas 与 alignof 的作用分别是？',
    options: [
      '获取对齐要求 / 设置对齐要求',
      '设置对齐要求 / 获取对齐要求',
      '两者都是设置对齐',
      '两者都是获取对齐'
    ],
    ans: [1],
    exp: 'alignas(16) 指定变量或类型的对齐字节数，alignof(T) 返回 T 的对齐要求。典型用途：SIMD 数据对齐、缓存行对齐避免伪共享（false sharing）。'
  },
  {
    id: 's77', cat: 'syntax', type: 'single', level: 3,
    q: 'placement new 的作用是？',
    options: [
      '在堆上分配并构造对象',
      '在已分配的指定内存地址上构造对象，需手动调用析构函数',
      '原地修改已有对象',
      '创建新线程'
    ],
    ans: [1],
    exp: 'void* buf = ::operator new(sizeof(T)); T* p = new (buf) T(args); 使用完后必须写 p->~T(); ::operator delete(buf);。常见于内存池、对象池、小对象分配器。'
  },
  {
    id: 's78', cat: 'syntax', type: 'judge', level: 2,
    q: 'register 关键字在 C++11 中被弃用、C++17 中被移除；现代代码中它已无实际意义。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。编译器早已能自动完成寄存器分配，register 只是历史遗留。同理，auto 在 C++11 前表示存储期说明符，现在被复用为类型推导，语义完全不同。'
  },
  {
    id: 's79', cat: 'syntax', type: 'single', level: 2,
    q: '自定义类型转换运算符的正确写法是？',
    options: [
      'int operator()() const;',
      'operator int() const;',
      'int operator=() const;',
      'explicit int() const;'
    ],
    ans: [1],
    exp: 'operator T() 定义"本类型 → T"的隐式转换，没有返回类型说明（名字已隐含）。C++11 起可写 explicit operator bool() 避免意外的整型比较——智能指针与 iostream 的状态检查正是这么做的。'
  },
  {
    id: 's80', cat: 'syntax', type: 'multi', level: 2,
    q: '选择 STL 容器时的常见经验有？（多选）',
    options: [
      '默认首选 vector，除非有明确理由',
      '需要频繁查找且无需有序：unordered_map / unordered_set',
      '需要有序遍历或范围查询：map / set',
      '需要头尾双端增删：deque'
    ],
    ans: [0, 1, 2, 3],
    exp: '还有两个实用细节：vector 用 reserve 预留容量可避免多次扩容；unordered_* 在高冲突场景要注意自定义 hash 与负载因子（max_load_factor / rehash）。'
  },

  {
    id: 'a23', cat: 'algo', type: 'single', level: 1,
    q: '以下代码片段的时间复杂度是？',
    code: 'for (int i = 0; i < n; ++i)\n  for (int j = i; j < n; ++j)\n    sum += a[i] * a[j];',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
    ans: [2],
    exp: '内层平均执行 n/2 次，总次数约 n(n+1)/2，主导项为 n²，故为 O(n²)。注意内层从 j = i 开始并不改变数量级。'
  },
  {
    id: 'a24', cat: 'algo', type: 'judge', level: 1,
    q: '分析空间复杂度时，递归调用栈所占用的空间也应计入。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。递归深度为 h 的算法通常需要 O(h) 的栈空间；快排平均 O(log n)、最坏 O(n) 的栈空间正来源于此。'
  },
  {
    id: 'a25', cat: 'algo', type: 'single', level: 2,
    q: '迭代法反转单链表的时间与空间复杂度分别是？',
    options: ['O(n) / O(1)', 'O(n) / O(n)', 'O(n log n) / O(1)', 'O(n²) / O(1)'],
    ans: [0],
    exp: '只需三个指针（pre / cur / next）原地改指向，遍历一次即可，空间为 O(1)。递归写法则需要 O(n) 栈空间。'
  },
  {
    id: 'a26', cat: 'algo', type: 'single', level: 2,
    q: '判断两个无环单链表是否相交，空间 O(1) 的经典做法是？',
    options: [
      '双重循环逐一比较节点地址',
      '双指针分别从两条链表头出发，走到末尾后切换到另一条链表，相遇点即交点',
      '先排序再比较',
      '无法在 O(1) 空间内完成'
    ],
    ans: [1],
    exp: '两个指针各走 (lenA + lenB) 步后必然同时到达交点（或同时为 nullptr），因为两者走过的总路程相同，消除了长度差。'
  },
  {
    id: 'a27', cat: 'algo', type: 'single', level: 2,
    q: '求单链表倒数第 k 个节点，最优做法是？',
    options: [
      '先遍历求长度 n，再从头走 n-k 步',
      '快慢指针：快指针先走 k 步，然后两者同步前进，快指针到尾时慢指针即所求',
      '反转链表后求第 k 个',
      '递归到尾再回溯计数'
    ],
    ans: [1],
    exp: '快慢指针只需一次遍历（O(n)、O(1) 空间），且代码简洁。要先处理 k 大于链表长度的边界情况（快指针提前到达 nullptr）。'
  },
  {
    id: 'a28', cat: 'algo', type: 'multi', level: 2,
    q: '实现 O(1) 的 LRU 缓存，通常需要组合？（多选）',
    options: [
      '哈希表：O(1) 定位节点',
      '双向链表：O(1) 调整节点顺序',
      '在链表头保持最近使用、尾部为最久未使用',
      '大顶堆维护访问频次'
    ],
    ans: [0, 1, 2],
    exp: '哈希表负责查找，双向链表负责顺序（删除需 O(1)，因此必须双向）。堆用于 LFU 而非 LRU。'
  },
  {
    id: 'a29', cat: 'algo', type: 'single', level: 2,
    q: '求滑动窗口最大值（每个窗口长度为 k），最优解是？',
    options: [
      '每个窗口内线性扫描，O(nk)',
      '维护单调队列（双端队列），O(n)',
      '对每个窗口排序，O(nk log k)',
      '大顶堆，O(n log n) 且无法处理过期元素'
    ],
    ans: [1],
    exp: '单调队列队首始终是当前窗口最大值，元素只入队出队各一次，因此 O(n)。堆方案需额外处理"已滑出窗口"的过期元素，实现更繁琐。'
  },
  {
    id: 'a30', cat: 'algo', type: 'multi', level: 1,
    q: '栈的典型应用场景包括？（多选）',
    options: ['括号匹配', '表达式求值（中缀转后缀）', '函数调用与递归', '单调栈求下一个更大元素'],
    ans: [0, 1, 2, 3],
    exp: '栈的本质是"后进先出"，适合处理嵌套结构与需要回溯最近状态的场景。DFS 的递归实现本质上也是栈。'
  },
  {
    id: 'a31', cat: 'algo', type: 'single', level: 2,
    q: '用两个栈实现一个队列，核心思路是？',
    options: [
      '入队时压入 s1；出队时若 s2 为空就把 s1 全部倒入 s2，再从 s2 弹出',
      '入队时压入两个栈，出队时各弹一个',
      '两个栈无法模拟队列',
      '入队压 s2，出队从 s1，永不倒腾'
    ],
    ans: [0],
    exp: '每个元素最多被"倒腾"一次，因此均摊复杂度为 O(1)。这是均摊分析的经典例子。'
  },
  {
    id: 'a32', cat: 'algo', type: 'multi', level: 2,
    q: '关于二叉树的遍历，正确的说法有？（多选）',
    options: [
      '递归遍历的空间复杂度为 O(h)，h 为树高',
      'Morris 遍历可以在 O(1) 额外空间内完成中序遍历',
      '层序遍历需要借助队列',
      '非递归的中序遍历需要显式栈'
    ],
    ans: [0, 1, 2, 3],
    exp: 'Morris 遍历通过临时修改指针（线索化）实现 O(1) 空间，遍历结束后恢复树结构，是面试加分项。'
  },
  {
    id: 'a33', cat: 'algo', type: 'judge', level: 1,
    q: '二叉树的层序遍历（广度优先）需要借助队列实现，按层从左到右访问。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。队列保证"先访问的节点其孩子也先被访问"，从而实现按层扩展；若要按层输出需记录每层节点数。'
  },
  {
    id: 'a34', cat: 'algo', type: 'judge', level: 2,
    q: '已知二叉树的中序遍历与后序遍历序列（节点值互不相同），同样可以唯一确定这棵二叉树。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。后序的最后一个元素是根，再借中序划分左右子树，递归重建即可。只有"前序 + 后序"无法确定唯一树形。'
  },
  {
    id: 'a35', cat: 'algo', type: 'single', level: 2,
    q: '含有 n 个节点的二叉树，其最小可能高度（层数）是？',
    options: ['1', '⌊log₂n⌋ + 1', 'n', 'n/2'],
    ans: [1],
    exp: '最"矮"的情况是完全/满二叉树，层数为 ⌊log₂n⌋ + 1；最"高"是退化为链，层数为 n。因此平衡树的高度维持在 O(log n)。'
  },
  {
    id: 'a36', cat: 'algo', type: 'single', level: 3,
    q: '含有 n 个节点的完全二叉树，其叶子节点个数为？',
    options: ['⌈n / 2⌉', '⌊n / 2⌋', 'n - 1', 'log₂n'],
    ans: [0],
    exp: '完全二叉树中，编号 > ⌊n/2⌋ 的节点均为叶子，因此叶子数为 n - ⌊n/2⌋ = ⌈n/2⌉。度为 1 的节点最多只有 1 个。'
  },
  {
    id: 'a37', cat: 'algo', type: 'multi', level: 2,
    q: '判断一棵二叉树是否为合法二叉搜索树（BST），可行的做法有？（多选）',
    options: [
      '中序遍历，检查结果序列是否严格递增',
      '递归时为每个节点传递允许的取值上下界 (min, max)',
      '只检查每个节点是否大于左孩子且小于右孩子',
      '前序遍历检查递增'
    ],
    ans: [0, 1],
    exp: '只比较左右孩子是不够的：右子树中的某个节点可能小于更上层的祖先，从而违反 BST 定义。上下界递归法是标准解法。'
  },
  {
    id: 'a38', cat: 'algo', type: 'single', level: 2,
    q: 'AVL 树中，插入节点后出现在"左子树的左侧"（LL 型）失衡，应采取？',
    options: ['单次右旋', '单次左旋', '先左旋后右旋', '先右旋后左旋'],
    ans: [0],
    exp: 'LL → 右旋；RR → 左旋；LR → 先对左孩子左旋、再对根右旋；RL → 先对右孩子右旋、再对根左旋。AVL 的平衡更严格，查询略快于红黑树但插入删除旋转更多。'
  },
  {
    id: 'a39', cat: 'algo', type: 'multi', level: 2,
    q: '红黑树需要满足的性质包括？（多选）',
    options: [
      '根节点为黑色',
      '红色节点的子节点必须为黑色（不能有连续红节点）',
      '从任一节点到其所有后代空节点的简单路径上，黑色节点数相同',
      '每个节点要么是红色要么是黑色'
    ],
    ans: [0, 1, 2, 3],
    exp: '这几条约束共同保证了"最长路径不超过最短路径的两倍"，从而把树高控制在 O(log n)。std::map / std::set 的底层实现即红黑树。'
  },
  {
    id: 'a40', cat: 'algo', type: 'single', level: 2,
    q: '哈夫曼（Huffman）编码属于哪种算法思想，时间复杂度是？',
    options: [
      '动态规划，O(n²)',
      '贪心（每次合并权值最小的两棵子树），O(n log n)',
      '分治，O(n)',
      '回溯，O(2ⁿ)'
    ],
    ans: [1],
    exp: '用小顶堆每次取出两个最小权值合并，重复 n-1 次，总复杂度 O(n log n)。它产生的是前缀编码（任一编码都不是另一编码的前缀），用于数据压缩。'
  },
  {
    id: 'a41', cat: 'algo', type: 'multi', level: 2,
    q: '关于最小生成树（MST）算法，正确的说法有？（多选）',
    options: [
      'Prim 算法适用于稠密图，堆优化版本为 O(E log V)',
      'Kruskal 算法按边权排序后贪心选取，通常配合并查集，复杂度 O(E log E)',
      '两者都基于贪心思想',
      '最小生成树的边集合一定唯一'
    ],
    ans: [0, 1, 2],
    exp: '当存在多条权值相同的边时，MST 的具体边集合可能不唯一，但最小权值和是唯一的。'
  },
  {
    id: 'a42', cat: 'algo', type: 'judge', level: 2,
    q: '一个图的最小生成树可能不唯一（存在等权边时），但其权值总和一定相同。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。由切割性质与回路性质可证：无论选择哪条等权边，最终总权值都等于所有 MST 的共同值。'
  },
  {
    id: 'a43', cat: 'algo', type: 'single', level: 2,
    q: 'Kahn 算法实现拓扑排序的时间复杂度是？',
    options: ['O(V)', 'O(V + E)', 'O(V × E)', 'O(E log V)'],
    ans: [1],
    exp: '每个顶点入队一次、每条边被松弛一次，因此为 O(V+E)。若最终输出顶点数少于 V，说明图中存在环。'
  },
  {
    id: 'a44', cat: 'algo', type: 'multi', level: 2,
    q: '关于背包问题的动态规划实现，正确的说法有？（多选）',
    options: [
      '01 背包（每件物品只有一个）需倒序遍历容量',
      '完全背包（物品无限个）需正序遍历容量',
      '01 背包的一维写法为 dp[j] = max(dp[j], dp[j - w] + v)',
      '两者遍历方向相同，可通用'
    ],
    ans: [0, 1, 2],
    exp: '遍历方向决定了"每件物品是否可重复使用"：倒序保证 dp[j-w] 来自上一轮（未选本物品），正序则允许重复选取。这是最容易记混的细节之一。'
  },
  {
    id: 'a45', cat: 'algo', type: 'single', level: 2,
    q: '求最长递增子序列（LIS）的长度，最优时间复杂度是？',
    options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(n log² n)'],
    ans: [1],
    exp: '维护 tails[i] 表示长度为 i+1 的递增子序列的最小结尾，对每个元素用二分查找更新，总复杂度 O(n log n)。朴素 DP 为 O(n²)。'
  },
  {
    id: 'a46', cat: 'algo', type: 'single', level: 2,
    q: '最长公共子序列（LCS）的经典 DP 复杂度，以及空间优化结果是？',
    options: [
      '时间 O(nm)，空间可优化到 O(min(n, m))',
      '时间 O(n + m)，空间 O(1)',
      '时间 O(nm)，空间必须 O(nm) 无法优化',
      '时间 O(n log m)，空间 O(n)'
    ],
    ans: [0],
    exp: 'dp[i][j] 只依赖上一行与当前行，因此可滚动数组压缩到 O(m)；若需还原具体子序列则必须保留完整表。'
  }
]
if(typeof module!=="undefined" && module.exports) module.exports=CORE3
