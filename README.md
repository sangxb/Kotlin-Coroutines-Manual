# Kotlin 协程深度技术手册：从结构化并发到 JVM 字节码与 Android 性能调优

> 面向 Android 与 Kotlin 资深工程师的体系化深度手册。基于 Kotlin 2.0 &amp; kotlinx.coroutines 1.9 源码基准，以 20% 工程规范 + 80% 底层内核 的黄金比例，逐层剖解 CPS 状态机反编译、CoroutineScheduler 工作窃取引擎、双向异常传播、Flow/Channel 响应式背压，以及线上高频踩坑 Top 18。

## 在线阅读与本地打开

- **GitHub Pages 在线阅读**：👉 **https://sangxb.github.io/Kotlin-Coroutines-Manual/**
- **本地离线阅读**：克隆仓库后直接双击根目录下的 `index.html`，零外部 CDN 依赖，可离线完整浏览全部 6 个独立模块并使用跨页搜索与交互工具。

## 模块目录索引

| 编号 | 模块名称 | 权重 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **01** | [模块一：协程核心抽象、CoroutineContext 与结构化并发](./pages/01-basics-structured.html) | 核心抽象与规范 · ~20% | Structured Concurrency, CoroutineContext, CombinedContext, CoroutineStart, Job Tree |
| **02** | [模块二：挂起函数底层原理——CPS 变换与状态机反编译](./pages/02-suspend-cps.html) | 字节码与续体内核 · ~18% | CPS Transform, ContinuationImpl, COROUTINE_SUSPENDED, BaseContinuationImpl, suspendCancellableCoroutine |
| **03** | [模块三：Dispatchers 调度器与 CoroutineScheduler 工作窃取引擎](./pages/03-dispatchers-scheduler.html) | 并发调度源码 · ~16% | CoroutineScheduler, Work-Stealing, Main.immediate, limitedParallelism, HandlerDispatcher |
| **04** | [模块四：协作式取消、双向异常传播与 Supervisor 隔离状态机](./pages/04-cancellation-exception.html) | 取消与异常状态机 · ~16% | CancellationException, SupervisorJob, supervisorScope, CEH 3 铁律, NonCancellable, 交互模拟器 |
| **05** | [模块五：Flow 冷流管线、StateFlow/SharedFlow 热流与 Channel 并发模型](./pages/05-flow-channel.html) | 数据流与背压 · ~15% | Flow & flowOn, Backpressure, StateFlow, SharedFlow, repeatOnLifecycle, callbackFlow, 交互决策器 |
| **06** | [模块六：Android 协程性能优化、4 维排障与线上踩坑 Top 18](./pages/06-android-perf-pitfalls.html) | 性能调优与避雷 · ~15% | viewModelScope, Mutex vs synchronized, Top 18 踩坑, 20 类源码索引, 架构师 QA |
