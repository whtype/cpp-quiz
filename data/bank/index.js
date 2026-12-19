/**
 * 题库分片汇总
 * 原 p1 至 p6 每片 50 题，按分类拆开写便于维护：
 *   p1 语法（类型/指针/内存/类）  p2 STL/模板/智能指针
 *   p3 算法（一）                p4 算法（二）
 *   p5 面试（一）对象模型/编译链接 p6 面试（二）系统/网络/工程
 */
var LIST = [].concat(
  require('./core1.js'),
  require('./core2.js'),
  require('./core3.js'),
  require('./core4.js'),
  require('./core5.js'),
  require('./core6.js'),
  require('./p1.js'),
  require('./p2.js'),
  require('./p3.js'),
  require('./p4.js'),
  require('./p5.js'),
  require('./p6.js'),
  require('./modern-interview.js'),
  require('./systems-interview.js'),
  require('./algorithm-interview.js'),
  require('./language-drills.js'),
  require('./sequence-drills.js'),
  require('./object-drills.js'),
  require('./trace.js'),
  require('./basics1.js'),
  require('./basics2.js'),
  require('./basics3.js'),
  require('./basics4.js'),
  require('./basics5.js'),
  require('./practice-arrays.js'),
  require('./practice-strings.js'),
  require('./practice-functions.js'),
  require('./practice-pointers.js'),
  require('./practice-objects.js'),
  require('./practice-memory.js'),
  require('./practice-stl.js'),
  require('./practice-templates.js'),
  require('./practice-exceptions.js'),
  require('./practice-modern.js'),
  require('./practice-concurrency.js')
)

if (typeof module !== 'undefined' && module.exports) module.exports = LIST
