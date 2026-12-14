window.HANDBOOK_SEARCH_INDEX = [
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "1.1 协程设计哲学：用户态协作式调度与异步模型演进",
    "url": "pages/01-coroutines-builders.html#sec-1-1",
    "text": "1.1 协程设计哲学：用户态协作式调度与异步模型演进 在 JVM 与 Android 生态中，开发者常把 Kotlin 协程（Coroutines）通俗地称为“轻量级线程”，但从底层运行时视角看，这种类比并不精准。操作系统线程（OS Thread）由内核态调度器（如 Linux CFS）通过时钟中断执行抢占式切换，每个线程在 Android 上默认占用约 512KB–1MB 原生栈内存与完整的内核态上下文（寄存器、页表、TLB 刷新开销）；而 Kotlin 协程本身并不存在独立的内核调度实体，它本质上是Kotlin 编译器在字节码层面生成的状态机对象 + kotlinx.coroutines 在用户态编排的任务调度框架。 协程 vs 线程 vs 回调 vs RxJava：全景维度对比 对比维度 OS 线程 / 线程池 异步回调 (Callback / Future) RxJava (ReactiveX) Kotlin 协程 (kotlinx.coroutines) 调度层级 操作系统内核态抢占式调度 事件循环 / 线程池回调派发 操作符驱动的观察者链 + Scheduler 编译期 CPS 状态机 + 用户态协作式挂起 + 池化调度 内存占用 每线程 512KB–1MB 栈，千级线程"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "协程 vs 线程 vs 回调 vs RxJava：全景维度对比",
    "url": "pages/01-coroutines-builders.html#sec-1-1-vs-models",
    "text": "对比维度 OS 线程 / 线程池 异步回调 (Callback / Future) RxJava (ReactiveX) Kotlin 协程 (kotlinx.coroutines) 调度层级 操作系统内核态抢占式调度 事件循环 / 线程池回调派发 操作符驱动的观察者链 + Scheduler 编译期 CPS 状态机 + 用户态协作式挂起 + 池化调度 内存占用 每线程 512KB–1MB 栈，千级线程触发 OOM 闭包捕获对象，深层嵌套时堆碎片严重 每级操作符均构造 Observable / Observer 包装链 单挂起协程仅数十至数百字节 ContinuationImpl，轻松承载 10 万+ 并发 控制流表达 同步直观，但"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "1.2 四大协程构建器深度对比：launch / async / withContext / runBlocking",
    "url": "pages/01-coroutines-builders.html#sec-1-2",
    "text": "1.2 四大协程构建器深度对比：launch / async / withContext / runBlocking 启动、聚合或切换协程上下文的入口称为协程构建器（Coroutine Builders）。生产环境中大量并发故障都源于混淆它们的返回值语义、阻塞特性、对象分配路径与异常传播行为。 构建器语义矩阵与选型标准 构建器 是否 suspend 是否阻塞当前线程 返回值类型 异常默认行为 核心适用场景 CoroutineScope.launch 否（扩展函数） 否 Job 立即沿 Job 树向上传播，未捕获则交给 CEH 或导致崩溃 无返回值的并发任务（Fire-and-forget，如 UI 点击、埋点上报、启动 Flow 收集） CoroutineScope.async 否（扩展函数） 否 Deferred&lt;T&gt; 根协程延迟到 await() 抛出；普通子协程同时立刻取消父协程（详见第 7 章） 并发计算并聚合多个异步结果（必须配合 await() / awaitAll()） withContext 是（挂起函数） 否（仅挂起当前协程） 直接返回 T 原地同步风格抛出，可直接被外层 try-catch 捕获 安全切线程（Main-Safe 封装）、NonCance"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "构建器语义矩阵与选型标准",
    "url": "pages/01-coroutines-builders.html#sec-1-2-matrix",
    "text": "构建器 是否 suspend 是否阻塞当前线程 返回值类型 异常默认行为 核心适用场景 CoroutineScope.launch 否（扩展函数） 否 Job 立即沿 Job 树向上传播，未捕获则交给 CEH 或导致崩溃 无返回值的并发任务（Fire-and-forget，如 UI 点击、埋点上报、启动 Flow 收集） CoroutineScope.async 否（扩展函数） 否 Deferred&lt;T&gt; 根协程延迟到 await() 抛出；普通子协程同时立刻取消父协程（详见第 7 章） 并发计算并聚合多个异步结果（必须配合 await() / awaitAll()） withContext 是（挂起函数） 否（仅挂起当"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "源码透视：withContext 三条快速路径（为什么它比 async {}.await() 更轻？）",
    "url": "pages/01-coroutines-builders.html#sec-1-2-withcontext-source",
    "text": "很多开发者认为 withContext(ctx) { block() } 只是 async(ctx) { block() }.await() 的语法糖。翻开 Builders.common.kt 源码就会发现：withContext 针对上下文切换做了三层精密的快速路径（Fast Path）优化，避免不必要的线程派发与对象开销： KOTLINkotlinx.coroutines/Builders.common.kt — withContext 三分支调度优化源码精简 复制 public suspend fun &lt;T&gt; withContext( context: CoroutineContext, block: suspe"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "生产级代码范式：并发聚合 vs 串行 Main-Safe 切线程",
    "url": "pages/01-coroutines-builders.html#sec-1-2-practice",
    "text": "KOTLINDashboardRepository.kt — coroutineScope + async 并发聚合与 Main-Safe 封装 复制 package com.example.app.data import kotlinx.coroutines.CoroutineDispatcher import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.async import kotlinx.coroutines.coroutineScope import kotlinx.coroutines.withContext class DashboardRepos"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "1.3 CoroutineStart 四大启动模式与底层调度时机",
    "url": "pages/01-coroutines-builders.html#sec-1-3",
    "text": "1.3 CoroutineStart 四大启动模式与底层调度时机 launch(start = ...) 与 async(start = ...) 均支持传入 CoroutineStart 枚举，用来精确控制协程从“创建”到“真正开始执行协程体”之间的调度时机、执行线程以及取消窗口。 四大启动模式逐项精析 启动模式 启动时机 进入协程体前能否被取消 首个挂起点前运行线程 挂起恢复后运行线程 核心工程应用场景 DEFAULT 立即提交给 Dispatcher 异步调度 可以（在真正派发运行前 cancel() 会直接跳过协程体） 目标 Dispatcher 线程 目标 Dispatcher 线程 95% 以上常规业务默认选项 LAZY 惰性创建（停留在 New 状态），直到显式调用 start() / join() / await() 可以（尚未启动即取消则彻底不执行，且不进入 Cancelling 清理） 目标 Dispatcher 线程 目标 Dispatcher 线程 按需计算、先组装 DAG 依赖图再批量启动、条件分支决定是否触发 ATOMIC 立即提交调度，但在首个挂起点之前不可取消 不可以（即使在创建后、真正运行前被 cancel()，也会强制执行至第一个挂起点） 目标 D"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "四大启动模式逐项精析",
    "url": "pages/01-coroutines-builders.html#sec-1-3-modes",
    "text": "启动模式 启动时机 进入协程体前能否被取消 首个挂起点前运行线程 挂起恢复后运行线程 核心工程应用场景 DEFAULT 立即提交给 Dispatcher 异步调度 可以（在真正派发运行前 cancel() 会直接跳过协程体） 目标 Dispatcher 线程 目标 Dispatcher 线程 95% 以上常规业务默认选项 LAZY 惰性创建（停留在 New 状态），直到显式调用 start() / join() / await() 可以（尚未启动即取消则彻底不执行，且不进入 Cancelling 清理） 目标 Dispatcher 线程 目标 Dispatcher 线程 按需计算、先组装 DAG 依赖图再批量启动、条件分支决定是否触"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "源码揭示：CoroutineStart.invoke() 如何分派 4 条执行路径",
    "url": "pages/01-coroutines-builders.html#sec-1-3-source",
    "text": "KOTLINkotlinx.coroutines/CoroutineStart.kt — 四大启动模式源码分派核心 复制 public operator fun &lt;R, T&gt; invoke( block: suspend R.() -&gt; T, receiver: R, completion: Continuation&lt;T&gt; ): Unit = when (this) { // 1. DEFAULT：走 startCoroutineCancellable → 经 DispatchedContinuation 派发，恢复前检查 Job.isActive DEFAULT -&gt; block.startCo"
  },
  {
    "module": "第 01 章 · 协程模型与启动模式",
    "title": "UNDISPATCHED 线程漂移、LAZY 串行陷阱与 ATOMIC 行为验证",
    "url": "pages/01-coroutines-builders.html#sec-1-3-demo",
    "text": "KOTLINCoroutineStartDemo.kt — 三种非默认模式的精确时序与工程陷阱 复制 // 1. UNDISPATCHED：首个挂起点前同步跑在调用线程，恢复后正式切到指定 Dispatchers.IO fun demoUndispatched(scope: CoroutineScope) { // 假设当前在 Android Main 线程 val job = scope.launch(Dispatchers.IO, start = CoroutineStart.UNDISPATCHED) { // [Main 线程] 立即同步执行！可安全读取 View 状态而无需等待一次 Post 调度 val query = "
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "2.1 CoroutineContext 四大核心元素与索引集合哲学",
    "url": "pages/02-context-structured-concurrency.html#sec-2-1",
    "text": "2.1 CoroutineContext 四大核心元素与索引集合哲学 CoroutineContext 是 Kotlin 协程贯穿整个调用链的“环境上下文容器”。从数据结构角度看，它是一个不可变（Immutable）、线程安全、类型安全的异构索引集合（Indexed Set）——行为上既像 Map&lt;Key&lt;*&gt;, Element&gt;，又允许任意单个 Element 本身就是一个合法的 CoroutineContext。 CoroutineContext 四大核心元素全景 元素类型 Key 标识 核心职责 典型实例 Job Job.Key 控制协程生命周期、6 大状态机流转（New/Active/Completing/Cancelling/Cancelled/Completed）与父子层级树 Job()、SupervisorJob()、Deferred ContinuationInterceptor ContinuationInterceptor.Key 拦截续体恢复过程，决定协程代码在哪个线程或线程池执行 Dispatchers.Main.immediate、IO、Default CoroutineName CoroutineName.Key 为协程赋予语义化名"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "CoroutineContext 四大核心元素全景",
    "url": "pages/02-context-structured-concurrency.html#sec-2-1-elements",
    "text": "元素类型 Key 标识 核心职责 典型实例 Job Job.Key 控制协程生命周期、6 大状态机流转（New/Active/Completing/Cancelling/Cancelled/Completed）与父子层级树 Job()、SupervisorJob()、Deferred ContinuationInterceptor ContinuationInterceptor.Key 拦截续体恢复过程，决定协程代码在哪个线程或线程池执行 Dispatchers.Main.immediate、IO、Default CoroutineName CoroutineName.Key 为协程赋予语义化名称，在调试模式（-Dkotlinx.c"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "2.2 CombinedContext 左倾链表与 + 运算符覆盖源码精读",
    "url": "pages/02-context-structured-concurrency.html#sec-2-2",
    "text": "2.2 CombinedContext 左倾链表与 + 运算符覆盖源码精读 当你写下 SupervisorJob() + Dispatchers.IO + CoroutineName(\"Sync\") + ceh 时，Kotlin 标准库并不会分配一个 HashMap（因为协程上下文通常只有 2–4 个元素，哈希表反而带来数组与 Entry 对象浪费）。相反，它通过 CoroutineContext.plus 构造出一棵严格左倾的单向链表 CombinedContext(left, element)。 这其中隐藏着一项极其精妙的性能设计：无论 ContinuationInterceptor（即 Dispatcher）在表达式中位于最左、中间还是最右，plus 都会强制把它提取并放到整个链表的最外层（表头 element 位置）。因为协程每经过一次挂起与恢复，都会频繁读取 context[ContinuationInterceptor] 来决定是否派发线程，将其置顶即可保证每次访问都是 O(1) 一次指针比较命中！ 标准库真实源码：plus() 覆盖逻辑与 get() 循环查找 KOTLINkotlin/coroutines/CoroutineContext.kt &amp; Corou"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "标准库真实源码：plus() 覆盖逻辑与 get() 循环查找",
    "url": "pages/02-context-structured-concurrency.html#sec-2-2-source",
    "text": "KOTLINkotlin/coroutines/CoroutineContext.kt &amp; CoroutineContextImpl.kt（真实源码） 复制 public operator fun plus(context: CoroutineContext): CoroutineContext = if (context === EmptyCoroutineContext) this else // 零开销快速路径 context.fold(this) { acc, element -&gt; // 1. 同 Key 覆盖法则：右侧 element 永远覆盖左侧同 Key 的旧元素 val removed = acc.mi"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "2.3 CoroutineScope 与结构化并发 Job 树源码剖析",
    "url": "pages/02-context-structured-concurrency.html#sec-2-3",
    "text": "2.3 CoroutineScope 与结构化并发 Job 树源码剖析 CoroutineScope 的接口定义极其简单——只持有唯一属性 val coroutineContext: CoroutineContext。它之所以成为结构化并发（Structured Concurrency）的基石，是因为所有的协程构建器（launch / async）都被限定为 CoroutineScope 的扩展函数，从而强制执行四条并发契约： 作用域即生命周期边界：每个协程必须归属明确的 CoroutineScope，彻底杜绝无主野生任务（因此生产代码应严禁 GlobalScope）。 上下文自动继承与覆写：子协程默认继承父 Scope 的 Dispatcher、Name 与 CEH，并自动创建一个全新的子 Job 挂接到父 Job 之下。 取消向下级联：父 Job.cancel() 会遍历其内部 NodeList，将取消信号递归广播给全部活跃子协程。 父等子完成 &amp; 异常双向传播：父协程在自身代码执行完毕后仍停留在 Completing 状态等待全部子协程结束；普通 Job 下子协程失败会反向取消父与兄弟。 父子双向绑定源码：newCoroutineContext 与 initParent"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "父子双向绑定源码：newCoroutineContext 与 initParentJob",
    "url": "pages/02-context-structured-concurrency.html#sec-2-3-initparentjob",
    "text": "KOTLINkotlinx.coroutines/CoroutineContext.kt &amp; AbstractCoroutine.kt &amp; JobSupport.kt 复制 // 1. 合并父 Scope 上下文与本次构建器传入的 context（右侧覆盖左侧） public fun CoroutineScope.newCoroutineContext(context: CoroutineContext): CoroutineContext { val combined = foldCopies(coroutineContext, context, true) val debug = if (DEBUG) combi"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "2.4 coroutineScope {} 挂起等待所有子协程机制深潜",
    "url": "pages/02-context-structured-concurrency.html#sec-2-4",
    "text": "2.4 coroutineScope {} 挂起等待所有子协程机制深潜 在 suspend 函数内部如果想启动并发子协程，你并不能直接调用 launch（因为普通 suspend 函数没有 CoroutineScope 接收者）。官方提供的结构化并发原语是 coroutineScope { }（以及它的隔离变体 supervisorScope { }）。 与 launch 启动即返回不同，coroutineScope { } 是一个挂起函数：它会创建子作用域 ScopeCoroutine 继承当前挂起函数的 CoroutineContext，并且保证在代码块内启动的所有子协程全部完成之前，绝不会返回给外层调用者。 ScopeCoroutine 如何实现“父等子完成”？ KOTLINkotlinx.coroutines/CoroutineScope.kt &amp; JobSupport.kt — Completing 等待屏障原理 复制 // 1. coroutineScope {} 的极简底层实现 public suspend fun &lt;R&gt; coroutineScope(block: suspend CoroutineScope.() -&gt; R): R = su"
  },
  {
    "module": "第 02 章 · Context 与结构化并发",
    "title": "ScopeCoroutine 如何实现“父等子完成”？",
    "url": "pages/02-context-structured-concurrency.html#sec-2-4-scopecoroutine",
    "text": "KOTLINkotlinx.coroutines/CoroutineScope.kt &amp; JobSupport.kt — Completing 等待屏障原理 复制 // 1. coroutineScope {} 的极简底层实现 public suspend fun &lt;R&gt; coroutineScope(block: suspend CoroutineScope.() -&gt; R): R = suspendCoroutineUninterceptedOrReturn { uCont -&gt; // 创建 ScopeCoroutine：它的父 Job 自动指向外层挂起函数的 uCont.context[Job]"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "3.1 CPS 续体传递变换（Continuation-Passing Style）编译器内核",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-1",
    "text": "3.1 CPS 续体传递变换（Continuation-Passing Style）编译器内核 suspend 是 Kotlin 协程唯一内置在语言语法层面的关键字。与 JVM 早期尝试的字节码插桩协程库（如 Quasar）或 Java 21 的 Virtual Threads（在 JVM 运行时挂起并拷贝栈帧）不同，Kotlin 选择了一条纯编译期、跨平台（JVM / Android ART / Native / JS / Wasm）、零额外运行时特权的路线：CPS 续体传递变换。 Kotlin 编译器在后端 IR 阶段会对每一个 suspend fun 执行两项根本性改写： 参数列表末尾追加隐式续体参数：插入 $completion: Continuation&lt;T&gt;，代表“当前挂起函数执行完毕后，接下来要继续运行的剩余计算（The Rest of Computation）”。 返回值类型擦除为 Any?（JVM Object）：因为挂起函数在运行时存在两种互斥结果——要么同步直接返回业务值 T，要么真正挂起并返回哨兵单例 IntrinsicsKt.getCOROUTINE_SUSPENDED()（通知调用方立刻 return 退出当前方法栈帧，归还物理线程）。 编译前"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "编译前后字节码签名对照",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-1-signature",
    "text": "KOTLINOrderUseCase.kt — 开发者编写的直观顺序代码 复制 suspend fun checkoutOrder(orderId: String): Receipt { val token = fetchAuthToken() // 挂起点 1 val order = queryOrder(orderId, token) // 挂起点 2（依赖跨挂起点局部变量 orderId &amp; token） return submitPayment(order) // 挂起点 3（最终状态返回） } JAVAOrderUseCaseKt.class — 编译器 CPS 变换后的 JVM 真实方法签名 复制 // 1. 原"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "3.2 ContinuationImpl 反编译状态机源码逐行精读",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-2",
    "text": "3.2 ContinuationImpl 反编译状态机源码逐行精读 当一个 suspend 函数内部包含多个挂起点（非单一尾调用）时，编译器会自动为该函数生成一个继承自 ContinuationImpl 的匿名状态机类。该对象身兼两职：既是保存挂起上下文与局部变量的堆帧（Heap Stack Frame），又是传递给下层挂起函数的 Continuation 回调实例。 完整反编译状态机代码（等价 Java 还原） JAVAcheckoutOrder() 反编译生成的 ContinuationImpl 状态机（含 label、Spill 字段与重入复用） 复制 public static final Object checkoutOrder(String orderId, Continuation&lt;? super Receipt&gt; $completion) { // 1. 状态机复用技巧：如果是从 resumeWith() 重入，直接复用已有状态机，避免重复 new 对象！ CheckoutOrderContinuation $continuation; label_check: { if ($completion instanceof CheckoutOrderConti"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "完整反编译状态机代码（等价 Java 还原）",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-2-decompiled",
    "text": "JAVAcheckoutOrder() 反编译生成的 ContinuationImpl 状态机（含 label、Spill 字段与重入复用） 复制 public static final Object checkoutOrder(String orderId, Continuation&lt;? super Receipt&gt; $completion) { // 1. 状态机复用技巧：如果是从 resumeWith() 重入，直接复用已有状态机，避免重复 new 对象！ CheckoutOrderContinuation $continuation; label_check: { if ($completion instance"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "3.3 BaseContinuationImpl.resumeWith()：外层 while(true) 防栈溢出原理",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-3",
    "text": "3.3 BaseContinuationImpl.resumeWith()：外层 while(true) 防栈溢出原理 思考一个极具深度的问题：如果 fun1() 调用 fun2()……嵌套 5000 层 suspend 函数并在最底层挂起，当底层异步回调执行 resumeWith 向上逐层唤醒父状态机时，如果每一层都递归调用 completion.resumeWith(outcome)，JVM 调用栈会瞬间爆掉并抛出 StackOverflowError！ Kotlin 标准库 BaseContinuationImpl 用极其优雅的外层 while (true) 迭代展开（Trampoline 蹦床模式）彻底根除了这个问题——整条状态机链表无论嵌套多深，恢复回溯时永远只消耗 1 帧栈深度： KOTLINkotlin/coroutines/jvm/internal/ContinuationImpl.kt — BaseContinuationImpl 核心源码 复制 internal abstract class BaseContinuationImpl( public val completion: Continuation&lt;Any?&gt;? ) : Continuation"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "异步异常堆栈还原（Stacktrace Recovery）的底层黑科技",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-3-stacktrace",
    "text": "异步编程最大的痛点之一是异常日志里看不到原始调用链。Kotlin 状态机通过两个机制解决了这一问题：首先，每个生成的 ContinuationImpl 子类都带有编译器注入的 @DebugMetadata(f = \"OrderUseCase.kt\", l = [17, 18, 19], m = \"checkoutOrder\") 注解；其次，BaseContinuationImpl 实现了 CoroutineStackFrame 接口（callerFrame 直接指向父 completion）。在 Debug 模式下，当异常沿状态机向上传播时，kotlinx.coroutines 会遍历 callerFrame 链表读取每层的 @De"
  },
  {
    "module": "第 03 章 · CPS 变换与字节码",
    "title": "3.4 协程启动全链路：从 Lambda 到 Dispatcher 拦截派发",
    "url": "pages/03-suspend-cps-bytecode.html#sec-3-4",
    "text": "3.4 协程启动全链路：从 Lambda 到 Dispatcher 拦截派发 把编译器的 CPS 状态机与运行时的调度器串联起来，只需记住下面这条 3 步黄金调用链（位于 Cancellable.kt 的 startCoroutineCancellable）： KOTLINkotlinx.coroutines/intrinsics/Cancellable.kt — 协程启动三连击 复制 internal fun &lt;R, T&gt; (suspend (R) -&gt; T).startCoroutineCancellable( receiver: R, completion: Continuation&lt;T&gt; ) = runSafely(completion) { // 第 1 步：createCoroutineUnintercepted() // 实例化协程 Lambda 编译生成的 SuspendLambda（它继承自 ContinuationImpl） // 第 2 步：intercepted() // 调用 context[ContinuationInterceptor].interceptContinuation(this)， // 把状态机包装成 Disp"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "4.1 回调桥接分水岭：suspendCoroutine vs suspendCancellableCoroutine",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-1",
    "text": "4.1 回调桥接分水岭：suspendCoroutine vs suspendCancellableCoroutine 在 Android 与 JVM 工程中，大量历史或底层 SDK（如 OkHttp Call.enqueue、高德/FusedLocation 定位、第三方登录支付、蓝牙 GATT、自定义 C++ JNI 回调）仍然基于异步监听接口。将它们封装为协程挂起函数时，标准库与扩展库提供了两个名字酷似的入口：kotlin.coroutines.suspendCoroutine 与 kotlinx.coroutines.suspendCancellableCoroutine。 核心能力与风险矩阵对比 对比维度 suspendCoroutine（Kotlin 标准库） suspendCancellableCoroutine（kotlinx.coroutines） 底层实现类 SafeContinuation（仅保证单次恢复语义） CancellableContinuationImpl（完整绑定父 Job 取消链） 响应协程取消 完全不响应！父 Job.cancel() 后依然死等底层回调触发 毫秒级响应：立即从挂起点抛出 CancellationException 唤醒上层 底层"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "核心能力与风险矩阵对比",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-1-compare",
    "text": "对比维度 suspendCoroutine（Kotlin 标准库） suspendCancellableCoroutine（kotlinx.coroutines） 底层实现类 SafeContinuation（仅保证单次恢复语义） CancellableContinuationImpl（完整绑定父 Job 取消链） 响应协程取消 完全不响应！父 Job.cancel() 后依然死等底层回调触发 毫秒级响应：立即从挂起点抛出 CancellationException 唤醒上层 底层资源清理 无取消回调机制，页面销毁后底层 Socket/定位器持续悬挂泄漏 提供 cont.invokeOnCancellation { ... } 联动"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "4.2 工业级回调桥接：invokeOnCancellation 与防重复 resume 三重防护",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-2",
    "text": "4.2 工业级回调桥接：invokeOnCancellation 与防重复 resume 三重防护 把一个异步回调 SDK 真正写到“零连接泄漏、零崩溃、支持取消联动”的工业级标准，必须同时做好以下三重防护： 取消联动清理（invokeOnCancellation）：注册取消处理器，一旦协程被取消，立即取消底层网络请求或反注册监听器。注意该回调可能在任意线程被触发，内部必须是线程安全、无阻塞且幂等的。 竞态取消资源释放（带 onCancellation 的 resume 重载）：设想网络线程刚拿到 Response（内含未关闭的 TCP 流）准备调用 cont.resume(response)，而主线程恰好在同一纳秒调用了 job.cancel()。如果用普通 cont.resume(response)，取消信号胜出导致 response 永远交不到调用者手里，连接池瞬间泄漏！使用带 onCancellation 参数的 resume(response) { response.close() } 后，框架会在竞态取消时自动回调关闭资源。 防重复 resume 幂等门卫：CancellableContinuation 严格遵循一次性契约（One-Shot）——对同一个 cont 调用两"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "生产级标杆实现：OkHttp 异步请求桥接与 CAS 防重入",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-2-okhttp",
    "text": "KOTLINOkHttpSuspendExt.kt — 三重防护标准桥接（Retrofit 2.6+ KotlinExtensions 同款思路） 复制 package com.example.app.network import kotlinx.coroutines.suspendCancellableCoroutine import okhttp3.Call import okhttp3.Callback import okhttp3.Response import java.io.IOException import java.util.concurrent.atomic.AtomicBoolean import kotlin"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "4.3 CancellableContinuationImpl 双原子 CAS 状态机内核深潜",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-3",
    "text": "4.3 CancellableContinuationImpl 双原子 CAS 状态机内核深潜 为什么 suspendCancellableCoroutine 既能保证极高的无锁并发性能，又能在“调用线程刚执行完 block(cont) 准备返回 COROUTINE_SUSPENDED”与“另一个回调线程已经极速调用 cont.resume(value)”并发竞争时绝对不丢信号？答案藏在 CancellableContinuationImpl 精妙的双原子字段（_decision + _state）无锁 CAS 状态机中。 核心字段与 CAS 仲裁逻辑源码精读 KOTLINkotlinx.coroutines/CancellableContinuationImpl.kt（核心 CAS 状态机提炼） 复制 internal open class CancellableContinuationImpl&lt;in T&gt;( override val delegate: Continuation&lt;T&gt;, resumeMode: Int ) : DispatchedTask&lt;T&gt;(resumeMode), CancellableContinuation&lt;T&"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "核心字段与 CAS 仲裁逻辑源码精读",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-3-source",
    "text": "KOTLINkotlinx.coroutines/CancellableContinuationImpl.kt（核心 CAS 状态机提炼） 复制 internal open class CancellableContinuationImpl&lt;in T&gt;( override val delegate: Continuation&lt;T&gt;, resumeMode: Int ) : DispatchedTask&lt;T&gt;(resumeMode), CancellableContinuation&lt;T&gt; { // 状态机 1：仲裁“是否真的需要挂起”（3 态：UNDECIDED=0 → SUSPENDE"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "4.4 超时控制内核与陷阱：withTimeout vs withTimeoutOrNull",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-4",
    "text": "4.4 超时控制内核与陷阱：withTimeout vs withTimeoutOrNull 在网络请求、锁等待或硬件交互中，我们经常需要给挂起代码块设置硬性超时上限。kotlinx.coroutines 提供了 withTimeout(timeMillis) 与 withTimeoutOrNull(timeMillis)，它们底层都基于继承自 ScopeCoroutine 的 TimeoutCoroutine，通过当前调度器的 Delay.invokeOnTimeout() 注册定时器，在到期时调用 cancelCoroutine(TimeoutCancellationException(...)) 触发协作式取消。 两大线上高发陷阱与标准防御范式 🚨 陷阱 1：TimeoutCancellationException 是 CancellationException 的子类！ 这带来一个极其反直觉的后果：如果你在一个外层协程里写了 withTimeout(2000) { fetchOptionalAd() } 而没有 try-catch，超时抛出的 TimeoutCancellationException 会被协程框架当作正常取消异常，它不会触发 CoroutineExceptio"
  },
  {
    "module": "第 04 章 · 可取消续体与超时内核",
    "title": "两大线上高发陷阱与标准防御范式",
    "url": "pages/04-cancellable-continuation-timeout.html#sec-4-4-trap",
    "text": "🚨 陷阱 1：TimeoutCancellationException 是 CancellationException 的子类！ 这带来一个极其反直觉的后果：如果你在一个外层协程里写了 withTimeout(2000) { fetchOptionalAd() } 而没有 try-catch，超时抛出的 TimeoutCancellationException 会被协程框架当作正常取消异常，它不会触发 CoroutineExceptionHandler，也不会报 Crash，而是把当前正在运行的整个外层协程静默掐死——后续关键业务代码直接凭空消失，线上排查极度痛苦！ 铁律：95% 的业务场景请无脑首选 withTimeoutOrNu"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "5.1 四大内置调度器与 Main vs Main.immediate 帧级差异",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-1",
    "text": "5.1 四大内置调度器与 Main vs Main.immediate 帧级差异 CoroutineDispatcher 继承自 ContinuationInterceptor，其核心职责非常纯粹：在协程启动或挂起恢复时，通过 interceptContinuation() 把原始 Continuation 包装成 DispatchedContinuation，决定是原地同步执行还是投递到目标线程池/消息队列异步执行。 四大内置调度器核心参数对比矩阵 调度器 底层线程引擎 默认并发上限 核心适用负载 工程禁忌 Dispatchers.Main Android Handler(Looper.getMainLooper()) 1（主线程） UI 渲染、StateFlow/LiveData 更新、View 操作 严禁磁盘 I/O、数据库读写、大 JSON 解析（引发 ANR/掉帧） Dispatchers.Main.immediate 同上，重写 isDispatchNeeded() 判断当前 Looper 1（主线程） viewModelScope / lifecycleScope 默认调度器，免去冗余 Handler.post 在 RecyclerView 滚动/布局回调内同步重入需防"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "四大内置调度器核心参数对比矩阵",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-1-overview",
    "text": "调度器 底层线程引擎 默认并发上限 核心适用负载 工程禁忌 Dispatchers.Main Android Handler(Looper.getMainLooper()) 1（主线程） UI 渲染、StateFlow/LiveData 更新、View 操作 严禁磁盘 I/O、数据库读写、大 JSON 解析（引发 ANR/掉帧） Dispatchers.Main.immediate 同上，重写 isDispatchNeeded() 判断当前 Looper 1（主线程） viewModelScope / lifecycleScope 默认调度器，免去冗余 Handler.post 在 RecyclerView 滚动/布局回调内同步重入"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "Dispatchers.Main vs Dispatchers.Main.immediate：差之毫厘，掉帧一帧",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-1-main-immediate",
    "text": "在 Android 上，即便当前代码已经运行在主线程，launch(Dispatchers.Main) 的 isDispatchNeeded() 依然返回 true，强制调用 handler.post(block) 把代码块排到主线程 MessageQueue 尾部——如果此时队列里正排着一次 Choreographer 绘制回调，你的 Loading 状态更新会被白白推迟到下一帧（+16.6ms，高刷屏 +8.3ms），甚至引发界面闪白！ 而 Dispatchers.Main.immediate 通过检查 Looper.myLooper() != handler.looper：如果已在主线程，直接返回 false，零排队原地同步立"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "5.2 Default 与 IO 共享 CoroutineScheduler：CPU/Blocking 双态弹性扩容",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-2",
    "text": "5.2 Default 与 IO 共享 CoroutineScheduler：CPU/Blocking 双态弹性扩容 许多开发者误以为 Dispatchers.Default 和 Dispatchers.IO 是两个彼此隔离的 Java ThreadPoolExecutor。事实恰恰相反：在 kotlinx.coroutines 底层，它们由同一个高性能线程池引擎 CoroutineScheduler（全局实例 DefaultScheduler）统一调度！ 为什么要共享同一个线程池？（“零物理线程切换”黑科技） 思考最典型的业务链路：在 Default 解析请求参数 → withContext(Dispatchers.IO) 读本地文件 → 返回 Default 做数据聚合。如果两者是两个独立线程池，每次 withContext 都必然伴随两次操作系统线程上下文切换、内核态 futex 唤醒与 CPU L1/L2 Cache 失效。 由于共享 CoroutineScheduler，Default 与 IO 的唯一区别只是任务携带的元数据标记（TaskContext.taskMode）： TASK_NON_BLOCKING（Default）：受限于 corePoolSize（CPU 核"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "为什么要共享同一个线程池？（“零物理线程切换”黑科技）",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-2-why-share",
    "text": "思考最典型的业务链路：在 Default 解析请求参数 → withContext(Dispatchers.IO) 读本地文件 → 返回 Default 做数据聚合。如果两者是两个独立线程池，每次 withContext 都必然伴随两次操作系统线程上下文切换、内核态 futex 唤醒与 CPU L1/L2 Cache 失效。 由于共享 CoroutineScheduler，Default 与 IO 的唯一区别只是任务携带的元数据标记（TaskContext.taskMode）： TASK_NON_BLOCKING（Default）：受限于 corePoolSize（CPU 核数）个并发许可（CPU Permits），由一个 64 位"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "5.3 WorkQueue 本地/全局队列与 Work-Stealing 算法深潜",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-3",
    "text": "5.3 WorkQueue 本地/全局队列与 Work-Stealing 算法深潜 传统 Java ThreadPoolExecutor 所有线程争抢同一把全局阻塞队列锁（ReentrantLock），在协程这种“微秒级超高频小任务”场景下锁竞争会成为灾难。CoroutineScheduler 借鉴 Go Runtime 调度器与 ForkJoinPool，为每个 Worker 配备了专属的无锁本地队列与工作窃取算法。 CoroutineScheduler 共享线程池 &amp; Work-Stealing 工作窃取引擎架构 Dispatchers.Default TASK_NON_BLOCKING · Permits = CPU 核数 Dispatchers.IO TASK_PROBABLY_BLOCKING · max(64, CPU) IO.limitedParallelism(N) 独立并发视图 · 不受全局 64 上限挤压 globalCpuQueue (LockFreeTaskQueue · FIFO) 外部线程提交或本地队列溢出时的 CPU 计算任务全局无锁队列 globalBlockingQueue (LockFreeTaskQueue · FIFO) 阻塞型 I/O"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "Worker 拉取任务的 5 级优先级逻辑",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-3-priority",
    "text": "优先命中 lastScheduledTask（LIFO 热点单槽）：刚刚由当前 Worker 派发出的续体任务，其局部变量对象仍在当前 CPU 核心的 L1 Cache 中，立即消费可获得极致的缓存局部性。 本地无锁环形数组 WorkQueue[128]（FIFO）：每个 Worker 独享固定 128 容量的 AtomicReferenceArray&lt;Task?&gt;，本线程读写几乎零竞争；满 128 时批量卸载一半到全局队列。 周期性检查全局队列防饥饿：避免本地 LIFO 乒乓调度把全局队列中的老任务饿死，调度器按步长周期性优先拉取 globalCpuQueue / globalBlockingQueue。 随机窃取其他"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "5.4 limitedParallelism() 并发视图隔离与线程池治理",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-4",
    "text": "5.4 limitedParallelism() 并发视图隔离与线程池治理 从 kotlinx.coroutines 1.6+ 引入 CoroutineDispatcher.limitedParallelism(parallelism: Int, name: String?) 起，官方正式推荐用它取代手动创建 Executors.newFixedThreadPool().asCoroutineDispatcher()——既无需手动 close() 防线程泄漏，又能在空闲时自动归还线程给全局 CoroutineScheduler。 关键区别：IO.limitedParallelism 舱壁隔离 vs Default.limitedParallelism KOTLINAppDispatchers.kt — 慢 I/O 舱壁隔离、CPU 限流与单线程串行状态机 复制 package com.example.app.concurrency import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.ExperimentalCoroutinesApi object AppDispatchers { // 1. 慢磁盘 / 核心"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "关键区别：IO.limitedParallelism 舱壁隔离 vs Default.limitedParallelism",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-4-code",
    "text": "KOTLINAppDispatchers.kt — 慢 I/O 舱壁隔离、CPU 限流与单线程串行状态机 复制 package com.example.app.concurrency import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.ExperimentalCoroutinesApi object AppDispatchers { // 1. 慢磁盘 / 核心数据库舱壁隔离： // Dispatchers.IO.limitedParallelism(N) 底层直接基于 UnlimitedIoScheduler 创建独立视图！ // 即便其他业务把全局 Di"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "5.5 Android HandlerDispatcher 源码与 Unconfined 三大陷阱",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-5",
    "text": "5.5 Android HandlerDispatcher 源码与 Unconfined 三大陷阱 HandlerContext 源码：SPI 加载、VSYNC 异步消息与 delay() 防泄漏 引入 kotlinx-coroutines-android 后，Dispatchers.Main 经由 ServiceLoader 读取 AndroidDispatcherFactory，构建 HandlerContext： KOTLINkotlinx.coroutines/android/HandlerDispatcher.kt（核心源码精读） 复制 // 1. 创建异步 Handler：API 28+ 调用 Handler.createAsync，消息标记 FLAG_ASYNCHRONOUS， // 可绕过 ViewRootImpl 绘制同步屏障（SyncBarrier），大幅降低 UI 恢复调度延迟！ internal fun Looper.asHandler(async: Boolean): Handler { if (!async) return Handler(this) if (Build.VERSION.SDK_INT &gt;= 28) { return Handler."
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "HandlerContext 源码：SPI 加载、VSYNC 异步消息与 delay() 防泄漏",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-5-handler",
    "text": "引入 kotlinx-coroutines-android 后，Dispatchers.Main 经由 ServiceLoader 读取 AndroidDispatcherFactory，构建 HandlerContext： KOTLINkotlinx.coroutines/android/HandlerDispatcher.kt（核心源码精读） 复制 // 1. 创建异步 Handler：API 28+ 调用 Handler.createAsync，消息标记 FLAG_ASYNCHRONOUS， // 可绕过 ViewRootImpl 绘制同步屏障（SyncBarrier），大幅降低 UI 恢复调度延迟！ internal fun"
  },
  {
    "module": "第 05 章 · 调度器与工作窃取内核",
    "title": "Dispatchers.Unconfined 底层机制与三大生产陷阱",
    "url": "pages/05-dispatchers-workstealing.html#sec-5-5-unconfined",
    "text": "Dispatchers.Unconfined 的 isDispatchNeeded() 恒返回 false。它在首个挂起点之前同步跑在调用者线程；一旦真正挂起后恢复，会直接跑在调用 continuation.resume() 的那个线程上（例如 delay() 恢复后会跑到全局单线程定时器 kotlinx.coroutines.DefaultExecutor！）。 🚨 生产业务严禁误用 Dispatchers.Unconfined 的三大根因 线程漂移触发 UI 崩溃：主线程启动 launch(Dispatchers.Unconfined)，经一次 delay(100) 后突然运行在 DefaultExecutor 线程，下一行更新"
  },
  {
    "module": "第 06 章 · 协作式取消与 Job 状态机",
    "title": "6.1 JobSupport 6 大生命周期状态机源码深潜",
    "url": "pages/06-cooperative-cancellation.html#sec-6-1",
    "text": "6.1 JobSupport 6 大生命周期状态机源码深潜 在 kotlinx.coroutines 中，几乎所有协程（StandaloneCoroutine、DeferredCoroutine、ScopeCoroutine）与 Job() / SupervisorJob() 都继承自核心基类 JobSupport。它的整个并发生命周期只靠一个无锁原子引用 private val _state = atomic&lt;Any?&gt;(...) 驱动，涵盖 6 大逻辑状态与 3 个对外只读属性（isActive、isCompleted、isCancelled）： JobSupport 6 大状态属性与内部 _state 对象映射 逻辑状态 isActive isCompleted isCancelled _state 内部存储的真实对象 New（仅 LAZY 启动） false false false Empty(isActive = false) 或 InactiveNodeList Active（运行中） true false false Empty(isActive = true) 或 NodeList（挂载了子 Job/完成回调） Completing（等子完成） true "
  },
  {
    "module": "第 06 章 · 协作式取消与 Job 状态机",
    "title": "JobSupport 6 大状态属性与内部 _state 对象映射",
    "url": "pages/06-cooperative-cancellation.html#sec-6-1-table",
    "text": "逻辑状态 isActive isCompleted isCancelled _state 内部存储的真实对象 New（仅 LAZY 启动） false false false Empty(isActive = false) 或 InactiveNodeList Active（运行中） true false false Empty(isActive = true) 或 NodeList（挂载了子 Job/完成回调） Completing（等子完成） true false false Finishing(rootCause = null, isCompleting = true) Canc"
  },
  {
    "module": "第 06 章 · 协作式取消与 Job 状态机",
    "title": "6.2 协作式取消原语：isActive / ensureActive() / yield() 深度对比",
    "url": "pages/06-cooperative-cancellation.html#sec-6-2",
    "text": "6.2 协作式取消原语：isActive / ensureActive() / yield() 深度对比 Kotlin 协程的取消完全是协作式（Cooperative）的：调用 job.cancel() 不会粗暴杀死正在运行代码的底层线程，而只是通过 CAS 把 JobSupport._state 切换为 Cancelling 并回调注册在 NodeList 中的取消监听器（如 CancellableContinuationImpl）。如果协程正在埋头执行纯 CPU 密集计算（如大图滤镜、解析百万行 CSV）且从未检查取消状态或调用挂起函数，它会一直跑到自然结束，页面关闭后仍在后台空转烧电！ 四大协作检查点对比表 检查原语 是否挂起 取消时行为 底层实现与性能开销 最佳使用场景 while (isActive) 否 返回 false，优雅跳出循环（不抛异常） 读一次 coroutineContext[Job]?.isActive（极低开销） 轮询循环、希望在循环退出后直接紧跟收尾逻辑而不走异常路径 ensureActive() 否 若 !isActive 立刻抛出 JobCancellationException 一行状态判断，极低开销 大循环内部快速响应取消、立即中止后续冗余计算 "
  },
  {
    "module": "第 06 章 · 协作式取消与 Job 状态机",
    "title": "四大协作检查点对比表",
    "url": "pages/06-cooperative-cancellation.html#sec-6-2-primitives",
    "text": "检查原语 是否挂起 取消时行为 底层实现与性能开销 最佳使用场景 while (isActive) 否 返回 false，优雅跳出循环（不抛异常） 读一次 coroutineContext[Job]?.isActive（极低开销） 轮询循环、希望在循环退出后直接紧跟收尾逻辑而不走异常路径 ensureActive() 否 若 !isActive 立刻抛出 JobCancellationException 一行状态判断，极低开销 大循环内部快速响应取消、立即中止后续冗余计算 yield() 是 先检查取消（抛异常），再主动将当前续体重新投递到调度器队尾让出线程 中等开销（触发一次 Dispatcher.dispatch 重排） 在单线"
  },
  {
    "module": "第 06 章 · 协作式取消与 Job 状态机",
    "title": "6.3 NonCancellable：在 finally 中安全执行挂起清理的唯一正解",
    "url": "pages/06-cooperative-cancellation.html#sec-6-3",
    "text": "6.3 NonCancellable：在 finally 中安全执行挂起清理的唯一正解 当一个协程被取消进入 Cancelling 状态并跳转到 finally 代码块时，isActive 已经变为 false。如果你在 finally 中直接调用普通的挂起函数（例如关闭数据库事务 db.rollbackSuspend()、落盘 checkpoint 日志、发送退房报文），这些挂起函数在入口处会瞬间检测到当前 Job 处于 Cancelling 状态，从而立刻再次抛出 CancellationException，导致清理逻辑半途夭折！ 解决方案是将 finally 中的短耗时挂起清理代码包裹在 withContext(NonCancellable) 中。NonCancellable 是一个特殊的单例 Job 实现：它的 isActive 恒返回 true、cancel() 为空操作，从而临时赋予清理代码一个不受父取消状态阻断的执行窗口。 KOTLINBatchProcessor.kt — ensureActive 协作响应 + NonCancellable 完整清理 复制 package com.example.app.sync import kotlinx.coroutines.D"
  },
  {
    "module": "第 06 章 · 协作式取消与 Job 状态机",
    "title": "6.4 切忌在 cancel() 后复用已取消的 Scope：cancel() vs cancelChildren()",
    "url": "pages/06-cooperative-cancellation.html#sec-6-4",
    "text": "6.4 切忌在 cancel() 后复用已取消的 Scope：cancel() vs cancelChildren() 观察图 6-1 的状态机终态铁律：Job 的 Cancelled 状态是永久不可逆的！在下拉刷新、实时搜索重置、切换账号或重连 WebSocket 等业务中，许多工程师会随手对一个自定义 CoroutineScope 调用 scope.cancel() 来取消正在进行的旧任务，随后在用户再次点击时继续调用 scope.launch { ... }。 结果极其诡异：新启动的协程不会报错、不会崩溃，但里面的代码一行都不会执行——全部静默蒸发！原因在于 scope.launch 将新协程挂到已经处于 Cancelled 终态的父 Job 下，新协程在 initParentJob 阶段就被瞬间连带取消。 反例 ❌scope.cancel() 杀死整个 Scope 导致无法复用 复制 class SearchController { private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate) fun onQueryChanged(q: String) { scope.canc"
  },
  {
    "module": "第 07 章 · 异常传播与 Supervisor",
    "title": "7.1 CancellationException 静默吞并规则与“吞取消”致命反模式",
    "url": "pages/07-exception-supervisor.html#sec-7-1",
    "text": "7.1 CancellationException 静默吞并规则与“吞取消”致命反模式 在 kotlinx.coroutines 异常状态机中，CancellationException 享有独一无二的特权：它代表“正常的协同取消信号”，而非“业务崩溃故障”。翻看 JobSupport.childCancelled(cause: Throwable) 源码，第一行就是 if (cause is CancellationException) return true——也就是说： 当子协程抛出 CancellationException 时，父协程认为这是一次预期内的正常撤销，不会取消父协程自己，也不会连累兄弟协程，更不会触发 CoroutineExceptionHandler。 正因如此，一旦你在挂起函数内写了宽泛的 try { ... } catch (e: Exception) { ... } 或直接调用标准库的 runCatching { suspendCall() }，由于 CancellationException 继承自 IllegalStateException（即 Exception 子类），它会被你静默吃掉——取消信号凭空断裂，协程伪装成正常运行继续往下执行，在页面销"
  },
  {
    "module": "第 07 章 · 异常传播与 Supervisor",
    "title": "7.2 双向异常传播机制与 SupervisorJob / supervisorScope 隔离边界",
    "url": "pages/07-exception-supervisor.html#sec-7-2",
    "text": "7.2 双向异常传播机制与 SupervisorJob / supervisorScope 隔离边界 普通 Job（包括 coroutineScope {}）遵循“一损俱损”的原子事务语义：只要任意一个子协程抛出非 CancellationException 异常，就会触发双向级联风暴——先沿 parentHandle 向上通知父协程（parent.childCancelled(cause) 返回 true 并取消父协程），父协程再沿 NodeList 向下广播取消全部兄弟协程，等所有子协程清理完毕后，异常继续向上汇报直到顶层作用域。 而在首页多模块并行加载、多渠道数据聚合等场景中，我们往往需要故障隔离（Fault Isolation）：Banner 接口失败不应连累商品推荐列表被取消。此时必须使用 SupervisorJob 或 supervisorScope，它在源码中仅重写了一行核心逻辑：override fun childCancelled(cause: Throwable): Boolean = false，从而单向截断“子异常向上传染给父与兄弟”的路径（但父级调用 cancel() 依然会正常向下级联取消所有子协程！）。 A. 普通 Job / coroutineScop"
  },
  {
    "module": "第 07 章 · 异常传播与 Supervisor",
    "title": "经典灾难误用：为什么 scope.launch(SupervisorJob()) 完全无法隔离兄弟协程？",
    "url": "pages/07-exception-supervisor.html#sec-7-2-pitfall",
    "text": "KOTLINSupervisorPitfall.kt — 传参 SupervisorJob() 的双重灾难剖析 复制 // ❌ 灾难反模式：把 SupervisorJob() 当参数传给单个 launch！ scope.launch(SupervisorJob()) { // 真实父子链： // 匿名 SupervisorJob() &lt;-- 覆盖了原 scope 的 Job，彻底切断页面销毁取消链！ // └── 当前外层 launch（它自身是个普通的 StandaloneCoroutine / 普通 Job！） // ├── childA (launch) // 它们的直接父节点是外层普通 launch，不是 Superv"
  },
  {
    "module": "第 07 章 · 异常传播与 Supervisor",
    "title": "7.3 CoroutineExceptionHandler 生效 3 铁律与 async 根/子异常差异",
    "url": "pages/07-exception-supervisor.html#sec-7-3",
    "text": "7.3 CoroutineExceptionHandler 生效 3 铁律与 async 根/子异常差异 CoroutineExceptionHandler（CEH）是协程最后的未捕获异常兜底防线（类似 Thread.UncaughtExceptionHandler），用于记录日志、上报崩溃监控，而不能用于业务恢复。线上频发“配了 CEH 照样崩溃”的根因，在于违背了以下 3 条铁律之一： ⚖️ CoroutineExceptionHandler 生效 3 铁律（缺一不可） 只处理“未捕获的根异常”：CEH 必须挂载在顶层根协程（CoroutineScope）或 SupervisorJob 的直接子协程上。若挂载在普通子协程（如 scope.launch { launch(ceh) { throw ... } }），子协程永远将异常委托给父协程，自身的 ceh 永远不会被调用！ 只对自动传播异常的构建器生效（launch / actor）：对根 async 无效，因为根 async 将异常封存在 Deferred 内部延迟到 await() 处抛出，由调用方 try-catch 负责。 永远不会拦截 CancellationException：取消信号被 JobSupport 静默吸"
  },
  {
    "module": "第 07 章 · 异常传播与 Supervisor",
    "title": "最隐蔽陷阱：async 根协程 vs 普通子协程异常对照",
    "url": "pages/07-exception-supervisor.html#sec-7-3-async",
    "text": "async 所处层级 不调用 await() 时异常去向 try { d.await() } catch 能否防止父取消？ 底层源码原理 根协程 / Supervisor 直接子（scope.async {} 或 supervisorScope { async {} }） 异常静默封存在 Deferred 中彻底丢失（不触发 CEH，不崩溃） 可以，try-catch 精准捕获且不连累兄弟 无普通父 Job 接管，异常只暴露给 await() 调用方 普通子协程（coroutineScope { async {} } 或 launch { async {} }） 立刻向上传播取消父协程与全部兄弟（即使从未调用 await()） 不能"
  },
  {
    "module": "第 07 章 · 异常传播与 Supervisor",
    "title": "7.4 交互式实验室：协程异常与取消传播模拟器",
    "url": "pages/07-exception-supervisor.html#sec-7-4",
    "text": "7.4 交互式实验室：协程异常与取消传播模拟器 自由组合下方的作用域结构、协程构建器、抛出异常类型与 CEH 挂载位置，实时推演父协程、兄弟协程的最终状态、CEH 是否触发以及生产避坑结论： ⚡ Exception &amp; Cancellation Propagation Simulator 基于 kotlinx.coroutines 1.9 JobSupport 状态机规则 1. 作用域 / 父容器结构 普通 CoroutineScope(Job()) CoroutineScope(SupervisorJob()) / viewModelScope 局部挂起块 coroutineScope { } 局部挂起块 supervisorScope { } ❌ 误用 scope.launch(SupervisorJob()) { 子协程 } 2. 异常发生于哪个构建器 直接子 launch { throw ... } 子 async { throw ... } + 调用 await() 子 async { throw ... }（未调用 await） 3. 抛出的异常类型 普通业务异常 (IOException / RuntimeException) CancellationExcep"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "8.1 Flow 冷流本质、Context Preservation 与 flowOn 线程切换源码",
    "url": "pages/08-flow-channel-synergy.html#sec-8-1",
    "text": "8.1 Flow 冷流本质、Context Preservation 与 flowOn 线程切换源码 Flow&lt;T&gt; 是建立在 Kotlin 协程挂起机制之上的声明式异步冷数据流（Cold Stream）。剥开所有操作符的封装，Flow 的接口定义极其朴素——只有唯一一个挂起方法 suspend fun collect(collector: FlowCollector&lt;T&gt;)。 所谓冷流，意味着 flow { emit(x) } 仅仅构造了一个普通 Lambda 包装对象，在没有调用末端操作符（collect / first / toList / launchIn）之前，上游代码一行都不会执行；且每新增一个收集者，都会从头独立启动一次完整的生产流程。 上下文保持约束（Context Preservation）与 flowOn 双协程解耦 为了确保下游消费者始终在自己期望的调度器（如 Dispatchers.Main）安全接收数据，SafeCollector 在每次 emit() 时都会校验 currentContext === collectContext。一旦在 flow {} 内部强行 withContext(Dispatchers.IO) { emit("
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "上下文保持约束（Context Preservation）与 flowOn 双协程解耦",
    "url": "pages/08-flow-channel-synergy.html#sec-8-1-context-preservation",
    "text": "为了确保下游消费者始终在自己期望的调度器（如 Dispatchers.Main）安全接收数据，SafeCollector 在每次 emit() 时都会校验 currentContext === collectContext。一旦在 flow {} 内部强行 withContext(Dispatchers.IO) { emit(v) }，运行时会立刻抛出 IllegalStateException: Flow invariant is violated！ 官方唯一正确的上游切线程方式是 flowOn(dispatcher)：它只作用于其上游的所有操作符，底层通过 ChannelFlowOperatorImpl 架设一条异步生产者协程 "
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "8.2 背压与并发转换操作符深度对比矩阵",
    "url": "pages/08-flow-channel-synergy.html#sec-8-2",
    "text": "8.2 背压与并发转换操作符深度对比矩阵 当上游生产速率远超下游消费速率（例如每秒 60 帧传感器采样或高频用户输入）时，背压操作符直接决定了 App 的流畅度与内存水位： 操作符 是否保留全部数据 下游正处理旧值时来新值怎么办？ 上下游是否并发 经典生产场景 默认（无背压符） 100% 保留 上游 emit() 挂起，直到下游 collect 处理完当前值 否（串行） 普通有序流处理、强一致数据库写入 buffer(capacity) 100% 保留（满时挂起上游） 新值写入 Channel 缓冲区，下游按序逐条处理，不丢数据 是（显著降低总耗时） 生产者与消费者都耗时，但每条记录都不能丢（如日志批量入库） conflate() 丢弃中间积压值 底层等价 buffer(CONFLATED)：下游跑完当前项，缓冲槽只覆盖保留最新一条 是 股票行情刷新、下载进度条、GPS 定位坐标渲染 collectLatest {} 丢弃 + 中断旧处理 立刻取消正在执行的下游旧代码块，马上重启执行最新值！ 是 实时搜索联想、筛选条件快速切换（旧计算立即止损） flatMapLatest {} 取消旧子流 上游来新值时，立刻取消上一个映射出的内层 Flow，切换收集新内层流 是 用户切换 Tab /"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "8.3 热流 StateFlow vs SharedFlow 与 stateIn / shareIn 黄金配置",
    "url": "pages/08-flow-channel-synergy.html#sec-8-3",
    "text": "8.3 热流 StateFlow vs SharedFlow 与 stateIn / shareIn 黄金配置 冷流每次订阅都重新执行上游逻辑，这在多界面共享状态或配置变更旋转屏幕时非常浪费。热流（Hot Flow）即使没有订阅者也可独立存在，并支持多播广播。 StateFlow vs SharedFlow 核心参数对照 特性维度 StateFlow&lt;T&gt; SharedFlow&lt;T&gt; 定位本质 状态容器（始终持有唯一最新快照 .value），全面替代 LiveData 通用热事件广播总线（可配置重放历史、缓冲容量与溢出策略） 初始值要求 必须提供初始值（消除可空与未初始化焦虑） 不需要初始值 核心等价参数 replay = 1, extraBufferCapacity = 0, onBufferOverflow = DROP_OLDEST 默认 replay = 0, extraBufferCapacity = 0, onBufferOverflow = SUSPEND 去重语义（Equality） 内置防抖去重（equals() 相等的值不会再次发射！） 不去重，相同值连续发射全量送达 并发原子更新 提供 _state.update { it.copy(.."
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "StateFlow vs SharedFlow 核心参数对照",
    "url": "pages/08-flow-channel-synergy.html#sec-8-3-matrix",
    "text": "特性维度 StateFlow&lt;T&gt; SharedFlow&lt;T&gt; 定位本质 状态容器（始终持有唯一最新快照 .value），全面替代 LiveData 通用热事件广播总线（可配置重放历史、缓冲容量与溢出策略） 初始值要求 必须提供初始值（消除可空与未初始化焦虑） 不需要初始值 核心等价参数 replay = 1, extraBufferCapacity = 0, onBufferOverflow = DROP_OLDEST 默认 replay = 0, extraBufferCapacity = 0, onBufferOverflow = SUSPEND 去重语义（Equality） 内置防抖去重（equals"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "ViewModel 标准范式：WhileSubscribed(5_000) 与不可变封装",
    "url": "pages/08-flow-channel-synergy.html#sec-8-3-statein",
    "text": "KOTLINFeedViewModel.kt — 单向数据流（UDF）+ 5 秒旋转保活 + 避免暴露可变流 复制 package com.example.app.ui import androidx.lifecycle.ViewModel import androidx.lifecycle.viewModelScope import kotlinx.coroutines.channels.BufferOverflow import kotlinx.coroutines.flow.MutableSharedFlow import kotlinx.coroutines.flow.SharedFlow import kotlinx.co"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "8.4 Android 生命周期感知收集：repeatOnLifecycle 彻底替代 launchWhenStarted",
    "url": "pages/08-flow-channel-synergy.html#sec-8-4",
    "text": "8.4 Android 生命周期感知收集：repeatOnLifecycle 彻底替代 launchWhenStarted 早期 androidx.lifecycle 中的 launchWhenStarted 已被 Google 正式废弃（Deprecated）：因为它在界面退后台进入 STOPPED 时，仅用 PausingDispatcher 暂停协程体而不取消上游流——导致上游的 GPS 定位、WebSocket 长连接或数据库监听在后台依然全速空转耗电！ 现代 Android 工程必须统一使用 repeatOnLifecycle(Lifecycle.State.STARTED)（Jetpack Compose 中直接使用 collectAsStateWithLifecycle()）：进入 STARTED 自动启动收集，退至 STOPPED 立即取消收集协程并通知上游停流，回到前台再自动恢复。 KOTLINFeedFragment.kt — viewLifecycleOwner + repeatOnLifecycle 并发收集多条 Flow 复制 override fun onViewCreated(view: View, savedInstanceState: Bundle?"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "8.5 Channel 并发队列与 callbackFlow 异步回调流桥接",
    "url": "pages/08-flow-channel-synergy.html#sec-8-5",
    "text": "8.5 Channel 并发队列与 callbackFlow 异步回调流桥接 与面向声明式数据变换的 Flow 不同，Channel&lt;T&gt; 是基于 CSP 模型的热并发通信管道（类似挂起版 BlockingQueue）：每条消息只会被唯一一个消费者领走（点对点 / 多 Worker 竞争消费 Fan-out，而非多播广播）。 Channel 四大缓冲区容量模式 Channel.RENDEZVOUS（容量 0，默认）：严格握手交接，send() 与 receive() 必须同时就绪，否则先到者挂起。 Channel.BUFFERED（默认容量 64）：满 64 时 send() 挂起，适合绝大多数生产-消费缓冲与一次性 UI 事件通道。 Channel.CONFLATED（容量 1 + 覆盖旧值）：send() 永不挂起，新值覆盖未消费的旧值。 Channel.UNLIMITED（无界链表）：send() 永不挂起，但消费者过慢会引发 OOM，生产慎用。 callbackFlow 标准写法：严禁遗漏 awaitClose KOTLINNetworkMonitor.kt — 将多值回调 SDK 桥接为支持自动反注册的冷 Flow 复制 package com.example."
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "Channel 四大缓冲区容量模式",
    "url": "pages/08-flow-channel-synergy.html#sec-8-5-capacity",
    "text": "Channel.RENDEZVOUS（容量 0，默认）：严格握手交接，send() 与 receive() 必须同时就绪，否则先到者挂起。 Channel.BUFFERED（默认容量 64）：满 64 时 send() 挂起，适合绝大多数生产-消费缓冲与一次性 UI 事件通道。 Channel.CONFLATED（容量 1 + 覆盖旧值）：send() 永不挂起，新值覆盖未消费的旧值。 Channel.UNLIMITED（无界链表）：send() 永不挂起，但消费者过慢会引发 OOM，生产慎用。 callbackFlow 标准写法：严禁遗漏 awaitClose KOTLINNetworkMonitor.kt — 将多值回调 SDK"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "callbackFlow 标准写法：严禁遗漏 awaitClose",
    "url": "pages/08-flow-channel-synergy.html#sec-8-5-callbackflow",
    "text": "KOTLINNetworkMonitor.kt — 将多值回调 SDK 桥接为支持自动反注册的冷 Flow 复制 package com.example.app.network import android.net.ConnectivityManager import android.net.Network import kotlinx.coroutines.channels.awaitClose import kotlinx.coroutines.flow.Flow import kotlinx.coroutines.flow.callbackFlow import kotlinx.coroutines.flow.conflate"
  },
  {
    "module": "第 08 章 · Flow 冷热流与 Channel",
    "title": "8.6 交互式实验室：Flow 背压与冷热流架构决策器",
    "url": "pages/08-flow-channel-synergy.html#sec-8-6",
    "text": "8.6 交互式实验室：Flow 背压与冷热流架构决策器 根据业务场景选择数据语义、生产/消费速率比、多订阅共享策略，即时生成最优的响应式流选型、生命周期收集建议与可直接落地的 Kotlin 代码模板： 🌊 Flow Backpressure &amp; Hot/Cold Strategy Decider Android / Kotlin 架构选型助手 1. 核心业务数据语义 持续 UI 状态快照（加载中 / 列表 / 错误） 一次性 UI 指令（Toast / 弹窗 / 页面跳转） 实时输入联想 / 筛选条件防抖搜索 高频传感器 / 股票行情 / 进度条推送 第三方多值回调 SDK（定位 / 网络 / BLE） 2. 生产 vs 消费速率关系 速率均衡，每条数据必须完整处理 上游极快且数据不可丢失（如落盘日志） 上游极快，只需渲染最新状态即可 新请求到达时应立即中断旧任务 3. 多界面共享与屏幕旋转策略 ViewModel 内共享 + 旋转保活 + 后台停流 单次按需拉取，无需跨界面共享 进程级全局常驻广播（多页面实时监听） 首选核心载体 -- 推荐背压操作符 -- 推荐生命周期收集 -- KOTLIN推荐架构模板代码 // 选择上方参数自动生成模板..."
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "9.1 为什么 synchronized 内不能挂起与线程池饥饿危机",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-1",
    "text": "9.1 为什么 synchronized 内不能挂起与线程池饥饿危机 在传统 Java 多线程开发中，开发者习惯随手用 synchronized(lock) 或 ReentrantLock 保护临界区共享状态。但在协程并发体系里，将传统内核态阻塞锁带入挂起世界会引发两类严重事故： 编译期直接受阻（Monitor 线程归属冲突）：JVM 的 monitorenter / monitorexit 字节码严格绑定同一条操作系统线程。而协程在 suspend 挂起前可能运行在 worker-1，挂起恢复后可能被调度到 worker-3——如果在 worker-3 上尝试释放 worker-1 持有的 Monitor 锁，JVM 会直接抛出 IllegalMonitorStateException！因此 Kotlin 编译器直接禁止在 synchronized {} 内联块中调用挂起函数。 运行期线程池饥饿（Thread Starvation）：即便你在 synchronized 块内不写挂起函数，假设有 64 个协程在 Dispatchers.Default（8 核设备仅 8 条 Worker 线程）上竞争同一把重型 synchronized 锁。等锁的协程会直接把 8 条物理 Worker"
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "9.2 Mutex 无锁 CAS 协程锁与 Semaphore 并发限流内核",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-2",
    "text": "9.2 Mutex 无锁 CAS 协程锁与 Semaphore 并发限流内核 kotlinx.coroutines.sync 提供了两把专为协程打造的非阻塞挂起同步原语：互斥锁 Mutex（排他访问）与信号量 Semaphore（并发度限流）。 翻看 kotlinx.coroutines 1.7+ 源码会发现一个极其优雅的架构统一：MutexImpl 直接继承自 SemaphoreImpl(permits = 1)！其底层通过无锁 CAS 分段链表（SemaphoreSegment）维护等待协程的 CancellableContinuation 队列： 当锁空闲时，tryLock() 通过一次无锁 CAS 把 _availablePermits 从 1 减为 0，零挂起、零对象分配直接进入临界区。 当锁被占用时，竞争协程将自身的 CancellableContinuation 通过 CAS 挂入等待队列后立即挂起并归还物理线程（并且等待期间完全支持协程取消！）。 持锁协程执行完毕调用 unlock() 时，直接 CAS 唤醒队头的下一个等待协程继续执行。 生产实战 1：Mutex.withLock 解决并发 401 Token 刷新风暴 KOTLINTokenRefresher.kt"
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "生产实战 1：Mutex.withLock 解决并发 401 Token 刷新风暴",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-2-mutex",
    "text": "KOTLINTokenRefresher.kt — Mutex + Double-Check 实现非阻塞挂起互斥 复制 package com.example.app.auth import kotlinx.coroutines.sync.Mutex import kotlinx.coroutines.sync.withLock class TokenRefresher(private val authApi: AuthApi) { private val mutex = Mutex() @Volatile private var cachedToken: AuthToken? = null /** * 当 20 个并发接口同时遭遇"
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "生产实战 2：Semaphore.withPermit 精准限制并发下载/解码数",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-2-semaphore",
    "text": "KOTLINBatchImageUploader.kt — 使用 Semaphore 将 100 张图片上传精准限流为 3 路并发 复制 package com.example.app.media import kotlinx.coroutines.async import kotlinx.coroutines.awaitAll import kotlinx.coroutines.coroutineScope import kotlinx.coroutines.sync.Semaphore import kotlinx.coroutines.sync.withPermit class BatchImageUploader(priva"
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "协程并发同步工具选型速查矩阵",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-2-matrix",
    "text": "并发场景 首选原语 核心优势与注意边界 临界区内包含 suspend 调用（如刷新 Token、跨网络事务） Mutex.withLock 挂起不阻塞线程、支持取消；切忌递归重入 限制最大并发度 N（如批量上传、连接池配额、大图解码） Semaphore(N).withPermit 精准削峰防 OOM，比硬开 N 线程池更轻量且响应取消 保护纯内存复合数据结构（如 LRU Cache、状态机 Map） Dispatchers.Default.limitedParallelism(1) 线程封闭（Thread Confinement / Actor 思想），无死锁风险、允许同上下文嵌套 单个不可变 UI State / 计数器的并发更"
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "9.3 Android Jetpack 协程生态最佳实践",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-3",
    "text": "9.3 Android Jetpack 协程生态最佳实践 在现代 Android 架构（MVI / MVVM + Clean Architecture）中，协程贯穿 UI、ViewModel、UseCase 与 Repository 四层。以下表格总结了 Jetpack 官方组件的作用域配置与线程安全真相： Android 组件 / 库 底层默认 Context / 调度机制 自动取消时机 工程落地关键规范 viewModelScope SupervisorJob() + Dispatchers.Main.immediate ViewModel.onCleared()（屏幕旋转存活！） 承载 UI 状态加载、用户意图分发的首选作用域 lifecycleScope SupervisorJob() + Dispatchers.Main.immediate Lifecycle.Event.ON_DESTROY Fragment 中收集流必须用 viewLifecycleOwner.lifecycleScope Compose LaunchedEffect / rememberCoroutineScope 绑定 Composition 节点生命周期（MonotonicFrameClock +"
  },
  {
    "module": "第 09 章 · 并发同步与 Jetpack 落地",
    "title": "9.4 生产级实战：多接口并发聚合与局部容错降级架构",
    "url": "pages/09-concurrency-android-jetpack.html#sec-9-4",
    "text": "9.4 生产级实战：多接口并发聚合与局部容错降级架构 真实电商/资讯 App 的首页打开通常需要同时拉取 3–4 个后端接口：核心商品流（强依赖）、营销 Banner（弱依赖，超时或失败应优雅降级隐藏）、用户红点计数（弱依赖，失败降级为 0）。下面展示将前 8 章全部内核融会贯通的工业级并发聚合范式： KOTLINHomeAggregatorUseCase.kt — supervisorScope + async + 独立超时 + 缓存降级 复制 package com.example.app.domain import kotlinx.coroutines.CancellationException import kotlinx.coroutines.CoroutineDispatcher import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.async import kotlinx.coroutines.supervisorScope import kotlinx.coroutines.withContext import kotlinx.coroutines.withTimeoutOrNull class"
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "10.1 协程虚拟时间测试体系：runTest 与 TestDispatcher 实战",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-1",
    "text": "10.1 协程虚拟时间测试体系：runTest 与 TestDispatcher 实战 异步代码最大的工程痛点之一是单元测试慢（傻等真实 delay(5_000)）与随机抖动（CI 环境多线程竞态导致偶发红灯）。kotlinx-coroutines-test 通过 TestCoroutineScheduler 虚拟时钟让所有 delay()、debounce() 与 withTimeout() 在几毫秒内精确确定性执行。 StandardTestDispatcher vs UnconfinedTestDispatcher 精准选型 测试调度器 新启动协程的执行时机 适用测试场景 注意要点 StandardTestDispatcher（runTest 默认） 排队等待，直到调用 runCurrent() / advanceUntilIdle() / advanceTimeBy(ms) 需要精确验证中间态（如 Loading → Success 状态切换、防抖 300ms 前后、多协程交错时序） 最严谨、最贴近生产异步调度，推荐作为绝大多数单元测试的默认选择 UnconfinedTestDispatcher 立即急切执行到首个挂起点（类似 UNDISPATCHED），免去手动推进 测试简"
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "StandardTestDispatcher vs UnconfinedTestDispatcher 精准选型",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-1-dispatchers",
    "text": "测试调度器 新启动协程的执行时机 适用测试场景 注意要点 StandardTestDispatcher（runTest 默认） 排队等待，直到调用 runCurrent() / advanceUntilIdle() / advanceTimeBy(ms) 需要精确验证中间态（如 Loading → Success 状态切换、防抖 300ms 前后、多协程交错时序） 最严谨、最贴近生产异步调度，推荐作为绝大多数单元测试的默认选择 UnconfinedTestDispatcher 立即急切执行到首个挂起点（类似 UNDISPATCHED），免去手动推进 测试简单无中间态的 StateFlow 收集（配合 backgroundScope."
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "生产级 ViewModel + StateFlow 虚拟时间单元测试完整模板",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-1-template",
    "text": "KOTLINFeedViewModelTest.kt — MainDispatcherRule + runTest + backgroundScope 收集热流 复制 package com.example.app.ui import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.ExperimentalCoroutinesApi import kotlinx.coroutines.flow.collect import kotlinx.coroutines.launch import kotlinx.coroutines.test.StandardTestDisp"
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "10.2 协程故障 4 维排障决策树与 DebugProbes 诊断 SOP",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-2",
    "text": "10.2 协程故障 4 维排障决策树与 DebugProbes 诊断 SOP 面对线上偶发的内存泄漏、主线程 ANR、线程池饥饿或静默丢任务，架构师应建立标准化的 4 维分诊决策树，配合调试参数与诊断工具快速收敛根因： Android 协程线上故障 4 维诊断决策树（症状 → 抓取手段 → 根因定位） 协程异常症状分诊入口 (Triage) 维度 1：内存/协程泄漏 抓取手段： • LeakCanary 查 ContinuationImpl • DebugProbes.dumpCoroutines 高频根因 Top 4： 1. GlobalScope / 裸 CoroutineScope 2. launch(Job()) 切断父子链 3. callbackFlow 忘写 awaitClose 4. Fragment 误用 this.lifecycleScope 对策：绑定宿主 Scope + 校验取消 维度 2：主线程 ANR / 掉帧 抓取手段： • StrictMode 磁盘/网络主线程告警 • Perfetto 查 Main 线程长切片 高频根因 Top 4： 1. 主线程调 runBlocking 死锁 2. suspend 未做 Main-Safe 切 IO 3. flow"
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "10.3 线上高频踩坑 Top 18（按症状一键筛选）",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-3",
    "text": "10.3 线上高频踩坑 Top 18（按症状一键筛选） 以下 18 条踩坑全部提炼自大型 Android / Kotlin 生产事故复盘，涵盖取消、异常、线程调度、Flow 热流与生命周期泄漏五大维度。点击下方标签按症状快速检索： 全部 Top 18 取消与异常传播 调度、死锁与并发 Flow、热流与 Channel 泄漏与生命周期 #01 catch(Exception) 或 runCatching 吞掉 CancellationException取消失效 · 高危 根因：CancellationException 继承自 IllegalStateException，会被广义 catch (e: Exception) 或标准库 runCatching 拦截并消化，导致本该取消的协程继续执行后续网络或状态更新。 修复：在 catch 首位显式写入 catch (e: CancellationException) { throw e }，或封装项目级 suspendRunCatching 统一放行取消异常。 #02 把 SupervisorJob() 或 Job() 当参数直接传给 launch / async破坏结构化并发 根因：scope.launch(SupervisorJob("
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "10.4 核心源码类断点索引表（20 大必读类）",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-4",
    "text": "10.4 核心源码类断点索引表（20 大必读类） 按全书篇章脉络整理 kotlin.coroutines 与 kotlinx.coroutines 最具含金量的 20 个核心类与推荐源码断点位置，便于在 Android Studio / IntelliJ IDEA 中一键 Cmd+O 深入调试： # 核心类名 所属模块 / 包路径 核心职责与建议源码断点方法 01CoroutineContextkotlin.coroutines不可变上下文协议；断点 plus() 看拦截器置顶逻辑 02CombinedContextkotlin.coroutines左倾持久化链表实现；断点 get() / minusKey() 03Continuationkotlin.coroutinesCPS 续体根接口；核心方法 resumeWith(Result&lt;T&gt;) 04BaseContinuationImplkotlin.coroutines.jvm.internal状态机基类；断点 resumeWith() 外层 while(true) 蹦床循环 05ContinuationImplkotlin.coroutines.jvm.internal支持拦截器缓存的状态机子类；断点 interce"
  },
  {
    "module": "第 10 章 · 测试、排障与 Top 18 坑",
    "title": "10.5 架构师级深度 QA（8 题点击展开精解）",
    "url": "pages/10-testing-pitfalls-appendix.html#sec-10-5",
    "text": "10.5 架构师级深度 QA（8 题点击展开精解） Q1：为什么 viewModelScope 内置的是 SupervisorJob() + Dispatchers.Main.immediate，而不是普通 Job() + Dispatchers.Main？ 两项选型都直击 Android 痛点：第一，一个 ViewModel 通常同时承载多个独立请求（如拉取用户信息、刷新红点、提交统计），使用 SupervisorJob() 确保某一个非关键协程失败不会把整个 viewModelScope 永久取消（否则页面后续点击彻底失效）；第二，ViewModel 方法绝大多数由主线程 UI 事件触发，Main.immediate 在已在主线程时免去一次 Handler.post 排队，避免白白推迟一帧（16.6ms）才触发 Loading 状态渲染。 Q2：挂起函数真的“完全没有”性能开销吗？高频循环里写 suspend 需要注意什么？ 并非绝对零开销。非尾调用的 suspend 函数首次进入时会在堆上分配一个 ContinuationImpl 状态机对象；如果在每秒执行数十万次的紧密内层循环里无必要地把简单计算标记为 suspend，会带来可观的年轻代 GC 压力。优化原则：粗粒度挂起，细"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#01 catch(Exception) 或 runCatching 吞掉 CancellationException",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-1",
    "text": "根因：CancellationException 继承自 IllegalStateException，会被广义 catch (e: Exception) 或标准库 runCatching 拦截并消化，导致本该取消的协程继续执行后续网络或状态更新。 修复：在 catch 首位显式写入 catch (e: CancellationException) { throw e }，或封装项目级 suspendRunCatching 统一放行取消异常。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#02 把 SupervisorJob() 或 Job() 当参数直接传给 launch / async",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-2",
    "text": "根因：scope.launch(SupervisorJob()) 会覆盖外层 scope 的父 Job，不仅切断宿主取消链造成页面销毁后任务泄漏，而且外层 launch 自身仍是普通 Job，其内部兄弟协程依然一损俱损。 修复：局部隔离使用 supervisorScope { }；顶层作用域在构造时传入 CoroutineScope(SupervisorJob() + ...)。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#03 在生产代码中使用 GlobalScope.launch 引发内存泄漏与任务失控",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-3",
    "text": "根因：GlobalScope 没有关联任何 Job，无法统一取消、无法追踪活跃任务、也难以在单测中注入 TestDispatcher，协程内隐式捕获的 Activity/View 引用极易造成 OOM。 修复：优先使用 viewModelScope / lifecycleScope；跨页面保活任务请通过 DI 注入显式命名的 applicationScope。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#04 在 Android 主线程或 suspend 函数内部调用 runBlocking 导致 ANR 死锁",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-4",
    "text": "根因：runBlocking 会硬阻塞当前物理线程等待内部协程完成。若内部再切回 Dispatchers.Main 或在单线程调度器内嵌套调用，会 100% 形成永久死锁。 修复：将外层改为 suspend 函数或使用 coroutineScope {} / withContext() 挂起等待，严禁在生产业务链路中使用 runBlocking。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#05 在 Dispatchers.Default 或 Main 上执行阻塞式磁盘/同步网络 I/O",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-5",
    "text": "根因：Dispatchers.Default 并发上限仅为 CPU 核心数（如 4~8），执行 FileInputStream.read()、Thread.sleep() 或 CompletableFuture.get() 会瞬间占满全部核心 Worker，导致全 App 计算协程卡死。 修复：一切阻塞 I/O 必须封装在 withContext(Dispatchers.IO) 内，使挂起函数天生具备 Main-Safe 属性；高危慢 I/O 进一步用 Dispatchers.IO.limitedParallelism(N) 隔离。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#06 在子协程上挂载 CoroutineExceptionHandler 期望捕获异常却直接崩溃",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-6",
    "text": "根因：普通子协程抛异常时直接向上委托给父协程，完全不会查阅自己携带的 CEH。 修复：CEH 只能挂在顶层根 CoroutineScope 或 SupervisorJob 的直接子协程上；若需局部恢复，请直接在协程体内部使用 try-catch。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#07 启动 async 却从未调用 await()，或误以为 try { childAsync.await() } 能阻止父取消",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-7",
    "text": "根因：根 async 不调用 await() 会静默吞掉异常；而在普通 coroutineScope 内，子 async 抛出异常的瞬间就会立刻取消父协程，外层包住 await() 的 try-catch 根本拦不住父级联取消。 修复：无返回值用 launch；需要独立捕获部分失败的并行 async，必须放入 supervisorScope { } 中再逐个 try { d.await() } catch。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#08 长时间 CPU 密集循环未检查取消状态，退页后继续后台空转耗电",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-8",
    "text": "根因：协程取消是协作式的，纯计算 for/while 循环没有挂起点时不会自动感知 cancel()。 修复：在循环内加入 ensureActive()、while (isActive) 或在需礼让线程时调用 yield()。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#09 在 finally 块中直接调用 suspend 清理函数却未包裹 NonCancellable",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-9",
    "text": "根因：协程取消进入 finally 时状态已是 Cancelling，任何普通 suspend 调用都会立刻再次抛出 CancellationException，导致关闭连接或回滚状态失败。 修复：将 finally 中的短耗时挂起清理代码包裹在 withContext(NonCancellable) { ... } 中。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#10 调用 scope.cancel() 后继续向同一个 Scope 启动新协程，任务全部静默消失",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-10",
    "text": "根因：CoroutineScope.cancel() 会把内部 Job 永久置为 Cancelled 终态，此后该 Scope 上所有的 launch 都会瞬间被取消而不执行任何代码，且不报错！ 修复：若只是想取消正在跑的子任务但保留 Scope 继续复用（如搜索重置、下拉刷新），务必调用 scope.coroutineContext.cancelChildren()。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#11 同一个协程递归重入 Mutex.withLock 造成永久自死锁",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-11",
    "text": "根因：kotlinx.coroutines.sync.Mutex 是非重入锁，外层函数 withLock 调用同样加锁的内层函数会永久挂起自己。 修复：严格区分带锁的公开入口与无锁的内部私有方法（private suspend fun doWorkLocked()），或改用 limitedParallelism(1) 串行调度器。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#12 在 Fragment / Activity 中继续使用废弃的 launchWhenStarted 或裸 launch 收集 Flow",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-12",
    "text": "根因：launchWhenStarted 退后台只暂停不取消上游流；Fragment 使用 lifecycleScope 而非 viewLifecycleOwner.lifecycleScope 会在 View 重建后叠加多个重复收集器。 修复：统一使用 viewLifecycleOwner.lifecycleScope.launch { viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) { ... } }（Compose 用 collectAsStateWithLifecycle()）。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#13 在 flow {} 构建器内部直接调用 withContext 切线程导致崩溃",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-13",
    "text": "根因：违反 Flow 的 Context Preservation 契约，SafeCollector 检测到发射上下文与收集上下文不一致，抛出 IllegalStateException: Flow invariant is violated。 修复：使用下游操作符 .flowOn(Dispatchers.IO) 声明上游执行线程；如需多协程并发发射，请改用 channelFlow { }。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#14 SharedFlow 默认配置下调用 tryEmit 静默丢事件，或用 stateIn(Eagerly) 后台耗电",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-14",
    "text": "根因：无参 MutableSharedFlow() 的 replay = 0, extraBufferCapacity = 0, SUSPEND，无活跃收集者时 tryEmit() 必返回 false 丢弃事件；SharingStarted.Eagerly 会在 App 退后台后仍死守上游数据流。 修复：热事件明确配置 extraBufferCapacity 与 DROP_OLDEST（或使用 Channel(BUFFERED)）；ViewModel 中 stateIn 默认采用 SharingStarted.WhileSubscribed(5_000)。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#15 callbackFlow 忘记在末尾调用 awaitClose 或使用 suspendCoroutine 桥接网络",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-15",
    "text": "根因：callbackFlow 没有 awaitClose {} 会立刻抛出 IllegalStateException 强制终止流，且无法反注册监听器；裸 suspendCoroutine 无法响应取消释放底层资源。 修复：多值回调必用 callbackFlow + awaitClose { unregister() }；单次回调必用 suspendCancellableCoroutine + invokeOnCancellation。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#16 误用 Dispatchers.Unconfined 导致线程漂移更新 UI 崩溃或阻塞定时器",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-16",
    "text": "根因：Unconfined 恢复后直接跑在唤醒它的任意后台线程（如 DefaultExecutor），既容易触发 CalledFromWrongThreadException，又可能阻塞全进程共享的 delay() 定时器线程。 修复：永远显式指定 Main.immediate / Default / IO，生产业务禁止使用 Unconfined。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#17 使用 withTimeout 打开资源却未妥善清理，或误用 async { }.await() 伪并发",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-17",
    "text": "根因：withTimeout 在超时的瞬间抛出 TimeoutCancellationException，若资源在超时边界打开且没在 finally 关闭即发生 FD 泄漏；而紧连着写 async { a() }.await(); async { b() }.await() 完全退化为串行。 修复：优先用 withTimeoutOrNull 并在 try-finally 中回收句柄；并发聚合务必先全部 async 再统一 await() / awaitAll()。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#18 业务类硬编码 Dispatchers.IO，导致单元测试无法虚拟时间且 CI 频发抖动",
    "url": "pages/10-testing-pitfalls-appendix.html#pf-18",
    "text": "根因：Repository/UseCase 内部写死 withContext(Dispatchers.IO) 后，runTest 的虚拟时钟无法接管真实线程池，导致断言竞态失败（Flaky Tests）。 修复：通过构造函数依赖注入 CoroutineDispatcher = Dispatchers.IO（或 DispatcherProvider 接口），测试时统一替换为 StandardTestDispatcher。"
  }
];
