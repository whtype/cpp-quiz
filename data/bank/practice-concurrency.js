// Each state carries five expected outputs, in operation order.
var GRID_CONCURRENCY=(typeof CaseBank!=='undefined'?CaseBank:require('../cases')).build('concurrency',[
  [1,"线程启动与回收","int x=0;\nthread t;\n$","join 等待线程结束，完成后线程对象不再关联执行线程，读取 x 安全",
    [
      ["t=thread([&]{x=5;}); t.join();","线程通过引用写回五",[5,0,1,1,0]],
      ["t=thread([x]() mutable {++x;}); t.join();","修改闭包内的副本",[0,0,0,0,1]],
      ["t=thread([](int& n){n+=3;},ref(x)); t.join();","ref 保留对 x 的引用",[3,0,1,1,0]],
      ["t=thread([&]{--x;}); thread u=move(t); u.join();","线程所有权转给 u 并由它回收",[-1,0,0,1,0]]
    ],[
      ["x","主线程最终读取"],
      ["t.joinable()","原对象是否仍可 join"],
      ["x>0","是否写入正数"],
      ["t.get_id()==thread::id{} && x!=0","回收后判断线程标识为空且写入了非零值"],
      ["x==0","外部值是否未变"]
    ]
  ],
  [1,"原子读改写","atomic<int> a{6};\nint r=$;","fetch 系列和 exchange 返回操作前的值，前置递增则返回新值",
    [
      ["a.fetch_add(3)","加三后变成九",[6,9,3,0,1]],
      ["a.exchange(1)","将六替换为一",[6,1,-5,0,1]],
      ["++a","前置递增先改为七",[7,7,0,1,0]],
      ["a--","后置递减保留原值",[6,5,-1,0,1]]
    ],[
      ["r","操作返回值"],
      ["a.load()","操作后值"],
      ["a.load()-r","新值与返回值之差"],
      ["a.load()==r","两者是否相等"],
      ["r==6","是否返回初值"]
    ]
  ],
  [1,"互斥锁管理","mutex m;\nunique_lock<mutex> a(m,defer_lock),b;\n$","unique_lock 可仅关联互斥量而不持锁，移动会转移其管理状态",
    [
      ["a.lock();","a 持有锁，b 为空",[1,0,1,0,1]],
      ["a.lock(); a.unlock();","解锁后仍然关联互斥量",[0,0,1,0,0]],
      ["a.lock(); b=move(a);","锁的所有权转给 b",[0,1,0,1,1]],
      ["a.swap(b);","转给 b 的只是未上锁的关联",[0,0,0,1,0]]
    ],[
      ["a.owns_lock()","a 是否持锁"],
      ["b.owns_lock()","b 是否持锁"],
      ["a.mutex()==&m","a 是否关联 m"],
      ["b.mutex()==&m","b 是否关联 m"],
      ["bool(a)||bool(b)","是否有管理器持锁"]
    ]
  ],
  [2,"比较交换","atomic<int> a{4};\nint expected=$;\nbool ok=a.compare_exchange_strong(expected,9);","无其他线程操作，强比较交换在不匹配时将实际值写回期望变量",
    [
      ["4","匹配后原子值被替换",[1,9,4,0,5]],
      ["3","不匹配，期望值由三改为四",[0,4,4,1,0]],
      ["a.load()","单线程读回当前值，比较成功",[1,9,4,0,5]],
      ["a.exchange(8)","先将原子值改为八，返回四作为期望值",[0,8,8,1,0]]
    ],[
      ["ok","交换是否成功"],
      ["a.load()","当前原子值"],
      ["expected","比较后的期望值"],
      ["a.load()==expected","两者是否相等"],
      ["a.load()-expected","计算差值"]
    ]
  ],
  [2,"延迟执行","int n=0;\nauto f=async(launch::deferred,[&]{return ++n;});\nint r=0;\n$","明确使用 deferred，首次非定时等待或取值才在等待线程中执行，get 消耗普通 future",
    [
      ["f.wait();","触发执行，状态仍可取",[1,0,1,1,0]],
      ["r=f.get();","执行一次并取走结果",[1,1,0,2,1]],
      ["f.wait(); f.wait();","重复等待不会重复执行任务",[1,0,1,1,0]],
      ["auto s=f.share();","转交给共享状态，还没有等待",[0,0,0,0,1]]
    ],[
      ["n","实际执行次数"],
      ["r","已取回的结果"],
      ["f.valid()","原 future 是否仍关联状态"],
      ["n+r","执行计数与返回值之和"],
      ["n==r","是否相等"]
    ]
  ],
  [2,"承诺与共享结果","promise<int> p;\nauto f=p.get_future();\np.set_value(6);\nint x=0,y=0;\n$","普通 future 取值一次后失效，shared_future 可以重复读取同一结果",
    [
      ["f.wait();","只等待完成，不取值",[0,0,1,0,1]],
      ["x=f.get();","只写入 x",[6,0,0,6,0]],
      ["auto s=f.share(); x=s.get(); y=s.get();","同一共享结果读取两次",[6,6,0,12,1]],
      ["auto t=move(f); y=t.get();","状态移给 t 再写入 y",[0,6,0,6,0]]
    ],[
      ["x","第一次记录"],
      ["y","第二次记录"],
      ["f.valid()","原句柄是否有效"],
      ["x+y","两次记录的和"],
      ["x==y","记录是否相同"]
    ]
  ],
  [2,"多线程原子累加","atomic<int> x{0};\nauto work=[&](int n){\n  for(int i=0;i<n;++i) x.fetch_add(1,memory_order_relaxed);\n};\n$\na.join(); b.join();\nint total=x.load();","每次 fetch_add 都是原子读改写，两次 join 完成后再读取，结果不依赖执行顺序",
    [
      ["thread a(work,2),b(work,3);","两个线程分别加二和三",[5,1,1,5,2]],
      ["thread a(work,0),b(work,4);","首个线程没有增加计数",[4,0,1,4,2]],
      ["thread a(work,1),b(work,1);","每个线程只加一",[2,0,0,2,1]],
      ["thread a(work,3),b(work,3);","两个线程各完成三次递增",[6,0,1,6,3]]
    ],[
      ["total","最终值"],
      ["total%2","计数的奇偶性"],
      ["total>=4","是否达到四次"],
      ["x.fetch_sub(1,memory_order_relaxed)","回收后减一，返回原值"],
      ["total/2","完整的二元组数量"]
    ]
  ],
  [3,"异步异常传递","promise<int> p;\nauto f=p.get_future();\n$\nint value=-1,kind=0;\ntry{value=f.get();}\ncatch(const logic_error&){kind=1;}\ncatch(const runtime_error&){kind=2;}\ncatch(...){kind=3;}","get 会取出结果或重新抛出存储的异常，普通 future 在取用后失效",
    [
      ["p.set_value(7);","正常提供结果",[7,0,0,1,7]],
      ["p.set_exception(make_exception_ptr(invalid_argument(\"x\")));","参数错误属于逻辑错误",[-1,1,0,0,0]],
      ["p.set_exception(make_exception_ptr(runtime_error(\"x\")));","运行时错误命中第二个处理器",[-1,2,0,0,1]],
      ["p.set_exception(make_exception_ptr(3));","整数异常走兜底分支",[-1,3,0,0,2]]
    ],[
      ["value","接收结果的变量"],
      ["kind","记录的异常分类"],
      ["f.valid()","取值后状态是否有效"],
      ["kind==0","是否正常完成"],
      ["value+kind","结果变量加分类码"]
    ]
  ]
])
if(typeof module!=='undefined' && module.exports)module.exports=GRID_CONCURRENCY
