// Each state carries five expected outputs, in operation order.
var GRID_MEMORY=(typeof CaseBank!=='undefined'?CaseBank:require('../cases')).build('memory',[
  [1,"独占所有权转移","auto a=make_unique<int>(3);\nauto b=make_unique<int>(8);\n$","unique_ptr 通过移动转让所有权，移动源变空，swap 交换所有权",
    [
      ["b=move(a);","原来的八被释放，三移交 b",[0,1,-1,3,1]],
      ["a=move(b);","原来的三被释放，八移交 a",[1,0,8,-1,1]],
      ["a.swap(b);","两个对象交换但都还存在",[1,1,8,3,2]],
      ["a.reset(); b.reset();","两个对象均已销毁",[0,0,-1,-1,0]]
    ],[
      ["bool(a)","a 是否非空"],
      ["bool(b)","b 是否非空"],
      ["a?*a:-1","从 a 安全读取"],
      ["b?*b:-1","从 b 安全读取"],
      ["int(bool(a))+int(bool(b))","仍管理对象的指针数量"]
    ]
  ],
  [1,"共享引用计数","auto a=make_shared<int>(5);\nauto b=a;\nshared_ptr<int> c;\n$","单线程下 use_count 统计同一控制块中的强引用，空指针计数为零",
    [
      ["c=b;","三者共享一个对象",[3,3,3,1,1]],
      ["c=move(b);","b 的份额转给 c",[2,0,2,0,1]],
      ["b.reset();","只剩 a",[1,0,0,0,0]],
      ["c=make_shared<int>(5);","相同数值但拥有独立对象",[2,2,1,1,0]]
    ],[
      ["a.use_count()","a 的强引用数"],
      ["b.use_count()","b 的强引用数"],
      ["c.use_count()","c 的强引用数"],
      ["a.get()==b.get()","a 与 b 是否同址"],
      ["a.get()==c.get()","a 与 c 是否同址"]
    ]
  ],
  [1,"弱引用观察","auto p=make_shared<int>(7);\nweak_ptr<int> w=p;\nshared_ptr<int> q;\n$\nauto hold=w.lock();","weak_ptr 不持有强引用，lock 成功才增加一个强引用",
    [
      ["p.reset();","原对象已释放",[1,0,0,-1,0]],
      ["q=p;","原先两份强引用，再加 hold",[0,3,1,7,3]],
      ["q=move(p);","q 是原对象的唯一持有者，随后锁定",[0,2,1,7,0]],
      ["p=make_shared<int>(9);","p 指向新控制块，旧弱引用不会跟随",[1,0,0,-1,1]]
    ],[
      ["w.expired()","原对象是否过期"],
      ["w.use_count()","原控制块的强引用数"],
      ["bool(hold)","锁定是否成功"],
      ["hold?*hold:-1","安全读取旧对象"],
      ["p.use_count()","当前 p 所属计数"]
    ]
  ],
  [2,"自定义删除器","int freed=0;\nauto drop=[&](int* p){++freed;delete p;};\nunique_ptr<int,decltype(drop)> a(new int(5),drop);\nint* raw=nullptr;\n$\ncout << (#);\ndelete raw;","输出发生在作用域结束前，release 交出裸指针，reset 会调用删除器",
    [
      ["a.reset();","主动释放，删除器被调用一次",[1,0,0,-1,-1]],
      ["raw=a.release();","责任转移到 raw，输出后手动删除",[0,0,1,-1,5]],
      ["a.reset(new int(8));","释放旧对象并接管八",[1,1,0,8,-1]],
      ["raw=a.release(); a.reset(raw); raw=nullptr;","同一对象被交回，没有发生删除",[0,1,0,5,-1]]
    ],[
      ["freed","删除器调用次数"],
      ["bool(a)","智能指针是否持有"],
      ["raw!=nullptr","裸指针是否非空"],
      ["a?*a:-1","智能指针所指值"],
      ["raw?*raw:-1","交出对象的值"]
    ]
  ],
  [2,"作用域与资源计数","struct G{\n  inline static int live=0,dead=0;\n  G(){++live;}\n  ~G(){--live;++dead;}\n};^G a;\n$","每次构造增加存活数，销毁时减少，同时记录累计析构数",
    [
      ["G b;","两个对象都未离开作用域",[2,0,2,1,0]],
      ["{G b,c;}","内层两个对象已离开作用域",[1,2,3,0,1]],
      ["auto p=make_unique<G>(); p.reset();","堆对象通过 reset 提前销毁",[1,1,2,0,1]],
      ["G b[3];","数组三个元素仍存活",[4,0,4,1,0]]
    ],[
      ["G::live","当前存活数量"],
      ["G::dead","已经销毁的数量"],
      ["G::live+G::dead","累计构造数量"],
      ["G::live>1","是否还有其他对象"],
      ["G::dead>0","是否已发生析构"]
    ]
  ],
  [2,"深拷贝与共享","auto a=make_shared<int>(4);\nauto b=a;\n$\n*b+=2;","复制 shared_ptr 会共享对象，使用解引用值构造新对象才会复制整数",
    [
      ["*b=7;","修改共享对象后再加二",[9,9,2,1,18]],
      ["b=make_shared<int>(*a);","b 复制出独立的四",[4,6,1,0,10]],
      ["a=make_shared<int>(8);","a 重新绑定，b 保留原值",[8,6,1,0,14]],
      ["swap(a,b);","二者原本就指向同一对象",[6,6,2,1,12]]
    ],[
      ["*a","通过 a 读"],
      ["*b","通过 b 读"],
      ["a.use_count()","共享份额"],
      ["a==b","存储的指针是否相同"],
      ["*a+*b","按两次读取结果求和"]
    ]
  ],
  [2,"动态数组与初始化","auto a=make_unique<int[]>(4);\n$","make_unique 的数组形式值初始化整型元素，未覆盖位置为零",
    [
      ["a[1]=6;","只修改下标一",[0,6,0,0,6]],
      ["fill_n(a.get(),3,2);","覆盖前三个位置",[2,2,2,0,6]],
      ["iota(a.get(),a.get()+4,1);","依次写入一至四",[1,2,3,4,10]],
      ["a[0]=8; a.reset(new int[4]{});","重新分配值初始化的新数组",[0,0,0,0,0]]
    ],[
      ["a[0]","首项"],
      ["a[1]","第二项"],
      ["a[2]","第三项"],
      ["a[3]","末项"],
      ["accumulate(a.get(),a.get()+4,0)","整个分配区间求和"]
    ]
  ],
  [3,"别名构造与控制块","struct Pair{int a=3,b=8;};\nauto p=make_shared<Pair>();\nshared_ptr<int> q(p,&p->a);\nshared_ptr<int> r;\n$","别名构造共享控制块但可以保存不同地址，空的存储地址也能持有所有权",
    [
      ["r=shared_ptr<int>(p,&p->b);","三份所有权，r 指向第二个成员",[3,3,1,8,0]],
      ["r=q; p.reset();","两份别名都指向首成员",[2,2,1,3,1]],
      ["r=shared_ptr<int>(p,nullptr);","持有控制块但存储指针为空",[3,3,0,-1,0]],
      ["r=make_shared<int>(3);","单独创建相同数值的整数",[2,1,1,3,0]]
    ],[
      ["q.use_count()","原对象的所有权计数"],
      ["r.use_count()","r 对应计数"],
      ["bool(r)","只看存储指针"],
      ["r?*r:-1","安全解引用"],
      ["q==r","按存储地址比较"]
    ]
  ]
])
if(typeof module!=='undefined' && module.exports)module.exports=GRID_MEMORY
