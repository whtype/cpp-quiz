/* Shared by the mini-program and the browser preview. No platform dependencies. */
(function (root) {
  // Chapters can overlap: an array/pointer question belongs to both lessons.
  // Match the prompt and code only; explanations often mention unrelated chapters.
  var COURSES = [
    {key:'',label:'全部章节'},
    {key:'basics',label:'基础语法',re:/变量|常量|运算符|数据类型|整型|整数|浮点|布尔|循环|条件语句|作用域|类型转换|\b(?:if|switch|while|for|bool|int|double|float)\b/},
    {key:'arrays',label:'数组',re:/数组|\barray\b|\b(?:int|char|double|float|long|short|bool)\s+(?:\(\s*\*\s*\w+\s*\)|\w+)\s*\[/i},
    {key:'strings',label:'字符串',re:/字符串|字符数组|\b(?:string|string_view|strlen|strcpy|strcmp|getline)\b/i},
    {key:'functions',label:'函数',re:/函数|参数|重载|递归|\b(?:inline|constexpr|lambda)\b/},
    {key:'pointers',label:'指针与引用',re:/指针|引用|\b(?:nullptr|NULL|const_cast|reinterpret_cast)\b/},
    {key:'objects',label:'类与面向对象',re:/构造|析构|继承|多态|虚函数|虚表|成员|友元|封装|抽象类|基类|派生类|\b(?:class|struct|virtual|override|friend|this)\b/},
    {key:'memory',label:'内存与资源管理',re:/内存|生命周期|资源管理|所有权|智能指针|深拷贝|浅拷贝|\b(?:RAII|new|delete|unique_ptr|shared_ptr|weak_ptr|malloc|free)\b/},
    {key:'stl',label:'STL 容器与算法',re:/容器|迭代器|\b(?:STL|vector|map|set|deque|list|unordered_map|unordered_set|priority_queue|stack|queue|sort|lower_bound|upper_bound|accumulate)\b/i},
    {key:'templates',label:'模板与泛型',re:/模板|泛型|类型推导|类型萃取|完美转发|\b(?:template|SFINAE|decltype|concept|concepts)\b/},
    {key:'exceptions',label:'异常处理',re:/异常(?:安全|传播|处理|栈|保证)|抛出?异常|捕获异常|异常由|\b(?:try|catch|throw|noexcept|exception|terminate)\b/i},
    {key:'modern',label:'现代 C++',re:/C\+\+\s*(?:11|14|17|20|23)|移动语义|右值|结构化绑定|协程|\b(?:auto|constexpr|nullptr|lambda|optional|variant|concept|string_view|std::move|std::forward)\b/},
    {key:'concurrency',label:'多线程',re:/线程|并发|原子|互斥|死锁|数据竞争|\b(?:thread|mutex|atomic|lock_guard|unique_lock|condition_variable|future|async|memory_order\w*)\b/}
  ]
  var PRACTICE_COURSES = COURSES.concat([
    {key:'trace',label:'读代码猜输出'},
    {key:'algorithms',label:'数据结构与算法',re:/算法|排序|二叉树|链表|动态规划/},
    {key:'systems',label:'操作系统',re:/进程|系统调用|虚拟内存|Linux/},
    {key:'network',label:'网络与数据库',re:/网络|TCP|HTTP|UDP|数据库|SQL/},
    {key:'engineering',label:'编译与工程',re:/编译|链接|调试|测试|设计模式/}
  ])
  // Stable IDs for the original bank. A question may teach more than one lesson.
  // Only unclassified imports fall back to prompt/code keyword matching.
  var lessons = Object.create(null)
  function assign(prefix, rules) {
    var width = prefix.length === 1 ? 2 : 3
    Object.keys(rules).forEach(function(course) {
      rules[course].split(' ').forEach(function(range) {
        var ends = range.split('-')
        for (var i = +ends[0]; i <= +(ends[1] || ends[0]); i++) {
          var id = prefix + ('000' + i).slice(-Math.max(width, String(i).length))
          if (!lessons[id]) lessons[id] = []
          lessons[id].push(course)
        }
      })
    })
  }
  assign('s', {
    basics:'3 11-12 18 27 32-34 43 59 62 76 78 81 84 99 104 107-109 115 136-140 148',
    arrays:'1 52 72 100 105-106 116-117 169 184', strings:'21 74 98 106 157 185',
    functions:'14 19 43-47 59 73 81-82 97 100 104-105 112 118 120-122 143 147 198-200',
    pointers:'1-4 12 26 28-29 61 66 72-74 97 100 102-103 105 111-112 117-118 124 136',
    objects:'6-7 15-16 22-26 29 37-45 67-69 71 79 83 101 113-114 123-132 135 141-147 150',
    memory:'5-6 10 29 55-56 70 77 97 110-111 131-133 140 165-169',
    stl:'8-9 20 48-54 80 85-87 149 151-156 158-164 184 190-194',
    templates:'17 57-58 60 65 88-90 170-175 189 195-197',
    exceptions:'30-31 75 93 134 176-177',
    modern:'13 34 46 58-69 74 76 78 82 84 88-93 96 138 159 175 184-190 195-197 199-200',
    concurrency:'133', engineering:'35-36 94-95 119 170 178-183'
  })
  assign('i', {
    basics:'3 9 14 81 89 116-123 175-177 186', arrays:'1 5 94 113 133 192', strings:'144 178',
    functions:'12 22 122 128 132 144 191', pointers:'5 10 18 130 176 191',
    objects:'2-4 17-19 82 84 98-109 130-131 142-143 147-148',
    memory:'1-3 10-11 15 21 75-76 90 99 110-116 141 149-150 184 191 199',
    stl:'13 20 23 88 145 197', templates:'147', exceptions:'184-185',
    modern:'11-12 77 83 87-88 128-129 131-132 146 152 175 192',
    concurrency:'6 8 34-35 78 83 129 135-138 141 187-188 198',
    systems:'6 25-33 36-39 151-163', network:'7 24 40-69 80 164-173 179',
    engineering:'16 70-74 76 79 85-86 91-97 123-127 130 134 139-140 150 174 180-183 189-190 193-196 199-200'
  })
  assign('a', {
    algorithms:'1-200', stl:'18',
    arrays:'16 22 51-52 59 72-73 84-85 131 136-138 140 153 171 196 199',
    strings:'17 47 56 89-90 141-142 152 172-174 191'
  })
  assign('mi', {
    modern:'1-50', objects:'7 9-11 20 23-27 46 48-49', memory:'1-2 11 18 23-24 27 36 43-44 48',
    pointers:'3-4 18 28 40-41', strings:'12 35 46', functions:'3 8 13 15 17-19 21 35 41 46',
    exceptions:'22 24 31 49', templates:'13 16-17 28-30 34 39-40 45 47 50', engineering:'37', stl:'22 42 50'
  })
  assign('si', {concurrency:'1-20 43 46-47',exceptions:'17',systems:'21-30',network:'31-40 42-45',engineering:'24-25 29 41 46-50'})
  assign('ai', {
    algorithms:'1-31',engineering:'32-50',arrays:'1-2 6 8-10 12 22 27 30-31',strings:'11 23 35 42',
    stl:'1-7 20 29 43 47',memory:'34-36 49',functions:'35 37 49',concurrency:'38 48-49',exceptions:'42 44'
  })
  // The ten sets use stable IDs base001..200, followed by the integrated exercise.
  // Group legacy questions by ID too, so filtering never needs the question bodies.
  var BASIC_UNITS = [
    ['init','声明与初始化','s12'],
    ['types','类型与字面量','s34 s84 s108 s138 i119 i177'],
    ['math','算术与类型转换','s18 s27 s109 s115 s148 i120 i121 run101 run102'],
    ['logic','比较与逻辑','run103'],
    ['branch','条件分支','run105'],
    ['loops','循环与跳转','s62'],
    ['scope','作用域与常量','s11 s59 s78 s104 s136 s137 i09 i123'],
    ['bits','位运算','s107 run104'],
    ['io','输入与输出',''],
    ['debug','排错与边界','s81 s99 i89 i117 i122 i175'],
    ['layout','补充 · 存储与类型细节','s03 s32 s33 s43 s76 s139 s140 i03 i14 i81 i116 i118 i176 i186']
  ]
  var basicMap = Object.create(null)
  BASIC_UNITS.forEach(function(unit,i){
    if(unit[2])unit[2].split(' ').forEach(function(id){basicMap[id]=unit[0]})
    if(i<10)for(var j=1;j<=20;j++)basicMap['base'+('00'+(20*i+j)).slice(-3)]=unit[0]
  })
  basicMap.base201='debug'
  var CASE_UNITS = {
    arrays: [["init","初始化与下标"],["edit","原地修改"],["count","遍历与计数"],["matrix","二维数组行列"],["bounds","二分查找边界"],["prefix","区间前缀和"],["diff","相邻元素差分"],["compact","双指针压缩"]],
    strings: [["build","构造与长度"],["edit","编辑与拼接"],["chars","字符分类"],["substr","子串边界"],["find","查找与哨兵"],["input","按行与按词读取"],["view","非拥有视图"],["parse","数字前缀解析"]],
    functions: [["args","值传递与引用传递"],["defaults","默认实参与费用计算"],["return","提前返回"],["overload","重载选择"],["ref","函数返回引用"],["static","静态局部状态"],["recursion","递归分解"],["callback","函数指针与组合"]],
    pointers: [["address","解引用与地址"],["offset","指针算术"],["null","空指针保护"],["increment","自增优先级"],["double","二级指针"],["ref","引用与副本"],["const","指针的常量限定"],["rows","数组指针与行步长"]],
    objects: [["members","聚合与成员初值"],["state","封装与状态更新"],["constructor","构造函数重载"],["virtual","虚函数与静态绑定"],["const","常量成员重载"],["static","静态成员共享"],["order","成员初始化顺序"],["rtti","动态类型检查"]],
    memory: [["unique","独占所有权转移"],["shared","共享引用计数"],["weak","弱引用观察"],["deleter","自定义删除器"],["lifetime","作用域与资源计数"],["copy","深拷贝与共享"],["buffer","动态数组与初始化"],["alias","别名构造与控制块"]],
    stl: [["vector","大小与容量"],["deque","双端队列"],["map","映射插入语义"],["multiset","有序多重集合"],["remove","逻辑删除与物理删除"],["unique","相邻去重"],["heap","优先队列"],["erase","迭代器返回值"]],
    templates: [["traits","基本类型萃取"],["nontype","非类型模板参数"],["deduce","函数模板按值推导"],["qualifiers","去除限定符"],["forward","转发引用推导"],["fold","参数包折叠"],["specialize","类模板偏特化"],["extent","数组退化与维数"]],
    exceptions: [["match","异常类型匹配"],["flow","控制流中断"],["bounds","容器边界"],["hierarchy","标准异常层次"],["rethrow","重新抛出"],["rollback","回滚与提交"],["noexcept","无抛出表达式"],["unwind","栈展开与逆序析构"]],
    modern: [["optional","可选值状态"],["bindings","结构化绑定"],["lambda","闭包捕获"],["variant","变体类型"],["any","类型擦除与查询"],["move","左值与右值重载"],["tuple","元组与引用包装"],["ownership","移动后的可选对象"]],
    concurrency: [["thread","线程启动与回收"],["atomic","原子读改写"],["mutex","互斥锁管理"],["cas","比较交换"],["deferred","延迟执行"],["future","承诺与共享结果"],["counter","多线程原子累加"],["errors","异步异常传递"]]
  }
  var allUnits = Object.create(null)
  allUnits.basics=BASIC_UNITS
  Object.keys(CASE_UNITS).forEach(function(course){
    allUnits[course]=CASE_UNITS[course].concat([['general','综合练习与面试']])
  })
  function units(course){return allUnits[course]||[]}
  function studyUnit(course,value){
    return units(course).some(function(u){return u[0]===value})?value:''
  }
  function unitOf(id,course){
    if(course==='basics')return basicMap[id]
    var match=/^(read|pick|fill)([a-z]+)([0-9]{3})$/.exec(id)
    var group=match&&match[2]===course&&CASE_UNITS[course]&&CASE_UNITS[course][Math.floor((Number(match[3])-1)/20)]
    return group?group[0]:'general'
  }
  function isOutput(id){
    if(/^(run|read[a-z]+)\d+$/.test(id))return true
    if(!basicMap[id]||id.slice(0,4)!=='base')return false
    return (Number(id.slice(4))-1)%20<12
  }
  function belongs(q, course) {
    if (course.key === 'trace') return isOutput(q.id)
    if (q.course) return q.course === course.key
    if (lessons[q.id]) return lessons[q.id].indexOf(course.key) >= 0
    return course.re.test((q.q || '') + ' ' + (q.code || ''))
  }
  function courseLabel(key) {
    var course = PRACTICE_COURSES.filter(function(c) { return c.key === (key || '') })[0]
    return course ? course.label : '未知章节'
  }
  function studyRound(pool, count, attempts) {
    return pool.slice().sort(function(a,b) {
      return (attempts[a.id] || 0) - (attempts[b.id] || 0)
    }).slice(0,count || pool.length)
  }
  var TOPICS = [
    { key: 'lifetime', name: '内存与对象', hint: '指针、RAII、生命周期', re: /指针|引用|内存|构造|析构|生命周期|RAII|new |delete|拷贝|移动|虚函数|多态|继承|对象/ },
    { key: 'stl', name: 'STL 容器', hint: '容器、迭代器、失效规则', re: /STL|vector|map|set|deque|list|迭代器|容器|unordered|priority_queue|emplace/ },
    { key: 'modern', name: '现代 C++', hint: 'C++11 至 C++20', re: /C\+\+(11|14|17|20)|constexpr|nullptr|auto\b|lambda|optional|variant|concept|协程|string_view/ },
    { key: 'templates', name: '模板与类型', hint: '推导、转发、泛型约束', re: /模板|template|推导|SFINAE|decltype|转发|类型萃取|concept/ },
    { key: 'concurrency', name: '并发编程', hint: '线程、同步、内存模型', re: /并发|线程|原子|锁|竞争|atomic|mutex|condition_variable|memory_order|happens.before/ },
    { key: 'network', name: '计算机网络', hint: 'TCP、I/O、多路复用', re: /TCP|UDP|HTTP|socket|epoll|网络|粘包|握手|挥手|拥塞|select\b|poll\b|字节序/ },
    { key: 'linux', name: '操作系统', hint: '进程、虚存、Linux', re: /进程|虚拟内存|页表|缺页|Linux|fork|mmap|系统调用|信号|文件描述符|调度/ },
    { key: 'algorithms', name: '算法手写', hint: '复杂度、边界、解题思路', re: /算法|复杂度|二分|排序|链表|动态规划|滑动窗口|双指针|二叉|图论|BFS|DFS/ },
    { key: 'engineering', name: '工程与调试', hint: '定位问题、测试、项目表达', re: /调试|测试|性能|编译|链接|异常|接口|工程|设计模式|日志|gdb|sanitizer|ODR|CMake/ }
  ]
  var STAGES = [
    { key: 0, name: '全部阶段', desc: '按薄弱知识点自由练习' },
    { key: 1, name: '基础起步', desc: '说清语法与容器，先建立正确的对象和内存模型' },
    { key: 2, name: '能力进阶', desc: '解释原理与边界，把并发、网络和算法串起来' },
    { key: 3, name: '面试冲刺', desc: '推理代码、分析取舍，再口述追问与项目实践' }
  ]
  var TRACKS = [
    { key: '', name: '通用校招', desc: '先补通识，再选择岗位专项', topics: [] },
    { key: 'backend', name: '后台服务', desc: '并发 / 网络 / Linux / 性能', topics: ['concurrency','network','linux','engineering','algorithms'] },
    { key: 'client', name: '客户端基础', desc: '对象 / STL / 现代 C++ / 工程', topics: ['lifetime','stl','modern','templates','engineering','algorithms'] }
  ]
  function describe(q) {
    var tags = (q.tags || []).slice()
    var text = (q.q || '') + ' ' + (q.code || '')
    var aliases = {move:'lifetime',raii:'lifetime',references:'lifetime',oop:'lifetime',types:'templates',lambda:'modern',constexpr:'modern',performance:'engineering',exceptions:'engineering',linkage:'engineering'}
    tags.slice().forEach(function(tag) { if (aliases[tag] && tags.indexOf(aliases[tag]) < 0) tags.push(aliases[tag]) })
    // Legacy questions receive transparent keyword-based topic hints, not invented provenance.
    if (!TOPICS.some(function(t) { return tags.indexOf(t.key) >= 0 })) {
      TOPICS.forEach(function (t) { if (t.re.test(text)) tags.push(t.key) })
      if (q.cat === 'algo' && tags.indexOf('algorithms') < 0) tags.push('algorithms')
      if (q.cat === 'modern' && tags.indexOf('modern') < 0) tags.push('modern')
      if (!tags.length) tags.push(q.cat === 'interview' ? 'engineering' : 'lifetime')
    }
    if (q.cat === 'modern' && tags.indexOf('modern') < 0) tags.push('modern')
    if (q.cat === 'algo' && tags.indexOf('algorithms') < 0) tags.push('algorithms')
    return { tags: tags, labels: TOPICS.filter(function (t) { return tags.indexOf(t.key) >= 0 }).map(function (t) { return t.name }), source: q.source || '原有练习 · 未标注原始出处' }
  }
  function filters(f) {
    f = f || {}
    var level = Number(f.level) || 0
    return { unit: studyUnit(f.course,f.unit), level: level >= 1 && level <= 3 && Math.floor(level) === level ? level : 0, course: f.course || '', track: f.track || '', topic: f.topic || '', search: String(f.search || '').trim().slice(0,100) }
  }
  function key(f) { var x = filters(f); return [x.level,x.track,x.topic,x.search,x.course].join('|') + (x.unit?'|'+x.unit:'') }
  function select(list, input) {
    var f = filters(input)
    var track = TRACKS.filter(function (t) { return t.key === f.track })[0]
    var course = PRACTICE_COURSES.filter(function(c) { return c.key === f.course })[0]
    if (!track || !course) return []
    var needle = f.search.toLowerCase()
    return list.filter(function (q) {
      if (f.level && q.level !== f.level) return false
      if (course.key && !belongs(q,course)) return false
      if (f.unit && unitOf(q.id,f.course)!==f.unit) return false
      if (!f.topic && !track.topics.length && !needle) return true
      var d = describe(q)
      if (f.topic && d.tags.indexOf(f.topic) < 0) return false
      if (track.topics.length && !track.topics.some(function (t) { return d.tags.indexOf(t) >= 0 })) return false
      return !needle || [q.q,q.code,d.labels.join(' '),d.tags.join(' ')].join(' ').toLowerCase().indexOf(needle) >= 0
    })
  }
  function shuffle(list) {
    var a = list.slice()
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t
    }
    return a
  }
  function exam(list, n) {
    var buckets = {}, seen = {}, out = []
    shuffle(list).forEach(function (q) {
      if (seen[q.id]) return
      seen[q.id] = true
      if (!buckets[q.cat]) buckets[q.cat] = []
      buckets[q.cat].push(q)
    })
    var keys = Object.keys(buckets)
    while (out.length < n && keys.length) {
      keys.forEach(function (k) { if (out.length < n && buckets[k].length) out.push(buckets[k].pop()) })
      keys = keys.filter(function (k) { return buckets[k].length })
    }
    return shuffle(out)
  }
  function query(f) {
    var x = filters(f)
    return '&level=' + x.level + '&track=' + encodeURIComponent(x.track) + '&topic=' + encodeURIComponent(x.topic) + '&search=' + encodeURIComponent(x.search) + '&course=' + encodeURIComponent(x.course) + (x.unit?'&unit='+encodeURIComponent(x.unit):'')
  }
  var api = { BASIC_UNITS: BASIC_UNITS, studyUnit: studyUnit, units: units, unitOf: unitOf, PRACTICE_COURSES: PRACTICE_COURSES, studyRound: studyRound, COURSES: COURSES, courseLabel: courseLabel, TOPICS: TOPICS, STAGES: STAGES, TRACKS: TRACKS, describe: describe, filters: filters, key: key, select: select, exam: exam, query: query }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.CppLearning = api
  if (typeof window !== 'undefined') window.CppLearning = api
})(this)
