/* Each exercise includes a runnable C++17 test harness and a separate solution. */
var CPP_LABS=[
  {
    course:'basics',title:'安全计算分页数',headers:'cstddef limits',
    prompt:'给定记录总数 n 和每页容量 k，返回需要的页数。k 为 0 时抛出 std::invalid_argument。即使 n 接近 size_t 的上限也不能溢出。',
    signature:'std::size_t pages(std::size_t n, std::size_t k)',
    body:'if (!k) throw std::invalid_argument("zero page size");\nreturn n / k + (n % k != 0);',
    tests:'assert(pages(0, 2) == 0);\nassert(pages(6, 3) == 2);\nassert(pages(7, 3) == 3);\nauto m = std::numeric_limits<std::size_t>::max();\nassert(pages(m, 2) == m/2 + 1);\ntry { pages(5, 0); assert(false); } catch (const std::invalid_argument&) {}',
    explain:'先算完整页，再根据余数补一页。直接计算 (n+k-1)/k 时，分子可能先发生无符号回绕。时间和额外空间都是 O(1)。',
    ask:'如果接口只能返回整数，如何区分零条记录和非法页大小？'
  },
  {
    course:'arrays',title:'把空位移到末尾',headers:'vector cstddef',
    prompt:'用 0 表示空位。原地把所有 0 移到数组末尾，保持非零元素的相对顺序。要求 O(n) 时间和 O(1) 额外空间。',
    signature:'void compact(std::vector<int>& a)',
    body:'std::size_t w = 0;\nfor (int x : a) {\n    if (x != 0) a[w++] = x;\n}\nwhile (w < a.size()) a[w++] = 0;',
    tests:'std::vector<int> a{0, 2, 0, -1, 2};\ncompact(a); assert((a == std::vector<int>{2,-1,2,0,0}));\na.clear(); compact(a); assert(a.empty());\na = {0,0}; compact(a); assert((a == std::vector<int>{0,0}));\na = {2,1}; compact(a); assert((a == std::vector<int>{2,1}));',
    explain:'写位置始终不超过读取位置，所以覆盖的都是已经读过的元素。最后补零即可。注意不能用尾元素交换，交换会破坏相对顺序。',
    ask:'如果还要返回有效区间终点，应在什么时候保存写位置？'
  },
  {
    course:'strings',title:'拆分日志字段',headers:'string_view vector',
    prompt:'按单个逗号拆分字符串，返回一组 string_view。保留连续逗号和末尾逗号产生的空字段。空输入算一个空字段。调用方保证输入在视图使用期间有效且不变。',
    signature:'std::vector<std::string_view> split(std::string_view s)',
    body:'std::vector<std::string_view> result;\nfor (;;) {\n    auto pos = s.find(\',\');\n    result.push_back(s.substr(0, pos));\n    if (pos == s.npos) return result;\n    s.remove_prefix(pos + 1);\n}',
    tests:'using V = std::vector<std::string_view>;\nassert((split("") == V{""}));\nassert((split(",") == V{"",""}));\nassert((split("x,,z,") == V{"x","","z",""}));\nassert((split("abc") == V{"abc"}));',
    explain:'每一步只扫描还没处理的部分，耗时 O(n)。结果需要 O(字段数) 个视图，不复制字符。源缓冲区销毁或重分配会使视图悬垂。',
    ask:'如果传入的是临时 std::string，怎样修改返回类型才能安全保存结果？'
  },
  {
    course:'functions',title:'实现可提前停止的遍历',headers:'functional vector cstddef',
    prompt:'按顺序把每个整数交给回调。回调第一次返回 false 就停止。返回实际调用次数，包含返回 false 的那一次。回调保证有效且不修改容器。',
    signature:'std::size_t visit(const std::vector<int>& a, const std::function<bool(int)>& fn)',
    body:'std::size_t n = 0;\nfor (int x : a) {\n    ++n;\n    if (!fn(x)) break;\n}\nreturn n;',
    tests:'int sum = 0;\nauto add = [&](int x) { sum += x; return x > 0; };\nassert(visit({}, add) == 0);\nassert(visit({1,2,-1,9}, add) == 3 && sum == 2);\nassert(visit({0}, add) == 1);\nassert(visit({1,2}, add) == 2);',
    explain:'先计数再判断回调结果，否则会漏算导致退出的调用。最多遍历 n 个元素，额外空间 O(1)，不计回调内部开销。',
    ask:'如果这是一个热点路径，怎样用函数模板减少类型擦除的开销？'
  },
  {
    course:'pointers',title:'删除单链表中的指定节点',headers:'',
    prompt:'给定无环单链表头指针的引用，从链中摘下所有值为 k 的节点。节点由调用方拥有，不能释放或分配节点。其余节点保持原顺序。',
    support:'struct Node { int value; Node* next; };',
    signature:'void unlinkAll(Node*& head, int k)',
    body:'Node** link = &head;\nwhile (*link) {\n    Node* node = *link;\n    if (node->value == k) *link = node->next;\n    else link = &node->next;\n}',
    tests:'Node c{2,nullptr}, b{1,&c}, a{2,&b};\nNode* p = &a;\nunlinkAll(p,2); assert(p == &b && b.next == nullptr);\nunlinkAll(p,1); assert(p == nullptr);\nunlinkAll(p,0); assert(!p);\na.next = &c; p = &a; unlinkAll(p,2); assert(!p);',
    explain:'link 指向保存当前节点地址的位置，可能是 head 或前一节点的 next。摘除后保持 link 不动，才能处理连续命中。O(n) 时间，O(1) 空间。',
    ask:'如果 next 使用 unique_ptr，怎样转移所有权而不发生重复释放？'
  },
  {
    course:'objects',title:'给图形接口补上多态实现',headers:'memory type_traits',
    prompt:'实现 Rectangle，公开继承 Shape，接收非负宽和高，覆盖 area() const。假设面积可用 int 表示。测试会通过基类指针调用和销毁对象。',
    support:'struct Shape {\n    virtual int area() const = 0;\n    virtual ~Shape() = default;\n};',
    starter:'class Rectangle : public Shape {\npublic:\n    Rectangle(int w, int h);\n    int area() const override;\n};',
    answer:'class Rectangle : public Shape {\n    int width, height;\npublic:\n    Rectangle(int w, int h) : width(w), height(h) {}\n    int area() const override { return width * height; }\n};',
    tests:'static_assert(std::has_virtual_destructor_v<Shape>);\nstd::unique_ptr<Shape> p = std::make_unique<Rectangle>(3,4);\nassert(p->area() == 12);\nconst Rectangle x(0,7); assert(x.area() == 0);\nconst Shape& ref = x; assert(ref.area() == 0);',
    explain:'覆盖函数要与基类的 const 限定一致。override 能在编译期发现签名错误。基类的虚析构保证多态删除正确，面积计算为 O(1)。',
    ask:'如果取消 area 后面的 const，为什么派生类仍可能是抽象类？'
  },
  {
    course:'memory',title:'移交任务所有权',headers:'memory vector utility cstddef',
    prompt:'从存放 unique_ptr<int> 的队列中取走下标 i 对应的任务。保留原槽位并置空。越界或空槽位返回空指针，不能复制任务对象。',
    signature:'std::unique_ptr<int> take(std::vector<std::unique_ptr<int>>& jobs, std::size_t i)',
    body:'if (i >= jobs.size()) return nullptr;\nreturn std::move(jobs[i]);',
    tests:'std::vector<std::unique_ptr<int>> jobs(2);\njobs[1] = std::make_unique<int>(42);\nint* before = jobs[1].get();\nassert(!take(jobs,2)); assert(!take(jobs,0));\nauto p = take(jobs,1);\nassert(p && p.get() == before && *p == 42);\nassert(!jobs[1] && jobs.size() == 2 && !take(jobs,1));',
    explain:'下标表达式是左值，显式移动把所有权转到返回值。被移动的 unique_ptr 为空，原对象地址不变。耗时 O(1)。',
    ask:'为什么不能直接返回 std::unique_ptr<int>(jobs[i].get())？'
  },
  {
    course:'stl',title:'找第一个只出现一次的编号',headers:'unordered_map vector optional cstddef',
    prompt:'返回输入中第一个只出现一次的整数。允许负数，找不到则返回 std::nullopt。期望平均 O(n) 时间。',
    signature:'std::optional<int> firstUnique(const std::vector<int>& a)',
    body:'std::unordered_map<int, std::size_t> count;\nfor (int x : a) ++count[x];\nfor (int x : a) if (count.at(x) == 1) return x;\nreturn std::nullopt;',
    tests:'assert(!firstUnique({}));\nassert(!firstUnique({3,3}));\nassert(firstUnique({7,5,7,2}) == 5);\nassert(firstUnique({-1,0}) == -1);\nassert(firstUnique({0}) == 0);',
    explain:'先统计频率，再按原始输入顺序查找。遍历哈希表不能保持输入顺序。空间 O(不同值的数量)，极端碰撞时耗时可达 O(n²)。',
    ask:'已知输入只包含 0 到 255，如何去掉哈希开销？'
  },
  {
    course:'templates',title:'写一个可复用的计数算法',headers:'vector list string cstddef',
    prompt:'实现通用 countMatching。遍历半开区间 [first,last)，对每个元素调用一次谓词，返回满足条件的元素数。支持链表和数组，不依赖随机访问。',
    signature:'template<class It, class Pred>\nstd::size_t countMatching(It first, It last, Pred pred)',
    body:'std::size_t count = 0;\nfor (; first != last; ++first) {\n    if (pred(*first)) ++count;\n}\nreturn count;',
    tests:'int a[]{2,3,4};\nauto even = [](int x){return x%2 == 0;};\nassert(countMatching(a,a+3,even) == 2);\nassert(countMatching(a,a,even) == 0);\nstd::list<std::string> s{"a","","b"};\nassert(countMatching(s.begin(),s.end(),[](const auto& x){return x.empty();}) == 1);',
    explain:'依次递增迭代器即可完成，时间 O(n)，额外空间 O(1)。用 last-first 或 first[i] 会把要求提高到随机访问迭代器。',
    ask:'为什么把谓词写成模板参数后可以接收捕获了局部变量的 lambda？'
  },
  {
    course:'exceptions',title:'保证配置更新失败时能回滚',headers:'vector',
    prompt:'将输入向量逐项经 convert 转换后整体替换 out，允许输入与输出是同一对象。convert 遇到负数会抛异常，失败时 out 必须保持原值并将异常传给调用方。',
    support:'int convert(int x) {\n    if (x < 0) throw std::invalid_argument("negative");\n    return x / 2;\n}',
    signature:'void update(std::vector<int>& out, const std::vector<int>& in)',
    body:'std::vector<int> next;\nnext.reserve(in.size());\nfor (int x : in) next.push_back(convert(x));\nout.swap(next);',
    tests:'std::vector<int> a{9,8};\ntry { update(a,{2,-1,4}); assert(false); } catch (const std::invalid_argument&) {}\nassert((a == std::vector<int>{9,8}));\nupdate(a,a); assert((a == std::vector<int>{4,4}));\nupdate(a,{}); assert(a.empty());',
    explain:'在独立临时容器上完成所有可能失败的工作，成功后用默认分配器下不抛异常的 swap 提交。失败时 RAII 回收临时结果。时间 O(n)，额外空间 O(n)。',
    ask:'如果 convert 还向文件追加日志，容器回滚能否撤销这些副作用？'
  },
  {
    course:'modern',title:'严格解析端口号',headers:'string_view optional charconv system_error',
    prompt:'从十进制字符串读取 1 到 65535 的端口号，只接受 ASCII 数字，可有前导零。空白、符号、尾随字符、超出范围均返回空 optional。用 C++17 的 from_chars 实现。',
    signature:'std::optional<unsigned long> port(std::string_view s)',
    body:'if (s.empty()) return std::nullopt;\nunsigned long n = 0;\nauto end = s.data() + s.size();\nauto [p, ec] = std::from_chars(s.data(), end, n);\nif (ec != std::errc{} || p != end || n == 0 || n > 65535)\n    return std::nullopt;\nreturn n;',
    tests:'assert(port("0080") == 80 && port("65535") == 65535);\nassert(!port("") && !port("0") && !port("65536"));\nassert(!port("+1") && !port("-1") && !port(" 80"));\nassert(!port("80x") && !port("999999999999999999999999999"));',
    explain:'错误码检测无匹配及溢出，结束指针检测尾部垃圾，最后检查业务范围。from_chars 不需要以零结尾的输入，O(n) 时间，O(1) 额外空间。',
    ask:'若只检查 ec，为什么 80abc 会被误判为合法端口？'
  },
  {
    course:'concurrency',title:'给库存操作加锁',headers:'mutex thread vector atomic',
    prompt:'实现 Stock。初始库存为非负整数。每次 buy() 有库存才减一并返回 true，否则返回 false。left() const 可并发读取。检查和扣减必须作为一个整体。',
    starter:'class Stock {\npublic:\n    explicit Stock(int n);\n    bool buy();\n    int left() const;\n};',
    answer:'class Stock {\n    mutable std::mutex mu;\n    int n;\npublic:\n    explicit Stock(int n) : n(n) {}\n    bool buy() {\n        std::lock_guard<std::mutex> lock(mu);\n        if (n == 0) return false;\n        --n;\n        return true;\n    }\n    int left() const {\n        std::lock_guard<std::mutex> lock(mu);\n        return n;\n    }\n};',
    tests:'Stock empty(0); assert(!empty.buy());\nStock one(1); assert(one.buy() && !one.buy());\nStock stock(100); std::atomic<int> sold{0};\nstd::vector<std::thread> pool;\nfor (int i=0; i<4; ++i) pool.emplace_back([&]{\n    for (int j=0; j<100; ++j) if (stock.buy()) ++sold;\n});\nfor (auto& t : pool) t.join();\nassert(sold.load() == 100 && stock.left() == 0);',
    explain:'在同一临界区内检查并扣减，读取库存也要同步。lock_guard 在所有返回路径自动释放锁。锁内操作为常数次，等待时间无固定上界。通过测试并不能证明没有竞争。',
    ask:'如果只把 n 改成 atomic<int>，分别执行检查和自减，还会发生超卖吗？'
  }
]
function labCode(lab,solution){
  if(solution)return lab.answer||lab.signature+' {\n'+lab.body.replace(/^/gm,'    ')+'\n}'
  return lab.starter||lab.signature+' {\n    // TODO\n    throw std::logic_error("TODO");\n}'
}
function labFile(lab,solution,draft){
  var includes=('cassert stdexcept iostream '+lab.headers).trim().split(' ').map(function(h){return '#include <'+h+'>'}).join('\n')
  function indent(s){return s.replace(/^/gm,'    ')}
  var work=draft===undefined?labCode(lab,solution):draft
  return '#ifdef NDEBUG\n#undef NDEBUG\n#endif\n'+includes+'\n\n'+(lab.support?lab.support+'\n\n':'')+work+'\n\nint main() {\n'+indent(lab.tests)+'\n    std::cout << "PASS\\n";\n}\n'
}
if(typeof module!=='undefined'&&module.exports)module.exports={labs:CPP_LABS,file:labFile}
