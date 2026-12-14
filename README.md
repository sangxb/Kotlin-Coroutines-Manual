# Kotlin 协程深度技术电子书：从结构化并发、CPS 状态机到 Android 工程排障

> 面向 Android 与 Kotlin 资深工程师的 10 章体系化深度电子书。基于 Kotlin 2.0 &amp; kotlinx.coroutines 1.9 源码基准，分为 3 大篇章、10 个独立精讲章节，逐层剖解结构化并发 Job 树、CPS 字节码状态机、CancellableContinuationImpl 原子状态机、CoroutineScheduler 工作窃取引擎、JobSupport 6 状态机与双向异常传播、Flow/Channel 响应式背压、Mutex/Semaphore 并发同步，以及虚拟时间测试与线上踩坑 Top 18。

## 在线阅读与本地打开

- **GitHub Pages 在线电子书**：👉 **https://sangxb.github.io/Kotlin-Coroutines-Manual/**
- **本地离线阅读**：克隆仓库后直接双击根目录下的 `index.html`，零外部 CDN 依赖，可离线完整阅读全书 10 章，支持进度记忆、字号调节与 `⌘K` 全书搜索。

## 全书分篇目录（共 3 篇 · 10 章）

### 第一篇：协程核心模型与结构化并发

| 章 | 标题 | 定位 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **01** | [第 1 章：协程设计哲学、构建器全景与 4 大启动模式](./pages/01-coroutines-builders.html) | 基础必读 | Coroutine Builders, CoroutineStart, UNDISPATCHED, LAZY vs ATOMIC, Main-Safe |
| **02** | [第 2 章：CoroutineContext 四元素链表与结构化并发 Job 树源码](./pages/02-context-structured-concurrency.html) | 架构基石 | CoroutineContext, CombinedContext, Job Tree, coroutineScope, Structured Concurrency |
### 第二篇：编译器状态机与调度取消内核

| 章 | 标题 | 定位 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **03** | [第 3 章：suspend 挂起函数底层：CPS 变换与状态机字节码深潜](./pages/03-suspend-cps-bytecode.html) | 编译器内核 | CPS Transform, ContinuationImpl, COROUTINE_SUSPENDED, BaseContinuationImpl, 尾调用消除 |
| **04** | [第 4 章：回调桥接、CancellableContinuationImpl 原子状态机与超时控制](./pages/04-cancellable-continuation-timeout.html) | 续体状态机 | suspendCancellableCoroutine, CancellableContinuationImpl, CAS 状态机, withTimeoutOrNull, invokeOnCancellation |
| **05** | [第 5 章：Dispatchers 调度器与 CoroutineScheduler Work-Stealing 内核](./pages/05-dispatchers-workstealing.html) | 调度引擎 | CoroutineScheduler, Work-Stealing, WorkQueue, limitedParallelism, HandlerDispatcher |
| **06** | [第 6 章：协作式取消引擎与 JobSupport 生命周期状态机](./pages/06-cooperative-cancellation.html) | 取消内核 | JobSupport 6 状态, isActive / ensureActive, yield(), NonCancellable, cancelChildren |
| **07** | [第 7 章：异常传播机制、SupervisorJob 隔离边界与交互模拟器](./pages/07-exception-supervisor.html) | 容错内核 | CancellationException, SupervisorJob, supervisorScope, CEH 3 铁律, 交互模拟器 |
### 第三篇：响应式流、并发同步与 Android 排障宝典

| 章 | 标题 | 定位 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **08** | [第 8 章：Flow 冷热流与 Channel 协作选型指南](./pages/08-flow-channel-synergy.html) | 响应式数据流 | Flow & flowOn, Backpressure, StateFlow, SharedFlow, repeatOnLifecycle, callbackFlow, 交互决策器 |
| **09** | [第 9 章：协程并发安全（Mutex/Semaphore）与 Android Jetpack 工程落地](./pages/09-concurrency-android-jetpack.html) | 工程实战 | Mutex, Semaphore, synchronized 陷阱, viewModelScope, Retrofit & Room, 容错降级 |
| **10** | [第 10 章：协程测试、泄漏诊断决策树、Top 18 踩坑与 20 类源码索引](./pages/10-testing-pitfalls-appendix.html) | 测试与排障宝典 | runTest, StandardTestDispatcher, 4 维诊断树, Top 18 踩坑, 20 类源码索引, 8 题深度 QA |
