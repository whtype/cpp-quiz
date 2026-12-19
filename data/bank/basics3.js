// Original C++17 exercises. IDs and option order are persistent progress keys.
var BASICS_3 = (function(){
  function task(n,level,title,code,options,answer,exp){
    var output=(n-1)%20<12 || n===201
    return {id:'base'+('00'+n).slice(-3),cat:'syntax',course:'basics',level:level,type:'single',
      q:output?title+'，输出什么？（C++17，已包含所需头文件）':title,
      code:code,options:options,ans:[answer],exp:exp,source:'原创练习'}
  }
  return [
    task(81,1,"及格线上的分支","int score=60;\nif(score>=60) std::cout<<\"pass\";\nelse std::cout<<\"fail\";",["passfail","pass","没有输出","fail"],1,"判断使用大于等于，刚好 60 也会进入第一条分支。else 随之跳过。"),
    task(82,1,"多个独立判断","int x=15;\nif(x>0) std::cout<<\"A\";\nif(x>10) std::cout<<\"B\";",["B","没有输出","AB","A"],2,"两个 if 各自判断，15 同时满足两个条件，所以按顺序打印两个字母。"),
    task(83,1,"折扣档位排错","int n=120;\nif(n>=50) std::cout<<5;\nelse if(n>=100) std::cout<<10;",["0","5","10","510"],1,"第一个条件已满足，后面的高档优惠永远轮不到。按下限分档时应先判断较高门槛。"),
    task(84,1,"缺失花括号的缩进","int n=0;\nif(false)\n    n=3;\n    n+=2;\nstd::cout << n;",["3","5","2","0"],2,"if 只控制紧跟的一条语句。缩进不会把第二条语句放进条件分支。"),
    task(85,1,"误写成赋值","int x=9;\nif(x=0) x=1;\nelse x+=3;\nstd::cout << x;",["1","9","12","3"],3,"赋值把 x 改成 0，条件转换为假，随后执行 else。相等检查应使用 ==。"),
    task(86,1,"按菜单编号选择","int id=2;\nswitch(id){\ncase 1: std::cout<<\"A\"; break;\ncase 2: std::cout<<\"B\"; break;\ndefault: std::cout<<\"?\";\n}",["?","AB","B?","B"],3,"从匹配的 case 2 开始执行，break 立即离开 switch，默认分支不会执行。"),
    task(87,1,"没有匹配项时","int cost=0;\nswitch(9){\ncase 0: cost=3; break;\ndefault: cost=8;\n}\nstd::cout<<cost;",["11","3","8","0"],2,"不存在匹配标签时转入 default。若也没有 default，整个分支体会跳过。"),
    task(88,2,"悬空的 else","int x=1,y=-1;\nif(x>0)\n    if(y>0) std::cout<<\"A\";\nelse std::cout<<\"B\";",["没有输出","B","A","AB"],1,"else 绑定最近且尚未配对的 if。外层条件为真，内层条件为假，所以输出 B。"),
    task(89,2,"if 后多余的分号","int x=1;\nif(x>5);\n{ x*=3; }\nstd::cout<<x;",["0","1","编译失败","3"],3,"分号构成空语句，被 if 控制。后面的复合语句是独立代码块，无条件运行。"),
    task(90,2,"显式贯穿 case","int n=0;\nswitch(1){\ncase 1: n+=2; [[fallthrough]];\ncase 2: n*=3; break;\ndefault: n=7;\n}\nstd::cout<<n;",["3","6","7","2"],1,"第一个分支没有 break，继续进入下一段。fallthrough 属性标记有意贯穿，计算仍按顺序进行。"),
    task(91,2,"初始化语句里的局部变量","if(int rest=17%5; rest==0)\n    std::cout<<0;\nelse std::cout<<5-rest;",["0","编译失败","2","3"],3,"C++17 允许在 if 中先声明变量，两个分支都能使用它。余数为 2，需要补 3。"),
    task(92,3,"默认标签在最前面","int k=0;\nswitch(7){\ndefault: k=1;\ncase 2: k+=4; break;\ncase 7: k+=8;\n}\nstd::cout<<k;",["5","13","1","8"],3,"switch 会先寻找匹配的 case。default 写在开头也不会抢先执行。"),
    task(93,1,"用 switch 根据单个输入分类，下面哪个类型可直接作为条件？","",["std::string","float","double","char"],3,"内置整型可以作为 switch 条件，char 属于整型。浮点和字符串不能直接这样使用。"),
    task(94,1,"怎样让两个状态码执行同一段处理逻辑？","",["case 1,2: handle();","case [1,2]: handle();","case 1 && 2: handle();","case 1: case 2: handle(); break;"],3,"连续放置两个标签可以共用一段语句。逻辑与会先计算成单个布尔值。"),
    task(95,1,"当 ready 为真时启动，否则等待。第二行应该怎么补？","if(ready) start();\n// 填写下一行",["if(ready) waitForReady();","else waitForReady();","else if(ready) waitForReady();","waitForReady();"],1,"else 只在前面的条件为假时执行，正好覆盖未就绪的情况。"),
    task(96,1,"普通 switch 里的 break 会跳到哪里？","",["程序入口","函数开头","该 switch 后的下一条语句","下一个 case"],2,"break 退出最近的循环或 switch。它本身不会结束整个函数。"),
    task(97,2,"以下哪个局部变量可以直接用作 case 标签值？","",["int k=3;","volatile int k=3;","constexpr int k=3;","const int k=readInput();（运行时读取）"],2,"case 需要可转换的常量表达式。运行时读入的值即便使用 const 也不满足要求。"),
    task(98,2,"这段 switch 为什么不合法？","switch(x){\ncase 1: int y=3; break;\ncase 2: break;\n}",["case 后不能定义变量","跳到 case 2 会越过 y 的初始化","break 不能重复","必须有 default"],1,"case 标签本身不划分作用域。给 case 1 的语句加花括号，让 y 在其中结束生命周期。"),
    task(99,2,"为什么这两个标签不能共存于同一个以 int 为条件的 switch？","case 1+1: break;\ncase 2: break;",["标签不能含加法","只能使用十六进制","必须按升序排列","两者的常量值重复"],3,"常量表达式会先计算，两个标签转换后的值都是 2，违反唯一性要求。"),
    task(100,3,"已知变量 x 在 if 的初始化语句里声明，哪处不能直接访问这个 x？","if(int x=get(); x>0) use(x);\nelse logValue(x);",["条件表达式","真分支","整条 if 结束后的下一句","假分支"],2,"初始化语句里的名字可见范围覆盖条件及两个分支，在整个 if 语句结束时终止。"),
    task(101,1,"从零开始的计数","for(int i=0;i<3;++i) std::cout<<i;",["123","12","012","0123"],2,"从 0 开始，条件 i<3 排除 3，循环体依次接收到 0、1 和 2。"),
    task(102,1,"反向倒计时","int n=3;\nwhile(n>0) std::cout<<n--;",["3210","123","210","321"],3,"每次先使用 n 的旧值再减一。到零时不再进入循环。"),
    task(103,1,"一次也不执行的循环","int n=5;\nwhile(n<5) ++n;\nstd::cout<<n;",["5","4","没有输出","6"],0,"while 在执行循环体前检查条件，首次判断已经为假，所以 n 保持原值。"),
    task(104,1,"至少处理一次","int n=5;\ndo { ++n; } while(n<5);\nstd::cout<<n;",["5","6","无限循环","0"],1,"do-while 先执行一次循环体，再检查条件。首次检查时 n 已经是 6。"),
    task(105,1,"累计奇数项","int sum=0;\nfor(int i=1;i<=6;i+=2) sum+=i;\nstd::cout<<sum;",["12","6","9","16"],2,"步长为 2，实际加入的数是 1、3、5，下一项 7 超出范围。"),
    task(106,1,"跳过指定编号","for(int i=1;i<=4;++i){\n    if(i==2) continue;\n    std::cout<<i;\n}",["134","1","1234","无限循环"],0,"continue 跳过本次剩下的输出，仍执行 for 的更新表达式，然后继续下一轮。"),
    task(107,1,"遇到哨兵就停止","int sum=0;\nfor(int n:{4,2,0,9}){\n    if(!n) break;\n    sum+=n;\n}\nstd::cout<<sum;",["6","4","0","15"],0,"读到 0 后立即退出，后面的 9 不参与累加。循环只处理了两个非零值。"),
    task(108,2,"两重循环中的 break","int count=0;\nfor(int i=0;i<3;++i)\n    for(int j=0;j<4;++j){\n        if(j==2) break;\n        ++count;\n    }\nstd::cout<<count;",["2","12","9","6"],3,"break 仅退出内层循环。外层运行三次，每次对 j 为 0 和 1 的情况计数。"),
    task(109,2,"统计不重复的下标对","int count=0;\nfor(int i=0;i<4;++i)\n    for(int j=i+1;j<4;++j) ++count;\nstd::cout<<count;",["12","10","6","16"],2,"第二个下标必须更大，因此各轮分别有 3、2、1、0 个可选位置。"),
    task(110,2,"循环结束时的后置递减","int n=3;\nwhile(n-- > 0) {}\nstd::cout<<n;",["3","-1","1","0"],1,"最后一次比较用旧值 0，条件虽为假，递减仍发生。循环结束时 n 是 -1。"),
    task(111,2,"每次把容量翻倍","int cap=1,steps=0;\nwhile(cap<17){cap*=2; ++steps;}\nstd::cout<<cap<<':'<<steps;",["32:5","17:5","16:4","32:6"],0,"容量依次变为 2、4、8、16、32。达到至少 17 的要求时共扩容五次。"),
    task(112,3,"两个方向同时靠拢","int i=0,j=5;\nfor(;i<j;++i,--j) {}\nstd::cout<<i<<':'<<j;",["3:3","2:2","3:2","2:3"],2,"更新表达式用逗号依次完成两个操作。第三轮后两个下标交错，条件变假。"),
    task(113,1,"从 1 累乘到 n，若 n 为 0 应返回 1，初值应该怎么写？","",["int product=0;","int product=n;","int product=1;","int product=-1;"],2,"乘法单位元是 1。空循环返回初值，非空循环也不会把所有结果乘成零。"),
    task(114,1,"哪一种循环结构最适合先展示菜单，再依据用户选择判断是否继续？","",["单独的 switch","单独的 break","仅一条 if","do-while"],3,"菜单必须至少展示一次。do-while 把继续判断放在了循环体之后。"),
    task(115,1,"希望重复执行恰好 n 次，n 是非负 int，下面哪个循环头正确？","",["for(int i=1;i<n;++i)","for(int i=0;i<=n;++i)","for(int i=0;i<n;++i)","for(int i=n;i>=0;--i)"],2,"半开区间从零开始排除 n，刚好 n 个整数，n 为零时也不会进入循环。"),
    task(116,1,"为什么这段循环在 i 等于 2 时无法继续前进？","int i=0;\nwhile(i<5){\n    if(i==2) continue;\n    ++i;\n}",["continue 退出函数","while 会自动把 i 清零","continue 跳过了唯一更新 i 的语句","条件写成了赋值"],2,"当 i 为 2，每次都会直接回到条件判断。可把递增放进 for 的更新部分。"),
    task(117,2,"普通 for 循环省略中间条件时，含义是什么？","for(;;){ work(); }",["条件视为真","语法错误","只运行一次","条件视为假"],0,"省略条件等效于持续满足，需要靠 break、return 或其他控制转移离开。"),
    task(118,2,"从 unsigned n 开始倒序访问 n-1 到 0，哪个循环在 n 为零时也安全跳过且不会回绕？","",["for(unsigned i=0;i<n;++i) use(i);","for(unsigned i=n-1;i>=0;--i) use(i);","for(unsigned i=n;i>0;--i) use(i);","for(unsigned i=n;i>0;){--i; use(i);}"],3,"先判断剩余数大于零，再减一并访问。这样初始为零时完全不会做减法。"),
    task(119,2,"循环内要跳出两层循环并立即结束当前 void 函数，应该用什么？","",["break 2;","break;","return;","continue;"],2,"return 退出当前函数，所有包含它的循环同时结束。C++ 不支持带层数的 break。"),
    task(120,3,"下面的 continue 会把控制转移到哪里？","for(int i=0;i<3;++i){\n    switch(i){case 1: continue;}\n    use(i);\n}",["外层 for 的 ++i","直接离开 for","switch 后面的 use(i)","case 1 开头"],0,"switch 不拦截 continue，它寻找最近的循环。这里跳过 use 并进入 for 的更新步骤。")
  ]
})()
if(typeof module!=='undefined' && module.exports) module.exports = BASICS_3
