// Original C++17 exercises. IDs and option order are persistent progress keys.
var BASICS_4 = (function(){
  function task(n,level,title,code,options,answer,exp){
    var output=(n-1)%20<12 || n===201
    return {id:'base'+('00'+n).slice(-3),cat:'syntax',course:'basics',level:level,type:'single',
      q:output?title+'，输出什么？（C++17，已包含所需头文件）':title,
      code:code,options:options,ans:[answer],exp:exp,source:'原创练习'}
  }
  return [
    task(121,1,"代码块内的同名变量","int n=2;\n{ int n=7; std::cout<<n; }\nstd::cout<<n;",["27","72","22","77"],1,"内层声明暂时遮住外层变量。离开花括号后，名字 n 又指向外层的 2。"),
    task(122,1,"代码块内直接赋值","int x=8;\n{ x=3; }\nstd::cout<<x;",["编译失败","8","0","3"],3,"内层没有重新声明 x，赋值直接修改外层的那个对象，离开代码块不会撤销修改。"),
    task(123,1,"循环索引遮住外层名字","int i=9;\nfor(int i=0;i<2;++i) std::cout<<i;\nstd::cout<<i;",["9","012","019","0192"],2,"for 初始化语句声明的 i 只在循环中有效，结束后再次使用外部的 i。"),
    task(124,1,"每轮新建的局部计数器","for(int i=0;i<3;++i){\n    int count=0;\n    std::cout<<++count;\n}",["123","333","012","111"],3,"每次进入循环体都重新初始化 count。若要跨轮累计，应把它移到循环前面。"),
    task(125,1,"把计数器放在循环外面","int count=0;\nfor(int i=0;i<3;++i){\n    count+=i;\n    std::cout<<count;\n}",["123","333","013","012"],2,"外层 count 保留上次结果，依次加上 0、1、2 后得到 0、1、3。"),
    task(126,1,"保存常量快照","int temp=18;\nconst int snapshot=temp;\ntemp+=3;\nstd::cout<<snapshot;",["18","21","编译失败","3"],0,"const 对象也可以用运行时值初始化。snapshot 保存当时的数值，不随原变量改变。"),
    task(127,1,"只读观察一个可变量","int x=2;\nconst int& view=x;\nx=5;\nstd::cout<<view;",["5","0","2","编译失败"],0,"不能通过 view 写入，但 x 自身仍可修改。只读引用会观察到最新的值。"),
    task(128,2,"静态局部变量跨次保留","for(int i=0;i<3;++i){\n    static int visits;\n    std::cout<<++visits;\n}",["无法确定","111","012","123"],3,"具有静态存储期的整数会零初始化，之后每次进入都使用同一个对象。"),
    task(129,2,"静态变量何时记住起始值","for(int k=2;k<=4;++k){\n    static int first=k;\n    std::cout<<first;\n}",["234","222","444","000"],1,"局部静态变量在首次执行到声明处时用 k 初始化，以后进入不会重新执行这次动态初始化。"),
    task(130,2,"代码块内先用再遮蔽","int rate=3;\n{\n    int cost=rate*2;\n    int rate=7;\n    std::cout<<cost<<rate;\n}",["147","编译失败","67","63"],2,"内层同名声明出现之前，rate 仍指向外层变量。cost 因而先初始化为 6。"),
    task(131,2,"按引用保留常量性","const int value=7;\nauto& r=value;\nstd::cout<<std::is_same_v<decltype(r),const int&>;",["1","7","编译失败","0"],0,"按引用推导时，不能丢掉所绑定对象的 const 限定，r 是对 const int 的引用。"),
    task(132,3,"括号改变类型查询","int value=1;\nstd::cout<<std::is_same_v<decltype((value)),int&>;",["1","无法确定","0","编译失败"],0,"双层括号使 decltype 按左值表达式规则处理，结果为 int&。直接写 decltype(value) 则为 int。"),
    task(133,1,"哪条声明会因为没有给普通局部 const 整数初值而出错？","",["const int x=0;","const int x;","const int x{};","int x;"],1,"局部 const int 必须初始化。空花括号已经提供了零初始化。"),
    task(134,1,"变量 i 只在下面循环头中声明，循环后直接写 std::cout << i; 会怎样？","for(int i=0;i<4;++i) {}",["输出 3","输出随机值","名字不在作用域内，编译失败","输出 4"],2,"for 初始化语句引入的名字作用域随整条循环结束，后面的代码不能直接使用。"),
    task(135,1,"函数内有局部变量 total，想访问同名的全局变量应该怎么写？","",["this.total","std::total","global.total","::total"],3,"前置作用域解析符从全局命名空间查找名字，可绕过同名局部变量的遮蔽。"),
    task(136,1,"为固定的每页条数声明编译期常量，哪项最合适？","",["int& pageSize=20;","constexpr int pageSize=20;","volatile int pageSize=20;","int pageSize=20;"],1,"constexpr 变量要求满足常量表达式初始化条件，能在编译期使用并防止后续赋值。"),
    task(137,2,"这条声明不合法的直接原因是什么？","int readValue();\nconstexpr int v=readValue();",["函数名不能含大写字母","constexpr 只能修饰函数","int 不能作为常量","调用普通函数不能用于这里的常量初始化"],3,"readValue 没有声明为 constexpr，不能在此常量表达式中调用。只要求只读可改用 const。"),
    task(138,2,"在头文件中定义一个被多个翻译单元共享的同一常量对象，C++17 可选哪句？","",["static int limit=64;","inline constexpr int limit=64;","int limit=64;","constexpr int limit=64;"],1,"命名空间作用域的 inline constexpr 变量可以在多个翻译单元中一致定义，并表示同一个对象。"),
    task(139,2,"哪个名字是在声明自己的初始化式中被读取的？","int x=8;\n{ int x=x; }",["外层的 x","全局命名空间中的 x","两个 x 相加","内层尚未初始化的 x"],3,"内层名字在初始化式之前已生效，读取自身未初始化的 int 会导致未定义行为。应改用不同名字。"),
    task(140,3,"函数返回局部变量的引用后，哪一种引用仍可安全读取？","",["引用函数内的 static int","引用返回表达式临时创建的 int","引用按值传入的 int 形参","引用普通自动局部 int"],0,"局部静态对象在函数返回后仍生存。其余选项所指的对象在调用结束后都不能继续使用。"),
    task(141,1,"打开一个关闭的权限位","unsigned flags=4;\nflags |= 2u;\nstd::cout<<flags;",["6","4","2","8"],0,"按位或将掩码中为 1 的位设置为 1，其余保持不变。100 与 010 合成 110。"),
    task(142,1,"只保留低四位","unsigned x=0xAB;\nstd::cout<<(x & 0xFu);",["10","11","15","171"],1,"掩码的低四位全为 1，因此结果是十六进制 B，默认十进制输出为 11。"),
    task(143,1,"异或相同的数","unsigned key=37;\nstd::cout<<(key^key);",["74","1","37","0"],3,"异或在两个位不同时才得到 1，数字与自身异或的每一位都为零。"),
    task(144,1,"用位移创建掩码","unsigned mask=1u<<5;\nstd::cout<<mask;",["16","64","32","5"],2,"从最低位的 1 左移五位得到 2 的五次方。位编号从 0 开始。"),
    task(145,1,"无符号数右移","unsigned count=19;\nstd::cout<<(count>>2);",["9","5","4","76"],2,"无符号整数右移两位相当于除以 4 再向下取整，低两位被丢弃。"),
    task(146,1,"用最低位区分奇偶","for(unsigned x:{6u,9u,12u}) std::cout<<(x&1u);",["111","000","010","101"],2,"与 1 做按位与只保留最低位，无符号偶数该位为 0，奇数为 1。"),
    task(147,1,"开关同一状态两次","unsigned flags=3;\nflags^=4u; flags^=4u;\nstd::cout<<flags;",["7","3","0","4"],1,"每次异或会翻转掩码对应的位，同一位翻转两次后恢复原状。"),
    task(148,2,"清除一个权限位","unsigned flags=15;\nflags &= ~4u;\nstd::cout<<flags;",["11","15","0","4"],0,"按位取反得到只有第 2 位为零的掩码，按位与将该位清零，其他位保持不变。"),
    task(149,2,"把两个四位字段打包","unsigned high=10,low=3;\nstd::cout<<std::hex<<((high<<4)|low);",["163","3a","a3","13"],2,"高字段左移四位，再按位或合入低字段。输出切换到十六进制，默认使用小写。"),
    task(150,2,"从中间提取三位","unsigned value=0b11010110;\nstd::cout<<((value>>2)&7u);",["5","3","6","2"],0,"把原来的第 2 到 4 位移到最低三位，掩码 111 得到二进制 101。"),
    task(151,2,"比较运算与按位与的优先级","unsigned flags=2, mask=2;\nstd::cout<<(flags & mask != 0);",["2","编译失败","0","1"],2,"不等比较比按位与优先，实际算的是 2 & 1。检测标志应写成 (flags & mask) != 0。"),
    task(152,3,"每轮去掉一个置位","unsigned x=0b101100;\nint n=0;\nwhile(x){ x&=x-1; ++n; }\nstd::cout<<n;",["2","3","6","44"],1,"x-1 将最低的 1 清零并把更低位变为 1。与原数相与恰好移除一个 1，共执行三次。"),
    task(153,1,"执行按位异或应该使用哪个符号？","",["&","^","&&","!"],1,"单个尖角符号表示逐位异或。& 是按位与，&& 和 ! 属于逻辑运算。"),
    task(154,1,"无符号数 x 乘以 8，已知结果可表示，可以用哪种位移？","",["x<<8","x^3","x>>3","x<<3"],3,"左移三位对应乘以 2 的三次方。位移量代表二的指数。"),
    task(155,1,"flags 和 mask 均为 unsigned，如何判断掩码指定的所有位都已打开？","",["(flags & mask)==mask","(flags & mask)!=0","(flags ^ mask)==mask","flags==mask"],0,"按位与筛选关心的位，结果必须完整等于 mask。只判断非零无法保证全部满足。"),
    task(156,1,"哪个操作能把 unsigned x 的最低位强制清零且其他位不变？","",["x &= 1u;","x >>= 1;","x ^= 1u;","x &= ~1u;"],3,"与最低位为零、其他位全为一的掩码相与可以清零。异或则会把原来的零变为一。"),
    task(157,2,"如何测试无符号整数 x 是不是正的 2 的幂？","",["x%2==0","(x & (x-1))==0","(x & 1u)==1","x!=0 && (x & (x-1))==0"],3,"正的二次幂只有一位为 1。必须额外排除零，否则清位表达式对零也会返回零。"),
    task(158,2,"在 32 位 unsigned 上，运行时把 1u 左移 32 位的行为如何？","",["结果必为 1","自动转成 64 位","结果必为 0","未定义行为"],3,"位移量必须非负并小于提升后的左操作数位宽。不能依赖某种处理器屏蔽高位的行为。"),
    task(159,2,"std::uint32_t 可用时，怎样构造该类型最高位为 1、其余为 0 的值，并避免依赖 int 有 32 位？","",["std::uint32_t{1}<<31","std::uint32_t{31}<<1","std::uint32_t{1}>>31","1<<32"],0,"从 1 开始左移 31 位得到第 32 个二进制位。先选足够宽的操作数可避免窄 int 的位移问题。"),
    task(160,3,"unsigned x 非零时，哪条表达式只留下最低的那个 1？","",["x & 1u","x & (x-1)","x & (0u-x)","x ^ (x-1)"],2,"无符号减法按模计算。0u-x 与 x 最低的 1 相同，更高的位互补，按位与就能分离该位。")
  ]
})()
if(typeof module!=='undefined' && module.exports) module.exports = BASICS_4
