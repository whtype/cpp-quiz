// Each state carries five expected outputs, in operation order.
var GRID_TEMPLATES=(typeof CaseBank!=='undefined'?CaseBank:require('../cases')).build('templates',[
  [1,"基本类型萃取","using T=$;","类型萃取检查类型本身，引用不是它所绑定的对象类型",
    [
      ["int","普通有符号整数",[1,0,1,0,0]],
      ["double","浮点类型也属于算术类型",[0,1,1,0,0]],
      ["int*","指针本身不是算术类型",[0,0,0,1,0]],
      ["int&","引用与被引用类型有区别",[0,0,0,0,1]]
    ],[
      ["is_integral_v<T>","是否为整型"],
      ["is_floating_point_v<T>","是否为浮点型"],
      ["is_arithmetic_v<T>","是否属于算术类型"],
      ["is_pointer_v<T>","是否为普通指针"],
      ["is_reference_v<T>","是否为引用"]
    ]
  ],
  [1,"非类型模板参数","template<int N> struct Buf{\n  array<int,N> a{};\n  int size()const{return N;}\n};^Buf<$> b;","模板实参在编译期求值，array 可以有零个元素",
    [
      ["0","空数组不包含元素",[0,1,0,0,0]],
      ["3","三个整数均值初始化",[3,0,1,1,0]],
      ["2+2","常量表达式结果是四",[4,0,2,0,1]],
      ["sizeof(char)","字符大小为一个字节",[1,0,0,1,0]]
    ],[
      ["b.size()","实例记录的长度"],
      ["b.a.empty()","是否为空数组"],
      ["b.size()/2","整数折半"],
      ["distance(b.a.begin(),b.a.end())%2","检查长度的奇偶性"],
      ["is_same_v<decltype(b),Buf<4>>","是否与长度四为同一特化"]
    ]
  ],
  [1,"函数模板按值推导","template<class T> int tag(T){\n  if constexpr(is_pointer_v<T>) return 1;\n  if constexpr(is_integral_v<T>) return 2;\n  return 3;\n}^const int v=7; int a[2]{};\nint k=tag($);","按值推导去除顶层常量性，数组参数退化为指针",
    [
      ["v","推导为 int",[2,0,1,0,0]],
      ["a","推导为 int 指针",[1,1,0,0,0]],
      ["1.0","推导为 double",[3,0,0,1,1]],
      ["\"a\"","字符串字面量退化为常量字符指针",[1,1,0,0,0]]
    ],[
      ["k","分类值"],
      ["k==1","是否是指针分支"],
      ["k==2","是否是整数分支"],
      ["k==3","是否进入其他分支"],
      ["k==tag(nullptr)","与空指针字面量的类型分类比较，nullptr_t 本身不是普通指针"]
    ]
  ],
  [2,"去除限定符","using T=$;","移除引用和移除顶层 const 的顺序会影响结果，decay 同时处理退化",
    [
      ["const int&","对只读整数的左值引用",[0,1,1,0,1]],
      ["int&&","对普通整数的右值引用",[0,1,0,0,1]],
      ["const int","带顶层限定的整数",[1,0,1,1,1]],
      ["const int*","常量性在指向的对象上",[0,0,0,0,0]]
    ],[
      ["is_const_v<T>","原类型顶层 const"],
      ["is_reference_v<T>","原类型是否为引用"],
      ["is_const_v<remove_reference_t<T>>","去引用后检查 const"],
      ["is_same_v<remove_const_t<T>,int>","只去 const 能否得到 int"],
      ["is_same_v<decay_t<T>,int>","退化后能否得到 int"]
    ]
  ],
  [2,"转发引用推导","template<class T> int probe(T&& x){\n  return #;\n}^int a=1; const int b=2;\ncout<<probe($);","转发引用遇左值时 T 推导为左值引用，具名参数表达式自身始终是左值",
    [
      ["a","普通左值传入",[1,0,1,0,1]],
      ["move(a)","普通将亡值传入",[0,1,1,0,0]],
      ["b","只读左值传入",[1,0,1,1,1]],
      ["move(b)","只读将亡值传入",[0,1,1,1,0]]
    ],[
      ["is_lvalue_reference_v<T>","检查 T 本身"],
      ["is_rvalue_reference_v<decltype(x)>","检查声明的形参类型"],
      ["is_lvalue_reference_v<decltype((x))>","检查具名表达式"],
      ["is_const_v<remove_reference_t<T>>","检查底层常量性"],
      ["is_lvalue_reference_v<decltype(forward<T>(x))>","完美转发后是否为左值"]
    ]
  ],
  [2,"参数包折叠","template<class... T> int f(T... x){\n  return #;\n}^cout << f($);","sizeof... 统计参数数量，二元折叠的初始值也决定空包时的结果",
    [
      ["1,2,3","三个正数",[3,6,6,1,1]],
      ["0,4","零使乘积归零",[2,4,0,0,1]],
      ["-1,2","含一个负数",[2,1,-2,0,1]],
      ["5","只有一个参数",[1,5,5,1,0]]
    ],[
      ["sizeof...(T)","类型包长度"],
      ["(0 + ... + x)","从零开始求和"],
      ["(1 * ... * x)","从一开始求积"],
      ["((x>0) && ...)","是否全部为正"],
      ["((x%2==0) || ...)","是否至少有一个偶数"]
    ]
  ],
  [2,"类模板偏特化","template<class T> struct K{enum{v=1};};\ntemplate<class T> struct K<T*>{enum{v=2};};\ntemplate<> struct K<int*>{enum{v=3};};\ntemplate<class T> struct K<const T*>{enum{v=4};};^using U=$;","int* 有全特化，指向只读对象的指针匹配更专门的偏特化，其余普通指针匹配 T* 版本",
    [
      ["int","加一层指针才命中全特化",[1,3,1,3,1]],
      ["const int*","指向只读整数，移除指针后保留 const",[4,2,1,3,1]],
      ["int*","当前类型命中全特化",[3,2,1,3,1]],
      ["int**","去掉外层指针后命中全特化",[2,2,3,2,1]]
    ],[
      ["K<U>::v","原类型"],
      ["K<U*>::v","再加一层指针"],
      ["K<remove_pointer_t<U>>::v","去掉一层指针"],
      ["K<remove_const_t<remove_pointer_t<U>>*>::v","先去一层指针和顶层常量性，再添加指针"],
      ["K<remove_pointer_t<U>* const>::v","指针本身为 const，不匹配普通指针偏特化"]
    ]
  ],
  [3,"数组退化与维数","using T=$;","extent 查询指定维度长度，不存在的维度为零，decay 只把最外层数组转换成指针",
    [
      ["int[3]","一维数组退化为整数指针",[1,3,0,1,1]],
      ["int[2][4]","二维数组退化为指向整行的指针",[2,2,4,1,0]],
      ["int*","本身已是指针",[0,0,0,0,1]],
      ["int(&)[5]","引用本身不是数组，退化先移除引用",[0,0,0,1,1]]
    ],[
      ["rank_v<T>","原始维数"],
      ["extent_v<T,0>","第一维长度"],
      ["extent_v<T,1>","第二维长度"],
      ["is_array_v<remove_reference_t<T>>","只移除引用后是否为数组"],
      ["is_same_v<decay_t<T>,int*>","是否恰为整数指针"]
    ]
  ]
])
if(typeof module!=='undefined' && module.exports)module.exports=GRID_TEMPLATES
