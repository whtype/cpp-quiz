// Original C++17 exercises. IDs and option order are persistent progress keys.
var BASICS_5 = (function(){
  function task(n,level,title,code,options,answer,exp){
    var output=(n-1)%20<12 || n===201
    return {id:'base'+('00'+n).slice(-3),cat:'syntax',course:'basics',level:level,type:'single',
      q:output?title+'，输出什么？（C++17，已包含所需头文件）':title,
      code:code,options:options,ans:[answer],exp:exp,source:'原创练习'}
  }
  return [
    task(161,1,"按空白拆分数字","std::istringstream in(\"  12   7\");\nint a,b; in>>a>>b;\nstd::cout<<a+b;",["127","19","12","0"],1,"格式化读取整数默认跳过前导空白，连续多个空格不会额外生成一个数据项。"),
    task(162,1,"读取带空格的姓名","std::istringstream in(\"Li Ming\");\nstd::string s; in>>s;\nstd::cout<<s;",["LiMing","Ming","Li","Li Ming"],2,"字符串的提取运算符遇到空白即停止。要读取包含空格的整行可使用 getline。"),
    task(163,1,"读取整行保留空格","std::istringstream in(\"a b\\nc\");\nstd::string s; std::getline(in,s);\nstd::cout<<s.size();",["5","4","2","3"],3,"读取的内容是 a、空格、b 三个字符。换行符被取走，但不会追加到字符串里。"),
    task(164,1,"整数输入后紧接着读行","std::istringstream in(\"3\\napple\");\nint n; in>>n;\nstd::string s; std::getline(in,s);\nstd::cout<<s.size();",["3","0","1","5"],1,"提取 3 后换行仍在输入流中，getline 立即遇到分隔符，得到空行。"),
    task(165,1,"显示布尔文字","std::cout<<std::boolalpha<<true<<','<<false;",["true,0","1,0","true,false","TRUE,FALSE"],2,"boolalpha 改变后续布尔值的表示方式，在默认区域设置下显示英文真假文字。"),
    task(166,1,"价格保留两位小数","std::cout<<std::fixed<<std::setprecision(2)<<3.5;",["3.500","3.50","3.5","4"],1,"fixed 模式下精度指定小数点后的位数，不足两位时会补零。"),
    task(167,1,"连续输出整数","int a=1,b=2;\nstd::cout<<a<<b<<':'<<a+b;",["12:12","3:3","1 2:3","12:3"],3,"连续插入不会自动添加空格。最后的加法优先于流插入，先算出整数 3。"),
    task(168,2,"宽度设置能维持几次","std::cout<<std::setfill('0')<<std::setw(3)<<7<<8;",["007008","7800","078","0078"],3,"setw 的宽度在这次整数输出后重置，第二个数没有重新指定宽度，直接显示为 8。"),
    task(169,2,"切换输出进制","std::cout<<std::hex<<31<<':'<<32<<':'<<std::dec<<32;",["31:32:32","1f:20:32","1F:20:20","1f:32:32"],1,"十六进制设置持续生效，直到显式切回十进制。默认输出的字母为小写。"),
    task(170,2,"遇到非数字时停止求和","std::istringstream in(\"3 4 x 9\");\nint n,sum=0;\nwhile(in>>n) sum+=n;\nstd::cout<<sum;",["3","7","0","16"],1,"读到 x 时提取整数失败，循环条件随即为假，后面的 9 未被读取。"),
    task(171,2,"用分隔符切字段","std::istringstream in(\"A,,C\");\nstd::string a,b;\nstd::getline(in,a,','); std::getline(in,b,',');\nstd::cout<<a<<':'<<b.size();",["A:1","A:2","A:0","C:0"],2,"第一次拿到 A 并消耗第一个逗号。第二次立即遇到下一个逗号，得到空字段。"),
    task(172,3,"成功读取最后一个整数时的流状态","std::istringstream in(\"42\");\nint n; in>>n;\nstd::cout<<in.eof()<<in.fail()<<bool(in);",["011","100","101","001"],2,"读完最后数字可以同时设置 eofbit 且成功提取。没有 failbit 和 badbit，流仍可转换为真。"),
    task(173,1,"读取用户输入的两个整数到 a、b，哪句正确？","",["std::cin << a << b;","std::cout << a << b;","std::cin >> a >> b;","std::cin >> a, b;"],2,"链式提取依次读入两个变量。使用逗号的最后一种写法只从流读取 a。"),
    task(174,1,"标准输入输出对象 std::cin 和 std::cout 由哪个头文件提供？","",["<limits>","<vector>","<cmath>","<iostream>"],3,"标准流对象声明在 iostream 中，应显式包含它，避免依赖其他头文件间接包含。"),
    task(175,1,"哪个写法会同时插入换行并显式刷新输出流？","",["std::cout << std::endl;","std::cout << \"endl\";","std::cout << std::flush;","std::cout << '\\n';"],0,"endl 写入换行后主动刷新。单独的 flush 只刷新，没有插入换行。"),
    task(176,1,"需要读取下一个字符，即使它是空格也不能跳过，用哪一句？","",["std::cin.get(ch);","std::cin.peek();","std::cin >> std::ws >> ch;","std::cin.ignore();"],0,"get 是非格式化输入，可把空格直接存入 ch。peek 只查看，ignore 会丢弃字符。"),
    task(177,2,"读完行首整数后要丢弃该行剩余的所有内容，下一行开头空格必须保留，选哪句？","",["in.clear();","in.ignore(1);","in >> std::ws;","in.ignore(std::numeric_limits<std::streamsize>::max(),'\\n');"],3,"ignore 可以丢弃到换行符为止。ws 会跨行吞掉下一行的前导空白，clear 只改状态。"),
    task(178,2,"交互输入期待整数却读到了 abc，流已经设置 failbit。怎样跳过这一行再重试？","",["先 clear() 再 ignore 到换行","反复执行同样的提取","只调用 ignore()","只调用 clear()"],0,"需要先恢复流状态，再消耗无法解析的输入。只清状态会使下一次读取再次碰到相同字符。"),
    task(179,2,"逐个处理输入整数直到无法继续读，推荐使用哪种循环条件？","",["while(!in.eof())","while(in>>x)","while(x)","while(in.eof())"],1,"把提取本身作为条件，只有提取成功才处理数据。提前检查 eof 不能预测下一次提取能否成功。"),
    task(180,3,"未设置 fixed 或 scientific 时，std::setprecision(4) 通常控制什么？","",["固定四位小数","有效数字位数","每行输出四个数","最小字段宽度"],1,"默认浮点格式的精度控制有效数字位数，并可能省去末尾零。字段宽度由 setw 设置。"),
    task(181,1,"漏掉负数的最大值","int best=0;\nfor(int x:{-8,-3,-5}) if(x>best) best=x;\nstd::cout<<best;",["-5","-8","-3","0"],3,"所有输入都小于初值，因此程序错误地保留 0。非空序列可以从首元素开始求最大值。"),
    task(182,1,"按整页分组的边界","int n=20,page=10;\nstd::cout<<n/page+1;",["3","1","0","2"],0,"整除时不需要额外一页。对非负数量和正容量，可以在有余数时才给商加一。"),
    task(183,1,"费率乘法中的整数截断","int rate=15;\ndouble fee=rate/100*80;\nstd::cout<<fee;",["12","0.15","0","15"],2,"rate/100 先得到整数零，写入 double 为时已晚。可将除数改为 100.0。"),
    task(184,1,"累加器误写成覆盖","int total=0;\nfor(int x:{2,3,4}) total=+x;\nstd::cout<<total;",["2","9","4","0"],2,"这里是赋值后跟一元正号，每轮都覆盖旧结果。累加运算符应连写为 +=。"),
    task(185,1,"判断有效数据的个数","int ok=0;\nfor(int x:{-1,0,2,3}) ok+=(x>=0);\nstd::cout<<ok;",["4","2","5","3"],3,"比较为真时按整数 1 参与求和，0 也满足非负条件，所以计入三个元素。"),
    task(186,1,"漏掉最后一天的统计","int days=7,count=0;\nfor(int day=1;day<days;++day) ++count;\nstd::cout<<count;",["7","6","8","1"],1,"编号从 1 开始又使用严格小于，最后一天没有处理。若从 1 编号应包含右端点。"),
    task(187,1,"判断闰年时漏掉世纪规则","int year=1900;\nbool leap=year%4==0;\nstd::cout<<leap;",["0","编译失败","1900","1"],3,"程序只检查了整除 4，因此错误地认作闰年。公历整百年份还必须能被 400 整除。"),
    task(188,2,"跨过零点的时差","int start=23,end=2;\nstd::cout<<(end-start+24)%24;",["21","3","1","-21"],1,"两个时刻都在 0 到 23 之间，先加一整天再取模，可求不足一天的向前时差。"),
    task(189,2,"循环右移时的负偏移量","int offset=-7,n=5;\nstd::cout<<((offset%n+n)%n);",["0","3","2","-2"],1,"第一次取余得到 -2，加 5 变成 3，再取余确保最终结果落在合法下标区间内。"),
    task(190,2,"无符号库存不足","unsigned left=2,need=5;\nstd::cout<<(left-need>0);",["-3","1","0","编译失败"],1,"无符号减法按模回绕成大数，比较结果为真。应先比较 left 和 need 再执行扣减。"),
    task(191,2,"从一组记录中找第一个有效值","int found=-1;\nfor(int x:{0,5,8}) if(x>0) found=x;\nstd::cout<<found;",["-1","0","5","8"],3,"代码在每次匹配后都继续查找，得到的是最后一个正数。若要首个命中，需要立即 break。"),
    task(192,3,"宏参数缺少括号","#define SQUARE(v) v*v\nstd::cout<<SQUARE(1+2);\n#undef SQUARE",["9","3","6","5"],3,"预处理后变成 1+2*1+2，结果是 5。用函数可以避免参数分组和重复求值问题。"),
    task(193,1,"下面代码想交换两数，第二行应该填什么？","int tmp=a;\n// 填空\nb=tmp;",["tmp=b;","a=b;","a=tmp;","b=a;"],1,"旧的 a 已保存到临时变量。接下来需要先把旧 b 复制给 a，再把 tmp 赋给 b。"),
    task(194,1,"计数器 sum 是函数体内普通局部 int。第一轮累加前应如何修复？","int sum;\nfor(int x:{2,4}) sum+=x;",["把声明改为 int sum=0;","把 += 改成 -=","把 int 改成未初始化的 long","把循环改成 while"],0,"复合赋值会读取旧值。第一次使用前应建立确定的零初值，改类型不能补上初始化。"),
    task(195,1,"希望只统计正整数直到输入结束，哪条语句应该放进循环体？","int x,count=0;\nwhile(std::cin>>x){ /* 填空 */ }",["if(x>=0) ++count;","if(x>0) ++count;","if(x) ++count;","count+=x;"],1,"正整数不含零与负数。每遇到一个有效值只加一，不应直接累加数值本身。"),
    task(196,1,"n 为零也要报告一位，统计非负整数十进制位数，应选哪种循环？","int digits=0;",["while(n>1){ ++digits; n/=10; }","do{ ++digits; n/=10; }while(n);","while(n){ ++digits; n/=10; }","if(n) ++digits;"],1,"每次整除 10 去掉一位。do-while 至少执行一次，可以处理输入恰好为零的情况。"),
    task(197,2,"非负 int n、正 int k 计算向上取整的组数，哪句避免了 n+k-1 的加法溢出？","",["n%k","n/k+1","(n+k-1)/k","n/k+(n%k!=0)"],3,"先计算整组数，仅有剩余才增加一组。k 为 1 时没有余数，其他情况下商留有加一的空间。"),
    task(198,2,"已知 0<=lo<=hi 且二者均为 int，求下取整中点，哪句避免相加溢出？","",["lo+(hi-lo)/2","(lo+hi)/2","lo+hi/2","lo/2+hi/2"],0,"差值非负且可表示，最终结果不超过 hi。两个数分别整除在都为奇数时会少算一。"),
    task(199,2,"想交换两个 int，a+b 可能超出范围。哪种做法既避免算术溢出，又能处理 a、b 引用同一个变量的情况？","",["std::swap(a,b);","a=b; b=a;","a^=b; b^=a; a^=b;","a+=b; b=a-b; a-=b;"],0,"交换整数可直接用 std::swap。加减交换有溢出风险，异或交换在两个引用指向同一对象时会清零。"),
    task(200,3,"给定正 int n，试除找因子时正 int d 可能很大。哪一项与数学条件 d²≤n 等价且不发生有符号乘法溢出？","",["d<=n/d","d<=n%d","d<n/d","d*d<=n"],0,"对正整数可以把不等式两侧同时除以 d。商向下取整不影响整数比较，也保留了完全平方数的等号。"),
    task(201,2,"综合练习：统计有效成绩，遇到结束标记停止","std::istringstream in(\"70 101 0 -1 90\");\nint x,count=0,sum=0;\nwhile(in>>x && x!=-1){\n    if(x<0 || x>100) continue;\n    ++count; sum+=x;\n}\nif(count) std::cout<<count<<':'<<sum/count;",["3:53","1:70","3:57","2:35"],3,"先排除越界的 101，零分是有效成绩。读到 -1 立即停止，90 未参与统计，两项合计 70。")
  ]
})()
if(typeof module!=='undefined' && module.exports) module.exports = BASICS_5
