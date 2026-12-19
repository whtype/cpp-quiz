var CORE1 = [
  {
    id: 's01', cat: 'syntax', type: 'single', level: 1,
    q: '执行以下代码，输出结果是？',
    code: 'int arr[5] = {1, 2, 3, 4, 5};\nint *p = arr;\np += 2;\ncout << *p;',
    options: ['1', '2', '3', '编译错误'],
    ans: [2],
    exp: '指针加法按所指向类型的大小步进。p 原指向 arr[0]，p += 2 后指向 arr[2]，*p 即 3。注意 arr[2] 等价于 *(arr + 2)。'
  },
  {
    id: 's02', cat: 'syntax', type: 'single', level: 1,
    q: '关于 C++ 的引用（reference），下列说法正确的是？',
    options: [
      '引用定义时可以不初始化，之后再绑定对象',
      '引用一旦绑定某个对象，就不能再绑定其他对象',
      '可以直接声明"引用的引用"，如 int& &r = a;',
      '引用可以绑定 nullptr 表示空引用'
    ],
    ans: [1],
    exp: '引用必须初始化，且绑定后不可更改指向（它只是对象的别名）。C++ 不允许直接声明"引用的引用"（int& & 非法，int&& 是右值引用）；引用折叠只发生在模板推导/typedef 场景中。引用也不能绑定 nullptr。'
  },
  {
    id: 's03', cat: 'syntax', type: 'single', level: 2,
    q: '假设目标平台 sizeof(char*) == 8，sizeof(s)、strlen(p)、sizeof(p) 分别是？',
    code: 'char s[] = "hello";\nchar *p = s;',
    options: ['6、5、8', '5、5、8', '6、6、4', '5、5、4'],
    ans: [0],
    exp: 's 是数组，sizeof(s) 得到整个数组大小 = 6 字节（含结尾 \'\\0\'）；strlen 统计到 \'\\0\' 之前，为 5；p 是 char*，按题设 sizeof(p) 为 8。指针大小由具体实现决定，不能仅凭“64 位系统”推导。'
  },
  {
    id: 's04', cat: 'syntax', type: 'multi', level: 2,
    q: "下列声明片段均省略了合法的初始化器，哪些 p 在初始化后不能再改指向？（多选）",
    options: [
      'const int *p;',
      'int * const p;',
      'const int * const p;',
      'int const *p;'
    ],
    ans: [1, 2],
    exp: '判断口诀：const 在 * 左侧，修饰的是"指向的数据"；const 在 * 右侧，修饰的是"指针本身"。A 与 D 完全等价（pointer to const），指针可改、数据不可改；B 是 const pointer，指针不可改；C 是两者都不可改。'
  },
  {
    id: 's05', cat: 'syntax', type: 'multi', level: 2,
    q: "对有公开构造与析构函数、未自定义分配器的普通类 T，比较 new T、delete、malloc 与 free，哪些正确？（多选）",
    options: [
      'new 会调用构造函数，delete 会调用析构函数',
      'new 返回具体类型指针，不需要强制类型转换',
      'new 分配失败默认抛出 std::bad_alloc 异常，malloc 失败返回 NULL',
      '用 malloc 分配的内存可以用 delete 释放，效果相同'
    ],
    ans: [0, 1, 2],
    exp: 'new/delete 是运算符，负责构造与析构；malloc/free 是库函数，只操作原始内存。二者必须严格配对，混用属于未定义行为（new 配 free 会漏掉析构，malloc 配 delete 可能崩溃）。'
  },
  {
    id: 's06', cat: 'syntax', type: 'single', level: 2,
    q: '按 C++17 标准，以下代码的行为是什么？',
    code: 'class Base {\npublic:\n  ~Base() { cout << "Base"; }\n};\nclass Derived : public Base {\npublic:\n  ~Derived() { cout << "Derived"; }\n};\nBase *p = new Derived();\ndelete p;',
    options: ['BaseDerived', 'DerivedBase', '未定义行为', 'Derived'],
    ans: [2],
    exp: '基类析构函数不是 virtual，通过基类指针 delete 派生类对象属于未定义行为，不能保证调用哪个析构函数或产生任何固定输出。正确做法：把基类析构函数声明为 virtual ~Base()。'
  },
  {
    id: 's07', cat: 'syntax', type: 'multi', level: 1,
    q: '关于 struct 与 class，正确的有？（多选）',
    options: [
      'struct 的成员默认 public，class 的成员默认 private',
      'struct 的默认继承方式是 public，class 的默认继承方式是 private',
      'struct 不能定义成员函数',
      'struct 不能包含虚函数'
    ],
    ans: [0, 1],
    exp: 'C++ 中 struct 与 class 的唯一区别就是"默认访问权限"和"默认继承方式"。除此之外两者完全等价，struct 同样可以定义成员函数、虚函数、继承、使用模板。'
  },
  {
    id: 's08', cat: 'syntax', type: 'judge', level: 2,
    q: 'std::vector 执行 push_back 时如果触发了扩容（重新分配内存），此前获得的所有迭代器、引用和指针都会失效。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。扩容会分配新内存并搬移元素，原有地址全部失效。若未扩容，则只有 end() 以及插入位置之后的迭代器失效。这也是为什么循环中保存 vector 元素指针是危险操作。'
  },
  {
    id: 's09', cat: 'syntax', type: 'multi', level: 2,
    q: '关于 std::map 与 std::unordered_map，正确的说法有？（多选）',
    options: [
      'map 通常基于红黑树实现，元素按键有序',
      'unordered_map 通常基于哈希表实现，平均查找复杂度 O(1)',
      'unordered_map 的查找复杂度在任何情况下都是 O(1)',
      'map 的插入、删除、查找复杂度均为 O(log n)'
    ],
    ans: [0, 1, 3],
    exp: 'unordered_map 在哈希冲突严重时（最坏情况）单次操作退化为 O(n)，因此"任何情况下 O(1)"是错误的。此外 unordered_map 需要键支持 hash，且元素无序。'
  },
  {
    id: 's10', cat: 'syntax', type: 'single', level: 2,
    q: '两个 shared_ptr 互相持有对方会造成循环引用，导致内存泄漏。常用的解决方案是？',
    options: ['改用 unique_ptr', '将其中一方改为 weak_ptr', '手动调用 delete', '使用 auto_ptr'],
    ans: [1],
    exp: 'weak_ptr 是弱引用，不增加引用计数，因此能打破引用环。unique_ptr 独占所有权，无法在两个对象间共享；auto_ptr 已在 C++11 被弃用、C++17 移除。'
  },
  {
    id: 's11', cat: 'syntax', type: 'multi', level: 1,
    q: 'C++ 中 static 关键字的作用包括？（多选）',
    options: ["普通块作用域变量加 static 后具有静态存储期，名字作用域不变","命名空间作用域的普通函数加 static 后具有内部链接","修饰类成员变量时，该成员属于类，被所有对象共享","修饰类成员函数时，该函数内部可以访问 this 指针"],
    ans: [0, 1, 2],
    exp: 'static 成员函数属于类而非对象，没有 this 指针，因此只能直接访问 static 成员。static 局部变量存放在静态存储区，只初始化一次。'
  },
  {
    id: 's12', cat: 'syntax', type: 'judge', level: 2,
    q: '执行 const int a = 10; auto b = a; 之后，变量 b 的类型是 const int。',
    options: ['正确', '错误'],
    ans: [1],
    exp: '错误。auto 的类型推导默认会剥去顶层 const 和引用，b 的类型是 int（可以被修改）。若想保留常量性，需写成 const auto b = a; 或 auto& b = a;（后者保留底层 const）。'
  },
  {
    id: 's13', cat: 'syntax', type: 'judge', level: 2,
    q: "对普通对象 x，std::move(x) 产生将亡值表达式，单独这一转换不会转移资源。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "std::move 允许后续重载选择移动操作。若对象是 const 或类型只支持复制，实际也可能调用拷贝构造。"
  },
  {
    id: 's14', cat: 'syntax', type: 'single', level: 2,
    q: "同一命名空间作用域先声明 void f(int x); 再声明 void f(int x = 0); 此后 f() 如何解析？",
    options: ["构成合法重载，f(1) 调用第一个","两次声明同一函数，后一次补上默认值，f() 相当于 f(0)","构成合法重载，f() 调用第二个","即使提供唯一定义，链接也必然失败"],
    ans: [1],
    exp: "默认实参不属于函数类型。同一作用域内，普通非模板函数的后续声明能补充尚未指定的默认值，不能重复指定已有的默认值。"
  },
  {
    id: 's15', cat: 'syntax', type: 'single', level: 1,
    q: 'C++ 标准对 sizeof(空类) 的保证是？',
    options: ['一定为 0', '至少 1 字节，常见实现为 1', '一定为 4 字节', '一定等于指针大小'],
    ans: [1],
    exp: '空类的 sizeof 至少为 1，常见实现中普通空类为 1 字节；标准不保证恰好为 1，额外的对齐要求等可使它更大。完整空类对象需要占据空间；空基类优化允许基类子对象不额外占空间，但不改变该空类自身的 sizeof。'
  },
  {
    id: 's16', cat: 'syntax', type: 'judge', level: 2,
    q: '主流实现通常通过 vptr 支持虚函数，但不能据此断言每次给类增加虚函数，对象大小都至少增加一个指针的大小。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。已有虚函数的类增加虚函数，通常只改变虚表；派生类也可能复用基类的 vptr。首次引入虚函数时，大小变化还受原有填充、对齐和继承布局影响。vptr 与虚表是常见 ABI 实现机制，C++ 标准不规定这种布局。'
  },
  {
    id: 's17', cat: 'syntax', type: 'judge', level: 2,
    q: "采用头文件方式提供可供任意类型隐式实例化的函数模板时，通常需要让使用方看到模板定义。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "实例化点需要可达的定义。若支持的类型集合固定，也可在实现文件中显式实例化这些类型。"
  },
  {
    id: 's18', cat: 'syntax', type: 'single', level: 2,
    q: '关于 i++ 与 ++i，下列说法错误的是？',
    options: [
      '对于内置类型，编译器通常会优化掉两者在无副作用场景下的差异',
      '前置 ++i 返回左值引用，后置 i++ 返回右值（临时对象）',
      '对 STL 迭代器应优先使用 ++it，避免临时对象开销',
      'i++ 的时间复杂度比 ++i 更低'
    ],
    ans: [3],
    exp: '两者复杂度相同。差别在于后置版本需要保存原值并返回临时对象，对自定义类型（如迭代器）有额外拷贝开销，因此无特殊需求时应习惯性写 ++it。'
  },
  {
    id: 's19', cat: 'syntax', type: 'multi', level: 2,
    q: "按 C++17，关于 inline 哪些正确？（多选）",
    options: ["inline 不强制编译器在调用处展开代码","在类内部直接定义的成员函数，默认被视为 inline","只要使用 inline，程序就一定运行得更快","满足 ODR 条件时，同一外部链接 inline 函数可以在多个翻译单元定义"],
    ans: [0, 1, 3],
    exp: "inline 有单一定义规则方面的语义。是否真正展开是优化决策。非 inline 函数也可能被展开。"
  },
  {
    id: 's20', cat: 'syntax', type: 'single', level: 2,
    q: '执行以下代码的结果是？',
    code: 'std::vector<int> v;\nv.reserve(100);\nv[0] = 1;',
    options: [
      '正确，v[0] 被赋值为 1',
      '未定义行为：reserve 只改变容量，不改变元素个数',
      '抛出 std::out_of_range 异常',
      '编译错误'
    ],
    ans: [1],
    exp: 'reserve 只分配内存（改变 capacity），不改变 size，此时 v.size() 仍为 0，v[0] 越界且 operator[] 不做检查，属于未定义行为。需要改变元素个数应使用 resize()，或 push_back / emplace_back。'
  },
  {
    id: 's21', cat: 'syntax', type: 'judge', level: 1,
    q: "std::string 的 c_str() 返回的指针，在字符串被销毁或内部缓冲区被重新分配后不可再用于读取原字符串。",
    options: ['正确', '错误'],
    ans: [0],
    exp: "指针不拥有缓冲区。某些修改如 s[0] = 字符 并不会使原指针失效，但不能跨越重分配或对象销毁继续使用。需要独立保存就复制字符串。"
  },
  {
    id: 's22', cat: 'syntax', type: 'single', level: 1,
    q: '下列函数中，不能被声明为虚函数的是？',
    options: ['析构函数', '普通成员函数', '构造函数', 'const 成员函数'],
    ans: [2],
    exp: '构造函数不能是虚函数：调用构造时对象尚未完整构造，vptr 还未正确建立，多态无从谈起。析构函数则强烈建议在基类声明为 virtual。'
  },

  {
    id: 'a01', cat: 'algo', type: 'single', level: 1,
    q: '快速排序的平均时间复杂度与最坏时间复杂度分别是？',
    options: ['O(n log n) / O(n log n)', 'O(n log n) / O(n²)', 'O(n²) / O(n²)', 'O(n) / O(n²)'],
    ans: [1],
    exp: '每次划分较均衡时为 O(n log n)；若每次划分极度不平衡（如对已排序数组取首元素为 pivot），退化为 O(n²)。工程上常用随机化 pivot、三数取中或 introsort（std::sort）规避。'
  },
  {
    id: 'a02', cat: 'algo', type: 'multi', level: 2,
    q: '下列排序算法中，属于稳定排序的有？（多选）',
    options: ['归并排序', '冒泡排序', '简单选择排序', '插入排序'],
    ans: [0, 1, 3],
    exp: '简单选择排序不稳定：例如 [5a, 5b, 2] 选中最小元素 2 与 5a 交换后变成 [2, 5b, 5a]，两个 5 的相对顺序改变。快排、堆排、希尔排序同样不稳定。'
  },
  {
    id: 'a03', cat: 'algo', type: 'multi', level: 2,
    q: '关于二分查找，正确的说法有？（多选）',
    options: [
      '要求序列有序',
      '要求支持随机访问（如数组），在链表上效率低下',
      '时间复杂度为 O(log n)',
      '可以直接在任意无序数组上使用'
    ],
    ans: [0, 1, 2],
    exp: '二分的两大前提：有序 + 随机访问。链表无法 O(1) 定位中点，每次跳跃都要遍历，实际复杂度退化。实际编码要特别小心边界条件（mid 计算溢出可用 left + (right-left)/2）。'
  },
  {
    id: 'a04', cat: 'algo', type: 'single', level: 2,
    q: '下列属于哈希表冲突解决方法的是？',
    options: ['链地址法（拉链法）', '开放地址法（线性探测等）', '再哈希法', '路径压缩'],
    ans: [3],
    exp: '路径压缩是并查集的优化手段，与哈希冲突无关。负载因子过高时冲突激增，此时需要扩容（rehash）。'
  },
  {
    id: 'a05', cat: 'algo', type: 'single', level: 2,
    q: '含有 n 个节点的二叉搜索树（BST）在极端退化情况下，查找的时间复杂度为？',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    ans: [2],
    exp: '若插入序列本身有序，BST 会退化成一条链表，查找退化为 O(n)。因此需要 AVL 树、红黑树（std::map/set 的底层）等自平衡结构保证 O(log n)。'
  },
  {
    id: 'a06', cat: 'algo', type: 'multi', level: 2,
    q: '关于堆与堆排序，正确的说法有？（多选）',
    options: [
      '堆排序是不稳定排序',
      '将无序数组建成堆（建堆）的时间复杂度是 O(n)',
      '堆排序时间复杂度 O(n log n)，额外空间 O(1)',
      '要对数组升序排序，应使用小顶堆'
    ],
    ans: [0, 1, 2],
    exp: '升序排序应使用大顶堆：每次把堆顶最大值与末尾元素交换并缩小堆范围。建堆（自底向上 sift down）的总代价是 O(n) 而非 O(n log n)。'
  },
  {
    id: 'a07', cat: 'algo', type: 'multi', level: 1,
    q: '关于图的遍历，正确的说法有？（多选）',
    options: [
      'DFS 通常用栈（或递归）实现',
      'BFS 通常用队列实现',
      'BFS 可用于求解边权相同的图的单源最短路径',
      'DFS 一定比 BFS 更快找到最短路径'
    ],
    ans: [0, 1, 2],
    exp: 'BFS 按层扩展，首次到达某节点时的层数即为无权最短距离；DFS 走的是深度优先路径，不保证最短。'
  },
  {
    id: 'a08', cat: 'algo', type: 'judge', level: 2,
    q: '拓扑排序只能对有向无环图（DAG）进行；若图中存在环，则无法得到完整的拓扑序列。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。常用 Kahn 算法（维护入度为 0 的队列）或基于 DFS 的后序逆序实现；若最终输出节点数少于图中节点数，说明存在环。'
  },
  {
    id: 'a09', cat: 'algo', type: 'single', level: 2,
    q: '关于 Dijkstra 与 Bellman-Ford 算法，正确的是？',
    options: [
      'Dijkstra 可以正确处理带负权边但无负权环的图',
      'Bellman-Ford 可处理负权边并检测负权环，复杂度 O(VE)',
      '两者都无法处理负权边',
      'Bellman-Ford 的时间复杂度为 O(V + E)'
    ],
    ans: [1],
    exp: 'Dijkstra 基于"已确定最短距离的节点不再更新"这一贪心前提，负权边会破坏该前提。Bellman-Ford 对每条边松弛 V-1 轮，复杂度 O(VE)，再松弛一轮若仍有更新则说明存在负权环。'
  },
  {
    id: 'a10', cat: 'algo', type: 'single', level: 2,
    q: '并查集同时使用"路径压缩"与"按秩/按大小合并"后，单次操作的均摊复杂度接近？',
    options: ['O(n)', 'O(log n)', 'O(α(n))（可视为常数）', '最坏 O(1)'],
    ans: [2],
    exp: '两者结合后复杂度为反阿克曼函数 α(n)，在实际应用中不超过 5，可视为常数。只使用其中一种优化则为 O(log n)。'
  },
  {
    id: 'a11', cat: 'algo', type: 'multi', level: 1,
    q: '能用动态规划求解的问题通常需要具备？（多选）',
    options: ['最优子结构', '重叠子问题', '无后效性', '贪心选择性质'],
    ans: [0, 1, 2],
    exp: '贪心选择性质是贪心算法的适用条件，不是 DP 的必要条件。无后效性指"当前阶段状态一旦确定，后续决策不再受之前路径影响"。'
  },
  {
    id: 'a12', cat: 'algo', type: 'single', level: 2,
    q: '用朴素递归（不做记忆化）计算 fib(n) = fib(n-1) + fib(n-2)，时间复杂度是？',
    options: ['O(n)', 'O(n log n)', 'O(2ⁿ)', 'O(n²)'],
    ans: [2],
    exp: '递归树节点数约为 2ⁿ 量级（严格说是 O(φⁿ)，φ≈1.618）。加入记忆化（memo）或改为递推可降为 O(n)，用矩阵快速幂可降至 O(log n)。'
  },
  {
    id: 'a13', cat: 'algo', type: 'single', level: 2,
    q: '判断单链表是否存在环，最优的经典做法是？',
    options: ['用哈希表记录访问过的节点', '快慢指针（Floyd 判圈算法）', '先排序再查找重复', '递归遍历到底'],
    ans: [1],
    exp: '快慢指针只需 O(1) 额外空间：快指针每次走两步、慢指针走一步，若存在环必然相遇。哈希表法空间 O(n)；找到相遇点后还可进一步求出入环点。'
  },
  {
    id: 'a14', cat: 'algo', type: 'single', level: 2,
    q: '基于比较的排序算法，其最坏时间复杂度的理论下界是？',
    options: ['O(n)', 'O(n log n)', 'O(n^1.5)', 'O(n²)'],
    ans: [1],
    exp: '决策树模型下，n 个元素有 n! 种排列，树高至少 log₂(n!) = Ω(n log n)。计数排序、桶排序、基数排序不基于比较，可突破该下界。'
  },
  {
    id: 'a15', cat: 'algo', type: 'judge', level: 2,
    q: '已知二叉树的前序遍历与中序遍历序列（节点值互不相同），可以唯一确定这棵二叉树；但仅有前序与后序遍历，一般不能唯一确定。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。前序确定根，中序划分左右子树，二者结合可递归重建。前序 + 后序无法区分"只有左子树"和"只有右子树"的两种情况。'
  },
  {
    id: 'a16', cat: 'algo', type: 'single', level: 2,
    q: '用数组顺序存储完全二叉树（下标从 1 开始），下标为 i 的节点，其左孩子下标是？',
    options: ['2i', '2i + 1', 'i / 2', '2i - 1'],
    ans: [0],
    exp: '从 1 开始编号时：左孩子 2i，右孩子 2i+1，父节点 i/2（向下取整）。若从 0 开始编号，则左孩子 2i+1、右孩子 2i+2、父节点 (i-1)/2。'
  },
  {
    id: 'a17', cat: 'algo', type: 'single', level: 2,
    q: 'KMP 字符串匹配算法的时间复杂度是？',
    options: ['O(n × m)', 'O(n + m)', 'O(n log m)', 'O(m²)'],
    ans: [1],
    exp: 'KMP 利用 next（部分匹配表）让主串指针不回退，预处理模式串 O(m)、匹配 O(n)，总体 O(n+m)。对比暴力匹配的 O(n×m)。'
  },
  {
    id: 'a18', cat: 'algo', type: 'single', level: 1,
    q: 'C++ 中 std::priority_queue<int> 默认是？',
    options: ['小顶堆，top() 是最小值', '大顶堆，top() 是最大值', '先进先出队列', '双端队列'],
    ans: [1],
    exp: '默认使用 std::less 比较器，构成大顶堆。要得到小顶堆需写成 std::priority_queue<int, std::vector<int>, std::greater<int>>。'
  },
  {
    id: 'a19', cat: 'algo', type: 'multi', level: 2,
    q: '关于归并排序，正确的说法有？（多选）',
    options: ['时间复杂度 O(n log n)', '是稳定排序', '额外空间复杂度 O(n)', '是原地排序算法'],
    ans: [0, 1, 2],
    exp: '归并排序需要辅助数组（或递归中的临时空间），空间复杂度 O(n)，因此不是原地排序。它的优势是性能稳定且可外排序（适合大规模数据/磁盘排序）。'
  },
  {
    id: 'a20', cat: 'algo', type: 'judge', level: 2,
    q: '表达式 n & (n - 1) 的作用是消去 n 的二进制表示中最低位的 1；因此 n > 0 && (n & (n-1)) == 0 可判断 n 是否为 2 的整数次幂。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。2 的幂的二进制中恰好只有一个 1，消去后为 0。同理，该操作循环执行的次数即为 n 的二进制中 1 的个数（Brian Kernighan 算法）。'
  },
  {
    id: 'a21', cat: 'algo', type: 'single', level: 2,
    q: '递归式 T(n) = 2T(n/2) + O(n) 对应的时间复杂度是？',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    ans: [1],
    exp: '由主定理：a=2, b=2，n^(log_b a) = n，与 f(n) = O(n) 同阶，属于情形二，结果为 O(n log n)。归并排序、快排平均情况均属此类。'
  },
  {
    id: 'a22', cat: 'algo', type: 'judge', level: 1,
    q: '在数组中插入/删除元素的平均时间复杂度为 O(n)（需移动元素）；而在已知前驱节点的双向链表中插入/删除节点为 O(1)。',
    options: ['正确', '错误'],
    ans: [0],
    exp: '正确。数组的代价来自元素搬移；链表只需修改指针。但链表失去随机访问能力，且缓存局部性差，实际工程中 vector 往往更快。'
  },

  {
    id: 'i01', cat: 'interview', type: 'single', level: 1,
    q: 'int *p = new int[10]; 之后，正确的释放方式是？',
    options: [
      "delete p;",
      "::operator delete(p);",
      "delete[] p;",
      "std::free(p);"
    ],
    ans: [2],
    exp: "new[] 对应 delete[]。即便元素是 int，使用 delete 或 free 也会导致未定义行为。直接调用底层释放函数不能代替与数组分配匹配的删除表达式。"
  },
  {
    id: 'i02', cat: 'interview', type: 'multi', level: 2,
    q: '一个类中含有裸指针成员并负责动态内存，通常需要自行定义？（多选，即 Rule of Three / Rule of Five）',
    options: ['析构函数', '拷贝构造函数', '拷贝赋值运算符', '移动构造函数与移动赋值运算符（C++11 起）'],
    ans: [0, 1, 2, 3],
    exp: '编译器默认生成的拷贝是"浅拷贝"，会导致两个对象指向同一块内存、重复释放（double free）。Rule of Zero 更推荐：用 vector / string / 智能指针管理资源，从而完全不需要手写这些函数。'
  },
  {
    id: 'i03', cat: 'interview', type: 'single', level: 2,
    q: '默认对齐（int 按 4 字节对齐）下，sizeof 的结果是？',
    code: 'struct A {\n  char c;\n  int  i;\n};',
    options: ['5', '6', '8', '12'],
    ans: [2],
    exp: 'c 占 1 字节，其后需填充 3 字节使 i 对齐到 4 的倍数，共 8 字节；结构体总大小还需对齐到最大成员对齐值（4）的倍数，故为 8。可用 #pragma pack(1) 改为紧凑布局（此时为 5）。'
  },
  {
    id: 'i04', cat: 'interview', type: 'single', level: 2,
    q: "主流 C++ ABI 中，通过基类引用调用虚函数，常见的间接分派机制是什么？",
    options: [
      "用运行时类型名称重新匹配所有重载",
      "按基类指针的静态类型确定函数入口",
      "借助对象中的虚表指针查找函数入口",
      "在链接阶段按实参的动态类型重载"
    ],
    ans: [2],
    exp: "对象通常携带指向虚表的指针，调用点按约定的槽位找到目标函数。标准规定动态分派语义，没有规定虚表布局。编译器能确定目标时还可以去虚化。"
  },
  {
    id: 'i05', cat: 'interview', type: 'multi', level: 2,
    q: '关于数组名与指针，正确的说法有？（多选）',
    options: [
      'sizeof(arr) 得到整个数组的字节数，而 sizeof(p)（p 为指针）只得到指针大小',
      '数组名在多数表达式中会退化为指向首元素的指针',
      '数组名可以被重新赋值，指向另一块内存',
      'int arr[5] 与 int* const arr 在语义与类型上完全相同'
    ],
    ans: [0, 1],
    exp: '数组名不是可修改的左值，不能被重新赋值；作为函数参数传递时会退化为指针，因此函数内 sizeof 参数得到的是指针大小——这也是数组传参要额外传长度的根源。'
  },
  {
    id: 'i06', cat: 'interview', type: 'multi', level: 1,
    q: '关于进程与线程，正确的说法有？（多选）',
    options: [
      '进程是资源分配的基本单位，线程是 CPU 调度的基本单位',
      '同一进程内的线程共享堆和全局变量，但各自拥有独立的栈',
      '线程切换的开销通常小于进程切换',
      '多进程之间天然共享同一地址空间'
    ],
    ans: [0, 1, 2],
    exp: '进程间地址空间相互隔离，需通过 IPC（管道、共享内存、socket 等）通信；线程切换无需切换页表、不刷新 TLB，因此开销更小。'
  }
]
if(typeof module!=="undefined" && module.exports) module.exports=CORE1
