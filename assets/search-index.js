window.HANDBOOK_SEARCH_INDEX = [
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "1.1 协程本质：用户态协作式调度的轻量级计算单元",
    "url": "pages/01-basics-structured.html#sec-1-1",
    "text": "1.1 协程本质：用户态协作式调度的轻量级计算单元 在 JVM 与 Android 生态中，开发者常把 Kotlin 协程（Coroutines）通俗地称为“轻量级线程”，但从底层运行时视角看，这种类比并不精准。操作系统线程（OS Thread）由内核态调度器（如 Linux CFS）通过时钟中断执行抢占式切换，每个线程在 Android 上默认占用约 1MB 栈内存与完整的内核态上下文（寄存器、页表、TLB 刷新开销）；而 Kotlin 协程本身并不存在独立的内核调度实体，它本质上是Kotlin 编译器在字节码层面生成的状态机对象 + kotlinx.coroutines 在用户态编排的任务调度框架。 协程 vs 线程 vs 线程池：核心维度全景对比 对比维度 OS 线程 (java.lang.Thread) 传统线程池 (ExecutorService) Kotlin 协程 (kotlinx.coroutines) 调度层级 操作系统内核态，抢占式时间片轮转 应用层队列 + 内核态线程执行 用户态协作式挂起（CPS 回调状态机）+ 底层池化调度 内存占用 每线程约 512KB–1MB 原生栈内存，千级线程即触发 OOM 受限于核心/最大线程数，阻塞 I/O 仍会占满全部工作线程 "
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "协程 vs 线程 vs 线程池：核心维度全景对比",
    "url": "pages/01-basics-structured.html#sec-1-1-vs-thread",
    "text": "对比维度 OS 线程 (java.lang.Thread) 传统线程池 (ExecutorService) Kotlin 协程 (kotlinx.coroutines) 调度层级 操作系统内核态，抢占式时间片轮转 应用层队列 + 内核态线程执行 用户态协作式挂起（CPS 回调状态机）+ 底层池化调度 内存占用 每线程约 512KB–1MB 原生栈内存，千级线程即触发 OOM 受限于核心/最大线程数，阻塞 I/O 仍会占满全部工作线程 单个挂起协程仅占几十至数百字节堆对象（ContinuationImpl），单机轻松承载 10 万+ 并发 阻塞语义 Thread.sleep / Socket.read 阻塞整条线程，CPU 无法复用于"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "1.2 四大协程构建器深度对比：launch / async / withContext / runBlocking",
    "url": "pages/01-basics-structured.html#sec-1-2",
    "text": "1.2 四大协程构建器深度对比：launch / async / withContext / runBlocking 启动或切换协程的核心入口是协程构建器（Coroutine Builders）。生产环境中 80% 的并发 bug 源于混淆构建器的返回值语义、阻塞特性与异常处理行为。 构建器语义矩阵与适用场景 构建器 是否挂起函数 是否阻塞当前线程 返回值类型 异常默认行为 核心适用场景 CoroutineScope.launch 否（扩展函数） 否 Job 立即沿 Job 树向上传播，未捕获则交给 CEH 或崩溃 无返回值的并发任务（Fire-and-forget，如 UI 点击、埋点上报、启动 Flow 收集） CoroutineScope.async 否（扩展函数） 否 Deferred&lt;T&gt; 根协程延迟到 await() 抛出；子协程同时立刻取消父协程（详见模块四） 需要并发计算并聚合结果（必须配合 await() / awaitAll()） withContext 是（suspend） 否（仅挂起当前协程） 直接返回 T 原地同步风格抛出，可直接被外层 try-catch 捕获 切换调度器（如 Dispatchers.IO）、串行安全切线程、NonCancell"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "构建器语义矩阵与适用场景",
    "url": "pages/01-basics-structured.html#sec-1-2-matrix",
    "text": "构建器 是否挂起函数 是否阻塞当前线程 返回值类型 异常默认行为 核心适用场景 CoroutineScope.launch 否（扩展函数） 否 Job 立即沿 Job 树向上传播，未捕获则交给 CEH 或崩溃 无返回值的并发任务（Fire-and-forget，如 UI 点击、埋点上报、启动 Flow 收集） CoroutineScope.async 否（扩展函数） 否 Deferred&lt;T&gt; 根协程延迟到 await() 抛出；子协程同时立刻取消父协程（详见模块四） 需要并发计算并聚合结果（必须配合 await() / awaitAll()） withContext 是（suspend） 否（仅挂起当前协程） 直接返回"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "生产级代码范式：并发聚合 vs 串行切线程",
    "url": "pages/01-basics-structured.html#sec-1-2-practice",
    "text": "KOTLINDashboardRepository.kt — coroutineScope + async 并发聚合与 main-safe withContext 复制 package com.example.app.data import kotlinx.coroutines.CoroutineDispatcher import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.async import kotlinx.coroutines.coroutineScope import kotlinx.coroutines.withContext class Dashb"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "1.3 CoroutineScope 与结构化并发（Structured Concurrency）",
    "url": "pages/01-basics-structured.html#sec-1-3",
    "text": "1.3 CoroutineScope 与结构化并发（Structured Concurrency） 结构化并发是 Kotlin 协程区别于传统异步回调与裸线程池的灵魂设计。它的核心契约只有四条铁律，全部由 CoroutineScope 持有的 Job 父子层级树（ChildHandleNode 双向链表）强制保证： 作用域即生命周期边界：每个协程必须在明确的 CoroutineScope 中启动，禁止无主的野生任务（因此生产代码应严禁使用 GlobalScope）。 父等子完成：父协程在自身代码体执行完后，会进入 Completing 状态，必须等待所有子协程全部结束才会最终进入 Completed 状态。 取消向下级联：父 Job.cancel() 会遍历其内部 NodeList，将取消信号递归广播给每一个活跃子协程。 异常默认双向传播：普通 Job 下，任一子协程抛出非 CancellationException 异常，会先向上通知父协程取消，父协程再向下取消所有兄弟协程（SupervisorJob 除外）。 Job 父子绑定源码剖析：initParentJob 如何建立双向引用 KOTLINkotlinx.coroutines/AbstractCoroutine.kt &amp"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "Job 父子绑定源码剖析：initParentJob 如何建立双向引用",
    "url": "pages/01-basics-structured.html#sec-1-3-job-tree",
    "text": "KOTLINkotlinx.coroutines/AbstractCoroutine.kt &amp; JobSupport.kt（核心逻辑精简） 复制 // 1. 创建新协程时，合并父 Scope 的 CoroutineContext 与本次构建器传入的 context public fun CoroutineScope.newCoroutineContext(context: CoroutineContext): CoroutineContext { val combined = foldCopies(coroutineContext, context, true) val debug = if (DEBUG) combined"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "1.4 CoroutineContext 四大元素与 CombinedContext 底层链表源码",
    "url": "pages/01-basics-structured.html#sec-1-4",
    "text": "1.4 CoroutineContext 四大元素与 CombinedContext 底层链表源码 CoroutineContext 是一个不可变（Immutable）、类型安全的异构集合（Indexed Set），底层行为既像 Map&lt;Key&lt;*&gt;, Element&gt;，又通过持久化链表节点实现了零数组拷贝的高效组合。每个 Element 本身也是单元素的 CoroutineContext。 CoroutineContext 四大核心元素 元素类型 Key 标识 核心职责 典型实例 Job Job.Key 控制协程生命周期、状态机流转（New/Active/Completing/Cancelling/Cancelled/Completed）与父子层级树 Job()、SupervisorJob()、Deferred ContinuationInterceptor ContinuationInterceptor.Key 拦截续体恢复过程，决定协程代码在哪个线程或线程池执行 Dispatchers.Main、IO、Default、Unconfined CoroutineName CoroutineName.Key 为协程赋予可读名称，在日志、线程名（开启 -Dkot"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "CoroutineContext 四大核心元素",
    "url": "pages/01-basics-structured.html#sec-1-4-elements",
    "text": "元素类型 Key 标识 核心职责 典型实例 Job Job.Key 控制协程生命周期、状态机流转（New/Active/Completing/Cancelling/Cancelled/Completed）与父子层级树 Job()、SupervisorJob()、Deferred ContinuationInterceptor ContinuationInterceptor.Key 拦截续体恢复过程，决定协程代码在哪个线程或线程池执行 Dispatchers.Main、IO、Default、Unconfined CoroutineName CoroutineName.Key 为协程赋予可读名称，在日志、线程名（开启 -Dkotlinx"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "+ 运算符与 CombinedContext 源码深度解析",
    "url": "pages/01-basics-structured.html#sec-1-4-combined",
    "text": "当你写下 SupervisorJob() + Dispatchers.IO + CoroutineName(\"Sync\") 时，Kotlin 标准库通过 CoroutineContext.plus 构造出一棵严格左倾的单向链表 CombinedContext(left, element)。注意其中的精妙设计：ContinuationInterceptor 永远被强制移动到链表的最右端（表头），从而让每一次挂起恢复时的 context[ContinuationInterceptor] 查找都达到 O(1) 时间复杂度！ KOTLINkotlin/coroutines/CoroutineContext.kt &amp; Coroutin"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "1.5 CoroutineStart 四大启动模式与底层调度时机",
    "url": "pages/01-basics-structured.html#sec-1-5",
    "text": "1.5 CoroutineStart 四大启动模式与底层调度时机 launch(start = ...) 与 async(start = ...) 均支持通过 CoroutineStart 枚举精确控制协程从“创建”到“真正进入调度队列”之间的时机以及取消窗口。 四大启动模式逐项拆解 启动模式 启动时机 进入协程体前可否取消 首个挂起点前运行线程 核心工程应用场景 DEFAULT 立即提交给 Dispatcher 异步调度 可以（在真正派发执行前 cancel() 会直接跳过协程体） 目标 Dispatcher 线程 95% 的常规场景默认选项 LAZY 惰性创建（处于 New 状态），直到显式调用 start() / join() / await() 可以（尚未启动直接取消则彻底不执行） 目标 Dispatcher 线程 按需计算、先组装 DAG 依赖关系再统一触发、避免无意义的预请求 ATOMIC 立即提交调度，但在首个挂起点之前不可被取消 不可以（即使创建后立刻 cancel()，也会强制执行至第一个挂起点） 目标 Dispatcher 线程 极少数需要保证资源初始化代码（如 try { acquire() } finally { release() }）原子执行的场景 UND"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "四大启动模式逐项拆解",
    "url": "pages/01-basics-structured.html#sec-1-5-modes",
    "text": "启动模式 启动时机 进入协程体前可否取消 首个挂起点前运行线程 核心工程应用场景 DEFAULT 立即提交给 Dispatcher 异步调度 可以（在真正派发执行前 cancel() 会直接跳过协程体） 目标 Dispatcher 线程 95% 的常规场景默认选项 LAZY 惰性创建（处于 New 状态），直到显式调用 start() / join() / await() 可以（尚未启动直接取消则彻底不执行） 目标 Dispatcher 线程 按需计算、先组装 DAG 依赖关系再统一触发、避免无意义的预请求 ATOMIC 立即提交调度，但在首个挂起点之前不可被取消 不可以（即使创建后立刻 cancel()，也会强制执行至第一个挂起点"
  },
  {
    "module": "模块 01 · 基础与结构化并发",
    "title": "UNDISPATCHED 与 LAZY 源码级行为验证",
    "url": "pages/01-basics-structured.html#sec-1-5-code",
    "text": "KOTLINCoroutineStartDemo.kt — UNDISPATCHED 线程漂移现象与 LAZY 陷阱 复制 // 1. UNDISPATCHED：第一个挂起点前同步跑在调用线程，恢复后切到指定的 Dispatchers.IO fun demoUndispatched(scope: CoroutineScope) { // 假设当前在 Android Main 线程 scope.launch(Dispatchers.IO, start = CoroutineStart.UNDISPATCHED) { // [Main 线程] 立即同步执行！可安全读取 View 状态而无需等待一次 Post 调度 val query ="
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "2.1 CPS 续体传递变换（Continuation-Passing Style）编译器内核",
    "url": "pages/02-suspend-cps.html#sec-2-1",
    "text": "2.1 CPS 续体传递变换（Continuation-Passing Style）编译器内核 suspend 是 Kotlin 协程唯一内置在语言语法层面的关键字。与 JVM 早期尝试的字节码插桩协程库（如 Quasar）或 Java 21 的 Virtual Threads（在 JVM 运行时挂起/拷贝栈帧）不同，Kotlin 选择了一条纯编译期零额外运行时依赖的路线：CPS 续体传递变换（Continuation-Passing Style Transformation）。 编译器在后端 IR 阶段会对每一个 suspend fun 执行两项根本性改写： 参数列表末尾追加隐式回调参数：插入 completion: Continuation&lt;T&gt;，代表“当前挂起函数执行完毕后，接下来要继续运行的剩余计算（The Rest of Computation）”。 返回值类型擦除为 Any?：因为挂起函数在运行时存在两种互斥结果——要么同步直接返回结果 T，要么真正挂起并返回哨兵单例 IntrinsicsKt.getCOROUTINE_SUSPENDED()（指示调用方立刻 return 让出线程）。 编译前后字节码签名对照 KOTLINOrderUseCase.kt — 开"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "编译前后字节码签名对照",
    "url": "pages/02-suspend-cps.html#sec-2-1-signature",
    "text": "KOTLINOrderUseCase.kt — 开发者编写的直观顺序代码 复制 suspend fun checkoutOrder(orderId: String): Receipt { val token = fetchAuthToken() // 挂起点 1 val order = queryOrder(orderId, token) // 挂起点 2（依赖局部变量 orderId &amp; token） return submitPayment(order) // 挂起点 3（尾调用 / 状态 2） } JAVAOrderUseCaseKt.class — 编译器 CPS 变换后的 JVM 真实方法签名 复制 // 1. 原"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "2.2 ContinuationImpl 反编译状态机源码逐行精读",
    "url": "pages/02-suspend-cps.html#sec-2-2",
    "text": "2.2 ContinuationImpl 反编译状态机源码逐行精读 当一个 suspend 函数内部包含多个挂起点（非尾调用）时，编译器会自动为该函数生成一个继承自 ContinuationImpl 的匿名内部类状态机。该对象身兼两职：既是保存挂起上下文与局部变量的堆帧（Heap Stack Frame），又是传递给下层挂起函数的 Continuation 回调实例。 完整反编译状态机代码（等价 Java 还原） JAVAcheckoutOrder() 反编译生成的 ContinuationImpl 状态机（含 label、Spill 字段与重入复用） 复制 public static final Object checkoutOrder(String orderId, Continuation&lt;? super Receipt&gt; $completion) { // 1. 状态机复用技巧：如果是从 resumeWith() 重入，直接复用已有状态机，避免重复 new 对象！ CheckoutOrderContinuation $continuation; label_check: { if ($completion instanceof CheckoutOrderConti"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "完整反编译状态机代码（等价 Java 还原）",
    "url": "pages/02-suspend-cps.html#sec-2-2-decompiled",
    "text": "JAVAcheckoutOrder() 反编译生成的 ContinuationImpl 状态机（含 label、Spill 字段与重入复用） 复制 public static final Object checkoutOrder(String orderId, Continuation&lt;? super Receipt&gt; $completion) { // 1. 状态机复用技巧：如果是从 resumeWith() 重入，直接复用已有状态机，避免重复 new 对象！ CheckoutOrderContinuation $continuation; label_check: { if ($completion instance"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "2.3 BaseContinuationImpl.resumeWith()：外层 while 循环如何避免 StackOverflow",
    "url": "pages/02-suspend-cps.html#sec-2-3",
    "text": "2.3 BaseContinuationImpl.resumeWith()：外层 while 循环如何避免 StackOverflow 思考一个极具深度的问题：如果 funA() 调用 funB()，嵌套调用 5000 层 suspend 函数后，在最底层异步恢复，如果每层都直接递归调用 completion.resumeWith(outcome)，JVM 调用栈会瞬间爆掉并抛出 StackOverflowError！ Kotlin 标准库 BaseContinuationImpl 用极其优雅的外层 while (true) 迭代展开（Trampoline 蹦床模式）彻底根除了这个问题——整条状态机链表无论多深，恢复时永远只消耗 1 帧栈深度： KOTLINkotlin/coroutines/jvm/internal/ContinuationImpl.kt — BaseContinuationImpl 核心源码 复制 internal abstract class BaseContinuationImpl( public val completion: Continuation&lt;Any?&gt;? ) : Continuation&lt;Any?&gt;, CoroutineS"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "2.4 回调桥接规范：suspendCancellableCoroutine 与防重复 resume",
    "url": "pages/02-suspend-cps.html#sec-2-4",
    "text": "2.4 回调桥接规范：suspendCancellableCoroutine 与防重复 resume 在 Android 与 JVM 工程中，大量历史 SDK（如 OkHttp Call.enqueue、定位监听、第三方登录、蓝牙 GATT）仍采用回调接口。将其桥接为挂起函数时，必须使用 suspendCancellableCoroutine 而非标准库的 suspendCoroutine。 为什么严禁在生产环境使用裸 suspendCoroutine？ 取消黑洞：suspendCoroutine 底层创建的是 SafeContinuation，它完全不响应协程的 cancel() 信号。如果用户退出页面导致 viewModelScope 取消，底层的网络请求/定位回调依然会一直悬挂直到超时，造成严重的回调对象与内存泄漏。 suspendCancellableCoroutine 的原子状态机保障：底层基于 CancellableContinuationImpl，支持通过 cont.invokeOnCancellation { ... } 在协程取消的毫秒级瞬间同步取消底层任务（如 call.cancel()），释放 Socket 与监听器。 工业级范例：OkHttp 异步请求桥接与三"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "为什么严禁在生产环境使用裸 suspendCoroutine？",
    "url": "pages/02-suspend-cps.html#sec-2-4-diff",
    "text": "取消黑洞：suspendCoroutine 底层创建的是 SafeContinuation，它完全不响应协程的 cancel() 信号。如果用户退出页面导致 viewModelScope 取消，底层的网络请求/定位回调依然会一直悬挂直到超时，造成严重的回调对象与内存泄漏。 suspendCancellableCoroutine 的原子状态机保障：底层基于 CancellableContinuationImpl，支持通过 cont.invokeOnCancellation { ... } 在协程取消的毫秒级瞬间同步取消底层任务（如 call.cancel()），释放 Socket 与监听器。 工业级范例：OkHttp 异步请求桥接与三"
  },
  {
    "module": "模块 02 · 挂起与 CPS 状态机",
    "title": "工业级范例：OkHttp 异步请求桥接与三重防护",
    "url": "pages/02-suspend-cps.html#sec-2-4-okhttp",
    "text": "KOTLINOkHttpSuspendExt.kt — 带取消联动、防重复 resume 与取消期资源关闭的标准桥接 复制 package com.example.app.network import kotlinx.coroutines.suspendCancellableCoroutine import okhttp3.Call import okhttp3.Callback import okhttp3.Response import java.io.IOException import kotlin.coroutines.resumeWithException suspend fun Call.awaitResponse()"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "3.1 四大内置调度器与 Main vs Main.immediate 帧级差异",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-1",
    "text": "3.1 四大内置调度器与 Main vs Main.immediate 帧级差异 CoroutineDispatcher 继承自 ContinuationInterceptor，其核心职责非常纯粹：在协程启动或挂起恢复时，通过 interceptContinuation() 把原始 Continuation 包装成 DispatchedContinuation，决定是直接同步执行还是将任务投递到目标线程池/消息队列。 四大调度器核心参数对比表 调度器 底层线程引擎 默认并发上限 核心适用负载 工程禁忌 Dispatchers.Main Android Handler(Looper.getMainLooper()) 1（主线程） UI 渲染、LiveData/StateFlow 更新、View 操作 严禁磁盘 I/O、数据库读写、大 JSON 解析（引发 ANR/掉帧） Dispatchers.Main.immediate 同上，重写 isDispatchNeeded() 判断当前线程 1（主线程） viewModelScope / lifecycleScope 默认调度器，减少一次 Handler.post 在 RecyclerView 滚动回调内同步重入需防布局重入异常 Dispa"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "四大调度器核心参数对比表",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-1-overview",
    "text": "调度器 底层线程引擎 默认并发上限 核心适用负载 工程禁忌 Dispatchers.Main Android Handler(Looper.getMainLooper()) 1（主线程） UI 渲染、LiveData/StateFlow 更新、View 操作 严禁磁盘 I/O、数据库读写、大 JSON 解析（引发 ANR/掉帧） Dispatchers.Main.immediate 同上，重写 isDispatchNeeded() 判断当前线程 1（主线程） viewModelScope / lifecycleScope 默认调度器，减少一次 Handler.post 在 RecyclerView 滚动回调内同步重入需防布局重入异常"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "Dispatchers.Main vs Dispatchers.Main.immediate：差之毫厘，掉帧一帧",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-1-main-immediate",
    "text": "在 Android 上，即便当前代码已经运行在主线程，launch(Dispatchers.Main) 依然会强制调用 handler.post(block)，将代码块排到主线程 MessageQueue 尾部——如果此时队列里正排着一次 Choreographer 绘制消息，你的 UI 更新会被白白推迟到下一帧（+16.6ms）！ 而 Dispatchers.Main.immediate 通过 isDispatchNeeded 检查 Looper.myLooper() != handler.looper：如果已在主线程，直接返回 false，零排队同步立即执行；若当前在后台线程，则返回 true 并安全投递回主线程。"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "3.2 Default 与 IO 共享 CoroutineScheduler 源码与 Work-Stealing 引擎",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-2",
    "text": "3.2 Default 与 IO 共享 CoroutineScheduler 源码与 Work-Stealing 引擎 很多工程师误以为 Dispatchers.Default 和 Dispatchers.IO 是两个独立的 Java ThreadPoolExecutor。大错特错！在 kotlinx.coroutines 底层，它们由同一个高性能线程池引擎 CoroutineScheduler 驱动（实例名为 DefaultScheduler）。 为什么要共享同一个线程池？（“零线程切换”黑科技） 考虑最常见的业务链路：先在 Default 解析参数 → 切到 IO 读磁盘 → 再切回 Default 做数据聚合。如果两者是独立线程池，每次 withContext 都必然伴随两次线程上下文切换、内核态 futex 唤醒与 CPU L1/L2 Cache 失效。 由于共享 CoroutineScheduler，Default 与 IO 的唯一区别只是任务携带的元数据标记不同： Default 提交的任务标记为 TASK_NON_BLOCKING，受限于 corePoolSize（CPU 核数）个并发许可（CPU Permits）。 IO 通过 UnlimitedIoScheduler"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "为什么要共享同一个线程池？（“零线程切换”黑科技）",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-2-why-share",
    "text": "考虑最常见的业务链路：先在 Default 解析参数 → 切到 IO 读磁盘 → 再切回 Default 做数据聚合。如果两者是独立线程池，每次 withContext 都必然伴随两次线程上下文切换、内核态 futex 唤醒与 CPU L1/L2 Cache 失效。 由于共享 CoroutineScheduler，Default 与 IO 的唯一区别只是任务携带的元数据标记不同： Default 提交的任务标记为 TASK_NON_BLOCKING，受限于 corePoolSize（CPU 核数）个并发许可（CPU Permits）。 IO 通过 UnlimitedIoScheduler / LimitingDispatcher 提"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "Work-Stealing 任务拉取的 5 级优先级源码逻辑",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-2-workstealing",
    "text": "CoroutineScheduler.Worker 在寻找下一个待执行任务时，高度借鉴了 Go Runtime 调度器与 ForkJoinPool 的局部性优化思路： 优先命中 lastScheduledTask（LIFO 单槽缓存）：刚刚由当前 Worker 派发出来的续体任务，其内存数据最热（仍在当前 CPU 核心的 L1 Cache 中），立即消费可实现极致的缓存命中率。 本地无锁环形数组 WorkQueue[128]（FIFO）：每个 Worker 独享固定 128 容量的 AtomicReferenceArray&lt;Task?&gt;，本线程读写几乎零竞争；超出 128 时批量卸载一半到全局队列。 周期性检查全局队列防"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "3.3 limitedParallelism() 并发隔离与线程池治理",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-3",
    "text": "3.3 limitedParallelism() 并发隔离与线程池治理 在 kotlinx.coroutines 1.6+ 引入 CoroutineDispatcher.limitedParallelism(parallelism: Int) 后，官方明确废弃了随意创建独立 Executors.newFixedThreadPool().asCoroutineDispatcher() 的做法——因为自建线程池需要手动 close() 防止线程泄漏，且无法与全局池共享空闲线程。 核心差异：IO.limitedParallelism vs Default.limitedParallelism KOTLINDispatcherIsolation.kt — 高危慢 I/O 隔离与无锁单线程状态机 复制 package com.example.app.concurrency import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.ExperimentalCoroutinesApi object AppDispatchers { // 1. 慢磁盘/第三方慢 SDK 隔离视图（独立额度，不会被 Dispatchers.IO 的"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "核心差异：IO.limitedParallelism vs Default.limitedParallelism",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-3-io-vs-default",
    "text": "KOTLINDispatcherIsolation.kt — 高危慢 I/O 隔离与无锁单线程状态机 复制 package com.example.app.concurrency import kotlinx.coroutines.Dispatchers import kotlinx.coroutines.ExperimentalCoroutinesApi object AppDispatchers { // 1. 慢磁盘/第三方慢 SDK 隔离视图（独立额度，不会被 Dispatchers.IO 的 64 全局上限饿死！） // 注意：Dispatchers.IO.limitedParallelism(N) 底层直接向 Unlim"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "3.4 Android HandlerDispatcher 源码解析与 Unconfined 陷阱",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-4",
    "text": "3.4 Android HandlerDispatcher 源码解析与 Unconfined 陷阱 HandlerContext 如何对接 Android Looper 与 VSYNC 异步消息？ 在引入 kotlinx-coroutines-android 后，Dispatchers.Main 通过 Java SPI（ServiceLoader 机制，位于 META-INF/services/kotlinx.coroutines.internal.MainDispatcherFactory）加载 AndroidDispatcherFactory，并最终构建 HandlerContext： KOTLINkotlinx.coroutines/android/HandlerDispatcher.kt（核心源码提炼） 复制 // 1. 创建异步 Handler（API 28+ 调用 Handler.createAsync，绕过 ViewRootImpl 绘制同步屏障！） internal fun Looper.asHandler(async: Boolean): Handler { if (!async) return Handler(this) if (Build.VERSION.SDK"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "HandlerContext 如何对接 Android Looper 与 VSYNC 异步消息？",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-4-handler",
    "text": "在引入 kotlinx-coroutines-android 后，Dispatchers.Main 通过 Java SPI（ServiceLoader 机制，位于 META-INF/services/kotlinx.coroutines.internal.MainDispatcherFactory）加载 AndroidDispatcherFactory，并最终构建 HandlerContext： KOTLINkotlinx.coroutines/android/HandlerDispatcher.kt（核心源码提炼） 复制 // 1. 创建异步 Handler（API 28+ 调用 Handler.createAsync，绕过 Vi"
  },
  {
    "module": "模块 03 · 调度器与线程池引擎",
    "title": "Dispatchers.Unconfined 底层机制与三大生产陷阱",
    "url": "pages/03-dispatchers-scheduler.html#sec-3-4-unconfined",
    "text": "Dispatchers.Unconfined 的 isDispatchNeeded() 永远返回 false。它在首个挂起点之前同步跑在调用者线程，而在挂起点恢复之后，直接跑在调用 continuation.resume() 的那个线程上（例如 delay() 恢复后会跑到内部定时器线程 kotlinx.coroutines.DefaultExecutor！）。 🚨 生产环境严禁误用 Dispatchers.Unconfined 的三大原因 线程漂移崩溃：在主线程启动 launch(Dispatchers.Unconfined)，经过一次 delay(100) 后代码突然运行在 DefaultExecutor 线程，下一行更新 Te"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "4.1 协作式取消（Cooperative Cancellation）与 Job 生命周期状态机",
    "url": "pages/04-cancellation-exception.html#sec-4-1",
    "text": "4.1 协作式取消（Cooperative Cancellation）与 Job 生命周期状态机 Kotlin 协程的取消机制完全是协作式（Cooperative）的：调用 job.cancel() 并不会像已废弃的 Thread.stop() 那样粗暴杀掉正在执行的线程，而是仅仅把 Job 的内部状态切换为 Cancelling。如果协程体内部在埋头跑纯 CPU 密集计算且从未检查取消状态，这个协程会一直跑到自然结束，彻底无视取消指令！ 四大协作式取消检查原语对比 检查原语 是否挂起 取消时行为 性能开销与最佳使用场景 while (isActive) 否 返回 false，优雅退出循环（不抛异常） 极低（读一次 volatile 状态）；适合轮询循环、希望循环结束后直接执行收尾逻辑的场景 ensureActive() 否 若非活跃状态立刻抛出 CancellationException 极低；适合大循环内部快速响应取消并中止后续计算 yield() 是 先检查取消（抛异常），再主动让出当前线程给同线程池其他协程 中等（触发一次重新调度）；适合单线程/受限线程池中长时间 CPU 计算防止其他协程饥饿 标准库挂起函数（delay / withContext / await） 是 内部"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "四大协作式取消检查原语对比",
    "url": "pages/04-cancellation-exception.html#sec-4-1-primitives",
    "text": "检查原语 是否挂起 取消时行为 性能开销与最佳使用场景 while (isActive) 否 返回 false，优雅退出循环（不抛异常） 极低（读一次 volatile 状态）；适合轮询循环、希望循环结束后直接执行收尾逻辑的场景 ensureActive() 否 若非活跃状态立刻抛出 CancellationException 极低；适合大循环内部快速响应取消并中止后续计算 yield() 是 先检查取消（抛异常），再主动让出当前线程给同线程池其他协程 中等（触发一次重新调度）；适合单线程/受限线程池中长时间 CPU 计算防止其他协程饥饿 标准库挂起函数（delay / withContext / await） 是 内部自动检查 C"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "finally 挂起清理与 withTimeoutOrNull 规范",
    "url": "pages/04-cancellation-exception.html#sec-4-1-noncancellable",
    "text": "当协程处于 Cancelling 状态进入 finally 块时，任何普通挂起函数（如 delay()、db.flushSuspend()、关闭网络流）都会在入口处瞬间再次抛出 CancellationException，导致清理代码半途夭折！此时必须使用 withContext(NonCancellable) 临时切换到一个永不取消的特殊 Job 上下文。 KOTLINCooperativeCancel.kt — 循环取消响应、NonCancellable 清理与 withTimeoutOrNull 复制 package com.example.app.sync import kotlinx.coroutines.Dispatch"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "4.2 CancellationException 静默规则与“吞取消”致命反模式",
    "url": "pages/04-cancellation-exception.html#sec-4-2",
    "text": "4.2 CancellationException 静默规则与“吞取消”致命反模式 在 kotlinx.coroutines 异常状态机中，CancellationException 享有全宇宙独一无二的特权：它代表“正常的协同取消信号”，而非“故障崩溃”。因此： 当子协程抛出 CancellationException 时，父协程认为这是正常的取消，不会取消父协程自己，也不会取消兄弟协程，更不会触发 CoroutineExceptionHandler。 正因如此，一旦你在挂起函数或 launch 里写了粗放的 try { ... } catch (e: Exception) { log(e) }（或滥用 runCatching { ... }），由于 CancellationException 是 IllegalStateException / Exception 的子类，它会被你静默吃掉——结果取消信号中断，后续代码继续错误执行，页面销毁后依然发起后续网络请求或更新已回收状态！ 反例 ❌吞掉 CancellationException 导致取消失效 复制 suspend fun loadSafely(): Data? { return try { api.fetchRemote("
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "4.3 双向异常传播机制与 SupervisorJob / supervisorScope 隔离边界",
    "url": "pages/04-cancellation-exception.html#sec-4-3",
    "text": "4.3 双向异常传播机制与 SupervisorJob / supervisorScope 隔离边界 普通 Job（包括 coroutineScope {}）遵循“一损俱损”的原子事务语义：只要任意一个子协程抛出非 CancellationException 异常，就会触发双向级联风暴——先沿 parentHandle 向上取消父协程，父协程再沿 NodeList 向下取消全部兄弟协程，等所有子协程清理完毕后，异常继续向上汇报直到顶层作用域。 而在 UI 首页多模块并行加载、微服务多路聚合等场景下，我们往往需要故障隔离（Fault Isolation）：卡片 A 请求失败不应连累卡片 B 取消。此时必须借助 SupervisorJob 或 supervisorScope，它重写了 childCancelled(cause: Throwable): Boolean = false，单向截断了“子异常向上蔓延到父与兄弟”的路径（注意：父取消依然会正常向下级联取消所有子协程！）。 A. 普通 Job / coroutineScope：双向级联传播（一损俱损） Parent (Job / coroutineScope) ② 被子异常取消 → 再通知所有兄弟 ① 向上传播 ③ 级联取消 Chi"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "经典致命误用：为什么 launch(SupervisorJob()) 完全无法隔离兄弟协程？",
    "url": "pages/04-cancellation-exception.html#sec-4-3-pitfall",
    "text": "KOTLINSupervisorPitfall.kt — 传参 SupervisorJob() 不仅隔离失效，还彻底切断了外层 Scope 取消链 复制 // ❌ 错误写法：把 SupervisorJob() 当参数传给单个 launch！ scope.launch(SupervisorJob()) { // 解析父子链： // 匿名 SupervisorJob() &lt;-- 父节点（已脱离外层 scope！） // └── 当前外层 launch（它自己是个普通的 StandaloneCoroutine / 普通 Job！） // ├── childA (launch) // 它们的直接父节点是外层普通 launch，不是 S"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "4.4 CoroutineExceptionHandler (CEH) 生效 3 铁律与 async 根/子差异",
    "url": "pages/04-cancellation-exception.html#sec-4-4",
    "text": "4.4 CoroutineExceptionHandler (CEH) 生效 3 铁律与 async 根/子差异 CoroutineExceptionHandler 是协程的最后一道异常兜底防线（类似 Thread.UncaughtExceptionHandler），用于记录崩溃日志、上报监控，而不能用来从异常中恢复执行。生产中极易出现“明明配了 CEH，App 却照样崩溃”的怪象，原因在于未满足以下三大铁律： ⚖️ CoroutineExceptionHandler 生效 3 铁律（缺一不可） 只处理“未捕获的根异常”：CEH 必须挂载在顶层根协程（CoroutineScope）或 SupervisorJob 的直接子协程上。如果挂载在普通子协程（如 scope.launch { launch(ceh) { throw ... } }），子协程永远会把异常委托给父协程处理，子协程自身的 ceh 完全不会被调用！ 只对自动传播异常的构建器生效（launch / actor）：对根 async 无效，因为根 async 把异常封装在 Deferred 中延迟到 await() 抛出，由调用方 try-catch 负责。 永远不会拦截 CancellationException：取消信号"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "最隐蔽的陷阱：async 根协程 vs 子协程异常行为对比",
    "url": "pages/04-cancellation-exception.html#sec-4-4-async",
    "text": "async 所处层级 不调用 await() 时异常去向 调用 try { d.await() } catch 能否防止父取消？ 底层原理 根协程（scope.async { ... } 或 supervisorScope { async { ... } }） 异常被静默封存在 Deferred 内部，彻底丢失！（不触发 CEH，不崩溃） 可以，try-catch 完美捕获异常且不影响兄弟协程 无普通父 Job 接管，异常只暴露给 await() 调用方 普通子协程（coroutineScope { async { ... } } 或 launch { async { ... } }） 立刻向上传播并取消父协程与兄弟协程！（即使从未"
  },
  {
    "module": "模块 04 · 取消与异常传播机制",
    "title": "4.5 交互式实验室：协程异常与取消传播模拟器",
    "url": "pages/04-cancellation-exception.html#sec-4-5",
    "text": "4.5 交互式实验室：协程异常与取消传播模拟器 自由组合下方的作用域结构、协程构建器、抛出异常类型与 CEH 挂载位置，实时推演父协程、兄弟协程的最终状态、CEH 是否生效以及生产避坑建议： ⚡ Exception &amp; Cancellation Propagation Simulator 基于 kotlinx.coroutines 1.9 JobSupport 状态机规则 1. 作用域 / 父容器结构 普通 CoroutineScope(Job()) CoroutineScope(SupervisorJob()) / viewModelScope 局部挂起块 coroutineScope { } 局部挂起块 supervisorScope { } ❌ 误用 scope.launch(SupervisorJob()) { 子协程 } 2. 异常发生于哪个构建器 直接子 launch { throw ... } 子 async { throw ... } + 调用 await() 子 async { throw ... }（未调用 await） 3. 抛出的异常类型 普通业务异常 (IOException / RuntimeException) CancellationExcep"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "5.1 Flow 冷流本质与 flowOn 线程切换管线源码",
    "url": "pages/05-flow-channel.html#sec-5-1",
    "text": "5.1 Flow 冷流本质与 flowOn 线程切换管线源码 Flow&lt;T&gt; 是建立在 Kotlin 协程挂起机制之上的异步冷数据流（Cold Stream）。剥开所有操作符的华丽外衣，Flow 的接口定义极其朴素——只有唯一一个挂起方法 suspend fun collect(collector: FlowCollector&lt;T&gt;)。 所谓冷流，意味着 flow { emit(x) } 仅仅构造了一个普通 Lambda 包装对象，在没有调用末端操作符（collect / first / toList / launchIn）之前，上游代码一行都不会执行；且每新增一个收集者，都会从头独立启动一次完整的生产流程。 上下文保持约束（Context Preservation）与 flowOn 底层原理 为了保证下游消费者始终在自己期望的调度器（如 Dispatchers.Main）安全接收数据，SafeCollector 在每次 emit() 时都会校验 currentContext === collectContext。如果你在 flow {} 构建器内部直接写 withContext(Dispatchers.IO) { emit(v) }，运行时会立刻抛出 Ill"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "上下文保持约束（Context Preservation）与 flowOn 底层原理",
    "url": "pages/05-flow-channel.html#sec-5-1-context-preservation",
    "text": "为了保证下游消费者始终在自己期望的调度器（如 Dispatchers.Main）安全接收数据，SafeCollector 在每次 emit() 时都会校验 currentContext === collectContext。如果你在 flow {} 构建器内部直接写 withContext(Dispatchers.IO) { emit(v) }，运行时会立刻抛出 IllegalStateException: Flow invariant is violated！ 官方唯一正确的上游切线程方式是 flowOn(dispatcher)：它只作用于其上游所有操作符，且底层通过 ChannelFlowOperatorImpl 悄悄架设了一条"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "5.2 背压与并发转换操作符深度对比矩阵",
    "url": "pages/05-flow-channel.html#sec-5-2",
    "text": "5.2 背压与并发转换操作符深度对比矩阵 当上游生产速率远超下游消费速率（例如每秒产生 60 帧传感器数据或高频用户输入），如何处理积压事件直接决定了 App 的流畅度与内存水位： 操作符 是否保留全部数据 下游正在处理旧值时来新值怎么办？ 上游与下游是否并发 经典生产场景 默认（无背压符） 100% 保留 上游 emit() 挂起，直到下游 collect 处理完当前值 否（串行） 普通有序流处理、强一致落库 buffer(capacity) 100% 保留（满时挂起上游） 新值存入 Channel 缓冲，下游按序依次处理，不丢数据 是（显著降低总耗时） 生产者与消费者都耗时，但每条数据都不能丢（如日志批量入库） conflate() 丢弃中间积压值 底层等价 buffer(CONFLATED)：下游继续跑完当前项，但缓冲槽只保留最新一条 是 股票行情刷新、下载进度条、GPS 定位坐标渲染 collectLatest {} 丢弃 + 中断旧处理 立刻取消正在执行的下游旧代码块，马上重启执行最新值！ 是 实时搜索联想、筛选条件快速切换（只需最新结果，旧计算立即止损） flatMapLatest {} 取消旧子流 上游来新值时，立刻取消上一个映射出的内层 Flow，切换收集新内层流 是"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "5.3 热流 StateFlow vs SharedFlow 与 stateIn/shareIn 黄金配置",
    "url": "pages/05-flow-channel.html#sec-5-3",
    "text": "5.3 热流 StateFlow vs SharedFlow 与 stateIn/shareIn 黄金配置 冷流每次订阅都重新执行上游逻辑，这在“多界面共享同一份状态”或“配置变更旋转屏幕保活数据”时非常浪费。热流（Hot Flow）即使没有订阅者也可独立存在，并能向多个活跃收集者广播事件。 StateFlow vs SharedFlow 核心参数对照 特性维度 StateFlow&lt;T&gt; SharedFlow&lt;T&gt; 定位本质 状态容器（始终持有唯一最新快照 .value），完美替代 LiveData 通用热事件广播总线（可配置重放历史、缓冲容量与溢出策略） 初始值要求 必须提供初始值（无空状态困扰） 不需要初始值 核心等价参数 replay = 1, extraBufferCapacity = 0, onBufferOverflow = DROP_OLDEST 默认 replay = 0, extraBufferCapacity = 0, onBufferOverflow = SUSPEND 去重语义（Equality） 内置防抖去重（equals() 相等的值不会再次发射！） 不去重，相同值连续发射也会全量送达 无订阅者调用 tryEmit 永远成功（覆盖最"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "StateFlow vs SharedFlow 核心参数对照",
    "url": "pages/05-flow-channel.html#sec-5-3-matrix",
    "text": "特性维度 StateFlow&lt;T&gt; SharedFlow&lt;T&gt; 定位本质 状态容器（始终持有唯一最新快照 .value），完美替代 LiveData 通用热事件广播总线（可配置重放历史、缓冲容量与溢出策略） 初始值要求 必须提供初始值（无空状态困扰） 不需要初始值 核心等价参数 replay = 1, extraBufferCapacity = 0, onBufferOverflow = DROP_OLDEST 默认 replay = 0, extraBufferCapacity = 0, onBufferOverflow = SUSPEND 去重语义（Equality） 内置防抖去重（equals() 相等"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "ViewModel 标准范式：WhileSubscribed(5_000) 与不可变暴露",
    "url": "pages/05-flow-channel.html#sec-5-3-statein",
    "text": "KOTLINFeedViewModel.kt — 单向数据流（UDF）+ 5 秒旋转保活 + 避免暴露 MutableStateFlow 复制 package com.example.app.ui import androidx.lifecycle.ViewModel import androidx.lifecycle.viewModelScope import kotlinx.coroutines.channels.BufferOverflow import kotlinx.coroutines.flow.MutableSharedFlow import kotlinx.coroutines.flow.SharedFlow imp"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "5.4 Android 生命周期感知收集：repeatOnLifecycle 彻底替代 launchWhenStarted",
    "url": "pages/05-flow-channel.html#sec-5-4",
    "text": "5.4 Android 生命周期感知收集：repeatOnLifecycle 彻底替代 launchWhenStarted 在早期 androidx.lifecycle 中，许多项目曾使用 lifecycleScope.launchWhenStarted { viewModel.uiState.collect { ... } }。该 API 现已被 Google 正式废弃（Deprecated），原因极其致命： launchWhenStarted 在 Activity 进入 STOPPED（退到后台）时，仅使用 PausingDispatcher 暂停协程体执行，但协程本身并未取消——这意味着上游的 Flow 生产者（例如 GPS 定位流、WebSocket 心跳、Room 数据库观察者）依然在后台全速活跃并缓存数据，严重消耗电量与内存！ 正确方案：repeatOnLifecycle(Lifecycle.State.STARTED)（Compose 中用 collectAsStateWithLifecycle()）。每当生命周期进入 STARTED 时自动启动内部收集协程；一旦退至 STOPPED，立刻取消内部收集协程并级联通知上游停止生产；再次回到前台时自动重新订阅。 KOTLIN"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "5.5 Channel 并发队列与 callbackFlow 异步回调流桥接",
    "url": "pages/05-flow-channel.html#sec-5-5",
    "text": "5.5 Channel 并发队列与 callbackFlow 异步回调流桥接 与 Flow（面向声明式数据变换管线）不同，Channel&lt;T&gt; 是基于 CSP（Communicating Sequential Processes）理论的热并发通信原语（类似阻塞队列 BlockingQueue 的挂起版本），每条消息只会被唯一一个消费者领走（点对点 / Fan-out 竞争消费，而非广播）。 Channel 四大缓冲区容量模式 Channel.RENDEZVOUS（容量 0，默认）：严格“约会”握手模式，send() 与 receive() 必须同时就绪才会交接，否则先到者挂起。 Channel.BUFFERED（默认容量 64，可通过系统属性 kotlinx.coroutines.channels.defaultBuffer 调整）：满 64 时 send() 挂起。 Channel.CONFLATED（容量 1 + 覆盖旧值）：send() 永不挂起，新元素覆盖未消费的旧元素。 Channel.UNLIMITED（无界链表）：send() 永不挂起，但消费者过慢会引发 OOM，生产慎用。 callbackFlow 标准写法：严禁遗漏 awaitClose KOTLINN"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "Channel 四大缓冲区容量模式",
    "url": "pages/05-flow-channel.html#sec-5-5-capacity",
    "text": "Channel.RENDEZVOUS（容量 0，默认）：严格“约会”握手模式，send() 与 receive() 必须同时就绪才会交接，否则先到者挂起。 Channel.BUFFERED（默认容量 64，可通过系统属性 kotlinx.coroutines.channels.defaultBuffer 调整）：满 64 时 send() 挂起。 Channel.CONFLATED（容量 1 + 覆盖旧值）：send() 永不挂起，新元素覆盖未消费的旧元素。 Channel.UNLIMITED（无界链表）：send() 永不挂起，但消费者过慢会引发 OOM，生产慎用。 callbackFlow 标准写法：严禁遗漏 awaitClos"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "callbackFlow 标准写法：严禁遗漏 awaitClose",
    "url": "pages/05-flow-channel.html#sec-5-5-callbackflow",
    "text": "KOTLINNetworkMonitor.kt — 将多值回调 SDK 桥接为支持自动反注册的冷 Flow 复制 package com.example.app.network import android.net.ConnectivityManager import android.net.Network import kotlinx.coroutines.channels.awaitClose import kotlinx.coroutines.flow.Flow import kotlinx.coroutines.flow.callbackFlow import kotlinx.coroutines.flow.conflate"
  },
  {
    "module": "模块 05 · Flow 热流与 Channel",
    "title": "5.6 交互式实验室：Flow 背压与冷热流架构决策器",
    "url": "pages/05-flow-channel.html#sec-5-6",
    "text": "5.6 交互式实验室：Flow 背压与冷热流架构决策器 根据业务场景选择数据语义、生产/消费速率比、多订阅共享需求与 Android 后台策略，即时生成最优的响应式流选型、内存风险评估与可直接落地的 Kotlin 代码模板： 🌊 Flow Backpressure &amp; Hot/Cold Strategy Decider Android / Kotlin 架构选型助手 1. 核心业务数据语义 持续 UI 状态快照（加载中 / 列表 / 错误） 一次性 UI 指令（Toast / 弹窗 / 页面跳转） 实时输入联想 / 筛选条件防抖搜索 高频传感器 / 股票行情 / 进度条推送 第三方多值回调 SDK（定位 / 网络 / BLE） 2. 生产 vs 消费速率关系 速率均衡，每条数据必须完整处理 上游极快且数据不可丢失（如落盘日志） 上游极快，只需渲染最新状态即可 新请求到达时应立即中断旧任务 3. 多界面共享与屏幕旋转策略 ViewModel 内共享 + 旋转保活 + 后台停流 单次按需拉取，无需跨界面共享 进程级全局常驻广播（多页面实时监听） 首选核心载体 -- 推荐背压操作符 -- 推荐生命周期收集 -- KOTLIN推荐架构模板代码 // 选择上方参数自动生成模板..."
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "6.1 Android 协程架构规范：Scope、Retrofit、Room 与虚拟时间单测",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-1",
    "text": "6.1 Android 协程架构规范：Scope、Retrofit、Room 与虚拟时间单测 在现代 Android 架构（MVI / MVVM + Clean Architecture）中，协程串联了从 UI 层到数据层的全部异步链路。能否做到零 ANR、零泄漏与 100% 可单测，取决于以下四大基石的规范落地： 官方作用域底层配置速查表 Android 作用域 内置 CoroutineContext 自动取消时机 关键工程注意事项 viewModelScope SupervisorJob() + Dispatchers.Main.immediate ViewModel.onCleared()（屏幕旋转期间存活！） UI 状态加载、业务用例触发的首选作用域 lifecycleScope SupervisorJob() + Dispatchers.Main.immediate Lifecycle.Event.ON_DESTROY Fragment 内收集流务必用 viewLifecycleOwner.lifecycleScope，而非 this.lifecycleScope rememberCoroutineScope() 绑定 Compose 组合点生命周期 Composable "
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "官方作用域底层配置速查表",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-1-scopes",
    "text": "Android 作用域 内置 CoroutineContext 自动取消时机 关键工程注意事项 viewModelScope SupervisorJob() + Dispatchers.Main.immediate ViewModel.onCleared()（屏幕旋转期间存活！） UI 状态加载、业务用例触发的首选作用域 lifecycleScope SupervisorJob() + Dispatchers.Main.immediate Lifecycle.Event.ON_DESTROY Fragment 内收集流务必用 viewLifecycleOwner.lifecycleScope，而非 this.lifecycleSco"
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "Retrofit / Room 挂起原理解密与测试最佳实践",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-1-retrofit-room",
    "text": "Retrofit 2.6+ 原生 suspend：底层通过 KotlinExtensions.await()（内部即 suspendCancellableCoroutine）将 OkHttp Call.enqueue 异步回调桥接为挂起函数，本身就是 Main-Safe（主线程安全），调用方无需再额外套一层无谓的 withContext(Dispatchers.IO)！ Room 2.1+ 原生 suspend 与 Flow：Room 生成的 DAO 挂起方法会自动切换到内部的 queryExecutor / transactionExecutor 执行 SQLite 操作，同样天然 Main-Safe。 虚拟时间单元测试（kotl"
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "6.2 并发状态保护：Mutex 协程锁替代 synchronized 防死锁与饥饿",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-2",
    "text": "6.2 并发状态保护：Mutex 协程锁替代 synchronized 防死锁与饥饿 在多线程编程中，大家习惯随手用 synchronized(lock) 或 ReentrantLock 保护共享状态。但在协程世界里，把传统阻塞锁带入挂起逻辑会引发两类灾难： 编译期直接受阻：Kotlin 禁止在 synchronized { } 同步块内直接调用 suspend 函数（因为挂起恢复可能跨线程，导致解锁线程与加锁线程不同，破坏 Monitor 监视器语义）。 运行期线程池饥饿：即使块内没有挂起调用，若有 100 个协程在 Dispatchers.Default（仅 8 条线程）上竞争同一把 synchronized 锁，等待锁的协程会直接把物理线程阻塞挂死在操作系统内核，导致同池内其他完全无关的协程也被饿死！ KOTLINTokenRefresher.kt — 使用 Mutex.withLock 实现非阻塞挂起互斥（含不可重入警示） 复制 package com.example.app.auth import kotlinx.coroutines.sync.Mutex import kotlinx.coroutines.sync.withLock class TokenRefreshe"
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "6.3 协程故障 4 维排障决策树与 DebugProbes 线上诊断",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-3",
    "text": "6.3 协程故障 4 维排障决策树与 DebugProbes 线上诊断 面对线上偶发的 ANR、内存泄漏、协程永远不返回或静默丢任务，架构师应建立结构化的 4 维排障路径，结合 JVM 参数 -Dkotlinx.coroutines.debug 与 DebugProbes.dumpCoroutines() 快速锁定根因： Android 协程线上故障 4 维诊断决策树（症状 → 抓取手段 → 根因定位） 协程异常症状分诊入口 (Triage) 维度 1：内存/协程泄漏 抓取手段： • LeakCanary 查 ContinuationImpl • DebugProbes.dumpCoroutines 高频根因 Top 3： 1. GlobalScope / 裸 CoroutineScope 2. launch(Job()) 切断父子链 3. callbackFlow 忘写 awaitClose 4. Fragment 误用 this.lifecycleScope 对策：绑定宿主 Scope + 校验取消 维度 2：主线程 ANR / 掉帧 抓取手段： • StrictMode 磁盘/网络主线程告警 • Perfetto 查 Main 线程长切片 高频根因 Top 3： 1. 主线程调"
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "6.4 线上高频踩坑 Top 18（按症状一键筛选）",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-4",
    "text": "6.4 线上高频踩坑 Top 18（按症状一键筛选） 以下 18 条踩坑全部提炼自大型 Android / Kotlin 生产事故复盘，涵盖取消、异常、线程调度、Flow 热流与生命周期泄漏五大维度。点击下方标签按症状快速检索： 全部 Top 18 取消与异常传播 调度、死锁与并发 Flow、热流与 Channel 泄漏与生命周期 #01 catch(Exception) 或 runCatching 吞掉 CancellationException取消失效 · 高危 根因：CancellationException 继承自 IllegalStateException，会被广义 catch (e: Exception) 或标准库 runCatching 拦截并消化，导致本该取消的协程继续执行后续网络或状态更新。 修复：在 catch 首位显式写入 catch (e: CancellationException) { throw e }，或封装项目级 suspendRunCatching 统一放行取消异常。 #02 把 SupervisorJob() 或 Job() 当参数直接传给 launch / async破坏结构化并发 根因：scope.launch(SupervisorJob()"
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "6.5 核心源码类断点索引表（20 大必读类）",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-5",
    "text": "6.5 核心源码类断点索引表（20 大必读类） 按模块整理 kotlin.coroutines 与 kotlinx.coroutines 最具含金量的 20 个核心类与建议源码断点位置，方便在 Android Studio / IntelliJ IDEA 中一键 Cmd+O 精读： # 核心类名 所属模块 / 包路径 核心职责与建议源码断点方法 01CoroutineContextkotlin.coroutines不可变上下文协议；断点 plus() 看拦截器置顶逻辑 02CombinedContextkotlin.coroutines左倾持久化链表实现；断点 get() / minusKey() 03Continuationkotlin.coroutinesCPS 续体根接口；核心方法 resumeWith(Result&lt;T&gt;) 04BaseContinuationImplkotlin.coroutines.jvm.internal状态机基类；断点 resumeWith() 外层 while(true) 蹦床循环 05ContinuationImplkotlin.coroutines.jvm.internal支持拦截器缓存的状态机子类；断点 intercepted() "
  },
  {
    "module": "模块 06 · Android 调优与 Top 18 坑",
    "title": "6.6 架构师级高频 QA（点击展开深度解答）",
    "url": "pages/06-android-perf-pitfalls.html#sec-6-6",
    "text": "6.6 架构师级高频 QA（点击展开深度解答） Q1：为什么 viewModelScope 内置的是 SupervisorJob() + Dispatchers.Main.immediate，而不是普通 Job() + Dispatchers.Main？ 两项选型都直击 Android 痛点：第一，一个 ViewModel 通常同时承载多个独立请求（如拉取用户信息、刷新红点、提交统计），使用 SupervisorJob() 确保某一个非关键协程失败不会把整个 viewModelScope 永久取消（否则页面后续点击彻底失效）；第二，ViewModel 方法绝大多数由主线程 UI 事件触发，Main.immediate 在已在主线程时免去一次 Handler.post 排队，避免白白推迟一帧（16.6ms）才触发 Loading 状态渲染。 Q2：挂起函数真的“完全没有”性能开销吗？高频循环里写 suspend 需要注意什么？ 并非绝对零开销。非尾调用的 suspend 函数首次进入时会在堆上分配一个 ContinuationImpl 状态机对象；如果在每秒执行数十万次的紧密内层循环里无必要地把简单计算标记为 suspend，会带来可观的年轻代 GC 压力。优化原则：粗粒度挂起，细粒度"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#01 catch(Exception) 或 runCatching 吞掉 CancellationException",
    "url": "pages/06-android-perf-pitfalls.html#pf-1",
    "text": "根因：CancellationException 继承自 IllegalStateException，会被广义 catch (e: Exception) 或标准库 runCatching 拦截并消化，导致本该取消的协程继续执行后续网络或状态更新。 修复：在 catch 首位显式写入 catch (e: CancellationException) { throw e }，或封装项目级 suspendRunCatching 统一放行取消异常。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#02 把 SupervisorJob() 或 Job() 当参数直接传给 launch / async",
    "url": "pages/06-android-perf-pitfalls.html#pf-2",
    "text": "根因：scope.launch(SupervisorJob()) 会覆盖外层 scope 的父 Job，不仅切断宿主取消链造成页面销毁后任务泄漏，而且外层 launch 自身仍是普通 Job，其内部兄弟协程依然一损俱损。 修复：局部隔离使用 supervisorScope { }；顶层作用域在构造时传入 CoroutineScope(SupervisorJob() + ...)。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#03 在生产代码中使用 GlobalScope.launch 引发内存泄漏与任务失控",
    "url": "pages/06-android-perf-pitfalls.html#pf-3",
    "text": "根因：GlobalScope 没有关联任何 Job，无法统一取消、无法追踪活跃任务、也难以在单测中注入 TestDispatcher，协程内隐式捕获的 Activity/View 引用极易造成 OOM。 修复：优先使用 viewModelScope / lifecycleScope；跨页面保活任务请通过 DI 注入显式命名的 applicationScope。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#04 在 Android 主线程或 suspend 函数内部调用 runBlocking 导致 ANR 死锁",
    "url": "pages/06-android-perf-pitfalls.html#pf-4",
    "text": "根因：runBlocking 会硬阻塞当前物理线程等待内部协程完成。若内部再切回 Dispatchers.Main 或在单线程调度器内嵌套调用，会 100% 形成永久死锁。 修复：将外层改为 suspend 函数或使用 coroutineScope {} / withContext() 挂起等待，严禁在生产业务链路中使用 runBlocking。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#05 在 Dispatchers.Default 或 Main 上执行阻塞式磁盘/同步网络 I/O",
    "url": "pages/06-android-perf-pitfalls.html#pf-5",
    "text": "根因：Dispatchers.Default 并发上限仅为 CPU 核心数（如 4~8），执行 FileInputStream.read()、Thread.sleep() 或 CompletableFuture.get() 会瞬间占满全部核心 Worker，导致全 App 计算协程卡死。 修复：一切阻塞 I/O 必须封装在 withContext(Dispatchers.IO) 内，使挂起函数天生具备 Main-Safe 属性；高危慢 I/O 进一步用 Dispatchers.IO.limitedParallelism(N) 隔离。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#06 在子协程上挂载 CoroutineExceptionHandler 期望捕获异常却直接崩溃",
    "url": "pages/06-android-perf-pitfalls.html#pf-6",
    "text": "根因：普通子协程抛异常时直接向上委托给父协程，完全不会查阅自己携带的 CEH。 修复：CEH 只能挂在顶层根 CoroutineScope 或 SupervisorJob 的直接子协程上；若需局部恢复，请直接在协程体内部使用 try-catch。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#07 启动 async 却从未调用 await()，或误以为 try { childAsync.await() } 能阻止父取消",
    "url": "pages/06-android-perf-pitfalls.html#pf-7",
    "text": "根因：根 async 不调用 await() 会静默吞掉异常；而在普通 coroutineScope 内，子 async 抛出异常的瞬间就会立刻取消父协程，外层包住 await() 的 try-catch 根本拦不住父级联取消。 修复：无返回值用 launch；需要独立捕获部分失败的并行 async，必须放入 supervisorScope { } 中再逐个 try { d.await() } catch。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#08 长时间 CPU 密集循环未检查取消状态，退页后继续后台空转耗电",
    "url": "pages/06-android-perf-pitfalls.html#pf-8",
    "text": "根因：协程取消是协作式的，纯计算 for/while 循环没有挂起点时不会自动感知 cancel()。 修复：在循环内加入 ensureActive()、while (isActive) 或在需礼让线程时调用 yield()。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#09 在 finally 块中直接调用 suspend 清理函数却未包裹 NonCancellable",
    "url": "pages/06-android-perf-pitfalls.html#pf-9",
    "text": "根因：协程取消进入 finally 时状态已是 Cancelling，任何普通 suspend 调用都会立刻再次抛出 CancellationException，导致关闭连接或回滚状态失败。 修复：将 finally 中的短耗时挂起清理代码包裹在 withContext(NonCancellable) { ... } 中。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#10 调用 scope.cancel() 后继续向同一个 Scope 启动新协程，任务全部静默消失",
    "url": "pages/06-android-perf-pitfalls.html#pf-10",
    "text": "根因：CoroutineScope.cancel() 会把内部 Job 永久置为 Cancelled 终态，此后该 Scope 上所有的 launch 都会瞬间被取消而不执行任何代码，且不报错！ 修复：若只是想取消正在跑的子任务但保留 Scope 继续复用（如搜索重置、下拉刷新），务必调用 scope.coroutineContext.cancelChildren()。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#11 同一个协程递归重入 Mutex.withLock 造成永久自死锁",
    "url": "pages/06-android-perf-pitfalls.html#pf-11",
    "text": "根因：kotlinx.coroutines.sync.Mutex 是非重入锁，外层函数 withLock 调用同样加锁的内层函数会永久挂起自己。 修复：严格区分带锁的公开入口与无锁的内部私有方法（private suspend fun doWorkLocked()），或改用 limitedParallelism(1) 串行调度器。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#12 在 Fragment / Activity 中继续使用废弃的 launchWhenStarted 或裸 launch 收集 Flow",
    "url": "pages/06-android-perf-pitfalls.html#pf-12",
    "text": "根因：launchWhenStarted 退后台只暂停不取消上游流；Fragment 使用 lifecycleScope 而非 viewLifecycleOwner.lifecycleScope 会在 View 重建后叠加多个重复收集器。 修复：统一使用 viewLifecycleOwner.lifecycleScope.launch { viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) { ... } }（Compose 用 collectAsStateWithLifecycle()）。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#13 在 flow {} 构建器内部直接调用 withContext 切线程导致崩溃",
    "url": "pages/06-android-perf-pitfalls.html#pf-13",
    "text": "根因：违反 Flow 的 Context Preservation 契约，SafeCollector 检测到发射上下文与收集上下文不一致，抛出 IllegalStateException: Flow invariant is violated。 修复：使用下游操作符 .flowOn(Dispatchers.IO) 声明上游执行线程；如需多协程并发发射，请改用 channelFlow { }。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#14 SharedFlow 默认配置下调用 tryEmit 静默丢事件，或用 stateIn(Eagerly) 后台耗电",
    "url": "pages/06-android-perf-pitfalls.html#pf-14",
    "text": "根因：无参 MutableSharedFlow() 的 replay = 0, extraBufferCapacity = 0, SUSPEND，无活跃收集者时 tryEmit() 必返回 false 丢弃事件；SharingStarted.Eagerly 会在 App 退后台后仍死守上游数据流。 修复：热事件明确配置 extraBufferCapacity 与 DROP_OLDEST（或使用 Channel(BUFFERED)）；ViewModel 中 stateIn 默认采用 SharingStarted.WhileSubscribed(5_000)。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#15 callbackFlow 忘记在末尾调用 awaitClose 或使用 suspendCoroutine 桥接网络",
    "url": "pages/06-android-perf-pitfalls.html#pf-15",
    "text": "根因：callbackFlow 没有 awaitClose {} 会立刻抛出 IllegalStateException 强制终止流，且无法反注册监听器；裸 suspendCoroutine 无法响应取消释放底层资源。 修复：多值回调必用 callbackFlow + awaitClose { unregister() }；单次回调必用 suspendCancellableCoroutine + invokeOnCancellation。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#16 误用 Dispatchers.Unconfined 导致线程漂移更新 UI 崩溃或阻塞定时器",
    "url": "pages/06-android-perf-pitfalls.html#pf-16",
    "text": "根因：Unconfined 恢复后直接跑在唤醒它的任意后台线程（如 DefaultExecutor），既容易触发 CalledFromWrongThreadException，又可能阻塞全进程共享的 delay() 定时器线程。 修复：永远显式指定 Main.immediate / Default / IO，生产业务禁止使用 Unconfined。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#17 使用 withTimeout 打开资源却未妥善清理，或误用 async { }.await() 伪并发",
    "url": "pages/06-android-perf-pitfalls.html#pf-17",
    "text": "根因：withTimeout 在超时的瞬间抛出 TimeoutCancellationException，若资源在超时边界打开且没在 finally 关闭即发生 FD 泄漏；而紧连着写 async { a() }.await(); async { b() }.await() 完全退化为串行。 修复：优先用 withTimeoutOrNull 并在 try-finally 中回收句柄；并发聚合务必先全部 async 再统一 await() / awaitAll()。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#18 业务类硬编码 Dispatchers.IO，导致单元测试无法虚拟时间且 CI 频发抖动",
    "url": "pages/06-android-perf-pitfalls.html#pf-18",
    "text": "根因：Repository/UseCase 内部写死 withContext(Dispatchers.IO) 后，runTest 的虚拟时钟无法接管真实线程池，导致断言竞态失败（Flaky Tests）。 修复：通过构造函数依赖注入 CoroutineDispatcher = Dispatchers.IO（或 DispatcherProvider 接口），测试时统一替换为 StandardTestDispatcher。"
  }
];
