// Each state carries five expected outputs, in operation order.
var GRID_MODERN=(typeof CaseBank!=='undefined'?CaseBank:require('../cases')).build('modern',[
  [1,"可选值状态","optional<int> o=3;\n$","optional 区分没有值和持有零，value_or 在空状态下才返回备用值",
    [
      ["o.reset();","原值被销毁",[0,9,-1,0,0]],
      ["o=0;","零也是有效值",[1,0,0,1,0]],
      ["o.emplace(7);","原位构造七",[1,7,7,0,1]],
      ["o=nullopt; o=3;","先清空再恢复三",[1,3,3,0,0]]
    ],[
      ["o.has_value()","是否有值"],
      ["o.value_or(9)","带默认值读取"],
      ["o?*o:-1","空时使用负一"],
      ["o==0","是否持有零"],
      ["o && *o>5","安全判断大于五"]
    ]
  ],
  [1,"结构化绑定","pair<int,int> p{2,7};\n$\na+=3; ++b;","按值绑定会创建隐藏副本，引用绑定则直接访问原对象",
    [
      ["auto [a,b]=p;","两个修改都发生在副本上",[2,7,5,8,0]],
      ["auto& [a,b]=p;","直接修改原有成员",[5,8,5,8,1]],
      ["auto&& [a,b]=move(p);","绑定到原对象的将亡值，不会构造新 pair",[5,8,5,8,1]],
      ["auto [b,a]=p;","副本中的第二项命名为 a",[2,7,10,3,0]]
    ],[
      ["p.first","原对象第一项"],
      ["p.second","原对象第二项"],
      ["a","名字 a 看到的值"],
      ["b","名字 b 看到的值"],
      ["&a==&p.first","a 是否就是首个成员"]
    ]
  ],
  [1,"闭包捕获","int x=2;\nauto f=$;\nx=5;\nint a=f(),b=f();","值捕获在构造闭包时复制，引用捕获每次读取外部对象，mutable 可更新副本",
    [
      ["[x]{return x;}","两次读取早期快照",[5,2,2,4,1]],
      ["[&x]{return ++x;}","两次递增外部变量",[7,6,7,13,0]],
      ["[x]()mutable{return ++x;}","同一闭包内部连续递增",[5,3,4,7,0]],
      ["[n=x*3]{return n;}","初始化捕获提前算好六",[5,6,6,12,1]]
    ],[
      ["x","外部对象"],
      ["a","第一次返回值"],
      ["b","第二次返回值"],
      ["a+b","两次返回值相加"],
      ["a==b","两次结果是否相同"]
    ]
  ],
  [2,"变体类型","variant<int,string,double> v=$;","variant 的索引从零开始，get_if 请求非活动类型时返回空指针",
    [
      ["4","当前保存整数",[0,1,0,0,4]],
      ["string(\"abc\")","当前保存三个字符",[1,0,1,0,-1]],
      ["2.5","当前保存浮点值",[2,0,0,1,-1]],
      ["0","整数零不会切换成空状态",[0,1,0,0,0]]
    ],[
      ["v.index()","当前备选下标"],
      ["holds_alternative<int>(v)","是否为整数"],
      ["get_if<string>(&v)!=nullptr","能否取得字符串指针"],
      ["holds_alternative<double>(v)","是否为浮点数"],
      ["get_if<int>(&v)?get<int>(v):-1","安全提取整数"]
    ]
  ],
  [2,"类型擦除与查询","any a;\n$","any 保存具体类型，指针形式的 any_cast 不会进行隐式数值转换",
    [
      ["a=7;","存储类型为 int",[1,1,0,0,7]],
      ["a=7.0;","数值相同但类型为 double",[1,0,1,0,-1]],
      ["a=string(\"7\");","文字形式保存数字",[1,0,0,1,-1]],
      ["a=7; a.reset();","对象已清空",[0,0,0,0,-1]]
    ],[
      ["a.has_value()","是否存有对象"],
      ["any_cast<int>(&a)!=nullptr","能否取得整数指针"],
      ["a.type()==typeid(double)","是否保存 double"],
      ["a.type()==typeid(string)","是否保存字符串"],
      ["a.type()==typeid(int)?any_cast<int>(a):-1","检查后读取"]
    ]
  ],
  [2,"左值与右值重载","int use(int&){return 1;}\nint use(const int&){return 2;}\nint use(int&&){return 3;}\nint use(const int&&){return 4;}^int a=1; const int b=2;\nauto&& x=$;","具名右值引用表达式是左值，move 保留 const，forward 按声明类型恢复值类别",
    [
      ["a","普通左值",[1,3,1,0,1]],
      ["b","常量左值",[2,4,2,1,1]],
      ["move(a)","普通将亡值",[1,3,3,0,0]],
      ["move(b)","常量将亡值",[2,4,4,1,0]]
    ],[
      ["use(x)","具名表达式"],
      ["use(move(x))","显式转为将亡值"],
      ["use(forward<decltype(x)>(x))","转发原类别"],
      ["use(as_const(x))==use(x)","具名引用改成只读视角后是否匹配同一重载"],
      ["is_lvalue_reference_v<decltype(x)>","检查声明类型"]
    ]
  ],
  [2,"元组与引用包装","int a=2,b=6;\nauto t=$;\nget<0>(t)+=3; ++get<1>(t);","make_tuple 默认按值保存，遇到 ref 时解包为引用，tie 直接建立引用元组",
    [
      ["make_tuple(a,b)","两个成员都是副本",[2,6,5,7,0]],
      ["tie(a,b)","两个成员都引用外部对象",[5,7,5,7,1]],
      ["make_tuple(ref(a),b)","仅第一项引用外部对象",[5,6,5,7,1]],
      ["tie(b,a)","第一个引用绑定 b，第二个绑定 a",[3,9,9,3,0]]
    ],[
      ["a","外部第一个变量"],
      ["b","外部第二个变量"],
      ["get<0>(t)","元组第一项"],
      ["get<1>(t)","元组第二项"],
      ["&get<0>(t)==&a","第一项是否绑定 a"]
    ]
  ],
  [3,"移动后的可选对象","optional<unique_ptr<int>> a;\na.emplace(make_unique<int>(6));\noptional<unique_ptr<int>> b;\n$","移动 optional 不会清除源的参与状态，内部独占指针被移动后才为空",
    [
      ["b=move(a);","两个 optional 都有值，只有 b 内部持有整数",[1,1,0,1,6]],
      ["a.reset();","销毁内部指针并清空 a",[0,0,0,0,-1]],
      ["a.swap(b);","两个可选对象直接交换参与状态",[0,1,0,1,6]],
      ["b.emplace();","b 持有默认构造的空智能指针",[1,1,1,0,-1]]
    ],[
      ["bool(a)","a 是否有内部对象"],
      ["bool(b)","b 是否有内部对象"],
      ["a && bool(*a)","a 内部是否持有整数"],
      ["b && bool(*b)","b 内部是否持有整数"],
      ["b && *b?**b:-1","双重检查后读取"]
    ]
  ]
])
if(typeof module!=='undefined' && module.exports)module.exports=GRID_MODERN
