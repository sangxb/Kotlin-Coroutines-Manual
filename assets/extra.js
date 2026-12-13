/* ==========================================================================
   Kotlin Coroutines Technical Handbook — Interactive Simulators
   1. Module 04: Exception & Cancellation Propagation Simulator
   2. Module 05: Flow Backpressure & Hot/Cold Strategy Decider
   ========================================================================== */
(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. Module 04: Exception & Cancellation Propagation Simulator
  // ------------------------------------------------------------------------
  function initExceptionSimulator() {
    const box = document.getElementById("sim-exception-box");
    if (!box) return;

    const scopeEl = document.getElementById("sim-exc-scope");
    const builderEl = document.getElementById("sim-exc-builder");
    const typeEl = document.getElementById("sim-exc-type");
    const cehEl = document.getElementById("sim-exc-ceh");

    const parentVal = document.getElementById("sim-exc-parent");
    const parentSub = document.getElementById("sim-exc-parent-sub");
    const siblingVal = document.getElementById("sim-exc-sibling");
    const siblingSub = document.getElementById("sim-exc-sibling-sub");
    const cehVal = document.getElementById("sim-exc-ceh-out");
    const cehSub = document.getElementById("sim-exc-ceh-sub");
    const appVal = document.getElementById("sim-exc-app");
    const appSub = document.getElementById("sim-exc-app-sub");
    const explainText = document.getElementById("sim-exc-explain-text");

    function setMetric(valEl, subEl, text, sub, color) {
      valEl.textContent = text;
      valEl.style.color = color || "var(--accent)";
      subEl.textContent = sub;
    }

    function update() {
      const scope = scopeEl.value;
      const builder = builderEl.value;
      const excType = typeEl.value;
      const ceh = cehEl.value;

      const isCancel = excType === "cancel" || excType === "timeout";
      const isSupervisor = scope === "supervisor_scope_obj" || scope === "supervisor_scope_fn";
      const isLocalScopeFn = scope === "coroutine_scope_fn" || scope === "supervisor_scope_fn";
      const isWrongSupArg = scope === "wrong_supervisor_arg";

      // Case 1: CancellationException or TimeoutCancellationException
      if (isCancel) {
        const excLabel = excType === "timeout" ? "TimeoutCancellationException" : "CancellationException";
        if (builder === "async_awaited") {
          setMetric(parentVal, parentSub, "存活 (Active)", "取消异常不向上取消父作用域", "#10b981");
          setMetric(siblingVal, siblingSub, "存活 (Active)", "兄弟协程不受单个子取消影响", "#10b981");
          setMetric(cehVal, cehSub, "不触发", "CEH 永远忽略 CancellationException", "#64748b");
          setMetric(appVal, appSub, "await() 处抛出", "若未 try-catch await()，仅取消当前调用协程", "#f59e0b");
          explainText.textContent =
            excLabel + " 属于正常取消信号，JobSupport.childCancelled() 对取消类异常直接静默放行，不取消父与兄弟；但调用 d.await() 时会向调用者重抛该取消异常，若未用 withTimeoutOrNull 或局部捕获，可能导致当前执行流提前中止。";
        } else {
          setMetric(parentVal, parentSub, "存活 (Active)", "子取消被父静默吸收", "#10b981");
          setMetric(siblingVal, siblingSub, "存活 (Active)", "兄弟协程继续正常运行", "#10b981");
          setMetric(cehVal, cehSub, "不触发", "取消信号永不进入 CEH", "#64748b");
          setMetric(appVal, appSub, "安全无崩溃", "仅抛出异常的该子协程静默终止", "#10b981");
          explainText.textContent =
            excLabel + " 遵循“取消静默规则”：子协程正常终止，父 Job 与兄弟协程均不受波及，CEH 不会被触发。注意：切勿在子协程内部用 catch(Exception) 吞掉它，否则取消失效！";
        }
        return;
      }

      // Case 2: Normal RuntimeException / IOException
      if (isSupervisor) {
        // SupervisorJob / supervisorScope
        if (builder === "async_unawaited") {
          setMetric(parentVal, parentSub, "存活 (Active)", "Supervisor 截断向上传播", "#10b981");
          setMetric(siblingVal, siblingSub, "存活 (Active)", "兄弟协程完全隔离", "#10b981");
          setMetric(cehVal, cehSub, "不触发 ❌", "根/Supervisor 子 async 异常封存在 Deferred 中", "#f59e0b");
          setMetric(appVal, appSub, "异常被静默吞没!", "隐患：未调 await() 导致故障彻底隐身", "#f59e0b");
          explainText.textContent =
            "在 SupervisorJob / supervisorScope 下直接启动的 async 视为独立根 Deferred：异常被封存在 Deferred 对象里，既不取消父/兄弟，也不触发 CEH。如果不调用 await()，异常将彻底石沉大海，这是线上极易忽略的静默故障点！";
        } else if (builder === "async_awaited") {
          setMetric(parentVal, parentSub, "存活 (Active)", "Supervisor 保持存活", "#10b981");
          setMetric(siblingVal, siblingSub, "存活 (Active)", "兄弟协程继续运行", "#10b981");
          setMetric(cehVal, cehSub, "不触发", "async 异常归调用方 try-catch 负责", "#64748b");
          setMetric(appVal, appSub, "await() 处同步抛出", "可在 await() 外层 try-catch 精准捕获", "#0284c7");
          explainText.textContent =
            "这是并行容错聚合的标准最佳实践：在 supervisorScope 中并发启动多个 async，再分别对每个 d.await() 做 try-catch，既能精准捕获单路失败，又绝不连累其他兄弟请求。";
        } else {
          // launch directly under Supervisor
          const cehWorks = ceh === "root";
          setMetric(parentVal, parentSub, "存活 (Active)", "childCancelled() = false 隔离", "#10b981");
          setMetric(siblingVal, siblingSub, "存活 (Active)", "兄弟协程毫发无损", "#10b981");
          if (cehWorks) {
            setMetric(cehVal, cehSub, "成功触发 ✅", "Supervisor 直接子 launch 视为独立根", "#10b981");
            setMetric(appVal, appSub, "CEH 兜底不崩溃", "建议仍优先在业务内 try-catch 恢复", "#10b981");
            explainText.textContent =
              "SupervisorJob 阻断了异常向上蔓延，因此该直接子 launch 必须自行处理未捕获异常：它会查询自身或父 Scope 上挂载的 CEH 并成功触发回调，兄弟协程继续正常运行。";
          } else {
            setMetric(cehVal, cehSub, "未生效 ❌", ceh === "nested_child" ? "挂在更深层子协程上的 CEH 无效" : "未配置顶层 CEH", "#ef4444");
            setMetric(appVal, appSub, "直接崩溃 (Crash)!", "交由线程 UncaughtExceptionHandler 杀进程", "#ef4444");
            explainText.textContent =
              "警惕误区！SupervisorJob 只防“连累兄弟”，并不会自动“吞掉异常”！当直接子 launch 抛异常且无 try-catch、无有效根 CEH 时，异常依然会穿透到 Android 主线程/默认线程的 UncaughtExceptionHandler 导致 App 崩溃。";
          }
        }
        return;
      }

      // Case 3: Standard Job / coroutineScope / Wrong launch(SupervisorJob())
      if (isLocalScopeFn && scope === "coroutine_scope_fn") {
        setMetric(parentVal, parentSub, "被级联取消 ❌", "coroutineScope 失败并向上重抛", "#ef4444");
        setMetric(siblingVal, siblingSub, "全部被取消 ❌", "父进入 Cancelling，广播取消所有兄弟", "#ef4444");
        setMetric(cehVal, cehSub, "不在此层触发", "coroutineScope 将异常同步抛给外层调用方", "#64748b");
        setMetric(appVal, appSub, "同步抛给外层", "外层可用 try { coroutineScope {} } catch 捕获", "#f59e0b");
        explainText.textContent =
          "coroutineScope {} 是结构化并发的原子聚合边界：无论内部是 launch 还是 async（哪怕没调 await），只要任一子协程抛非取消异常，都会立刻取消全部兄弟协程，并把异常直接抛给 coroutineScope 的调用者（可在外层用常规 try-catch 捕获）。";
        return;
      }

      // Standard Job() or Wrong launch(SupervisorJob())
      const cehEffective = ceh === "root" && !isWrongSupArg;
      setMetric(
        parentVal,
        parentSub,
        isWrongSupArg ? "外层 launch 被取消 ❌" : "被永久取消 ❌",
        isWrongSupArg ? "匿名 SupervisorJob 切断原 Scope 且无法保护兄弟" : "普通 Job 一旦子异常立刻进入 Cancelled 终态",
        "#ef4444"
      );
      setMetric(
        siblingVal,
        siblingSub,
        "全部被连带取消 ❌",
        isWrongSupArg ? "因为兄弟的直接父节点是普通 launch 而非 SupervisorJob！" : "双向传播：子→父→全部兄弟级联取消",
        "#ef4444"
      );

      if (cehEffective) {
        setMetric(cehVal, cehSub, "顶层 CEH 触发 ✅", "仅根 Scope 的 CEH 兜底记录（Scope 已死）", "#10b981");
        setMetric(appVal, appSub, "CEH 兜底不崩溃", "但原 Scope 已永久死亡，无法再 launch 新任务！", "#f59e0b");
      } else {
        setMetric(
          cehVal,
          cehSub,
          "完全失效 ❌",
          isWrongSupArg
            ? "传参 SupervisorJob() 破坏了原有上下文归属"
            : ceh === "nested_child"
            ? "违背铁律1：普通子协程上的 CEH 永不触发"
            : "未配置根 CEH",
          "#ef4444"
        );
        setMetric(appVal, appSub, "App 崩溃 (Crash)!", "未捕获异常直达 JVM UncaughtExceptionHandler", "#ef4444");
      }

      if (isWrongSupArg) {
        explainText.textContent =
          "经典灾难反模式！scope.launch(SupervisorJob()) 会让外层 launch 挂载到无主匿名 SupervisorJob 上（宿主页面销毁也无法取消它），同时该外层 launch 本身只是普通 StandaloneCoroutine（普通 Job），所以它内部的子协程依然遵循一损俱损，一个炸全部死！请立刻改用 supervisorScope {}。";
      } else if (builder === "async_unawaited") {
        explainText.textContent =
          "高危认知误区：在普通 Job 下启动的子 async 即使从未调用 await()，其异常依然会在抛出瞬间立刻调用 parent.childCancelled() 取消父 Scope 与所有兄弟协程！";
      } else {
        explainText.textContent =
          "普通 Job 遵循“双向异常传播”：子协程失败 → 取消父 Job → 级联取消全部兄弟协程 → 等所有子清理完毕后交给根 Scope 的 CEH。切记普通 Job 失败后会永久停留在 Cancelled 状态，后续无法再复用该 Scope。";
      }
    }

    [scopeEl, builderEl, typeEl, cehEl].forEach(function (el) {
      el.addEventListener("change", update);
    });
    update();
  }

  // ------------------------------------------------------------------------
  // 2. Module 05: Flow Backpressure & Hot/Cold Strategy Decider
  // ------------------------------------------------------------------------
  function initFlowDecider() {
    const box = document.getElementById("sim-flow-box");
    if (!box) return;

    const kindEl = document.getElementById("sim-flow-kind");
    const speedEl = document.getElementById("sim-flow-speed");
    const sharingEl = document.getElementById("sim-flow-sharing");

    const carrierVal = document.getElementById("sim-flow-carrier");
    const carrierSub = document.getElementById("sim-flow-carrier-sub");
    const opVal = document.getElementById("sim-flow-op");
    const opSub = document.getElementById("sim-flow-op-sub");
    const lifeVal = document.getElementById("sim-flow-life");
    const lifeSub = document.getElementById("sim-flow-life-sub");
    const codeTitle = document.getElementById("sim-flow-code-title");
    const codeEl = document.getElementById("sim-flow-code");

    function update() {
      const kind = kindEl.value;
      const speed = speedEl.value;
      const sharing = sharingEl.value;

      let carrier = "StateFlow<UiState>";
      let cSub = "始终保存最新快照 + 内置 equals 去重";
      let op = "WhileSubscribed(5_000)";
      let oSub = "旋转保活 5 秒，后台自动断流省电";
      let life = "repeatOnLifecycle(STARTED)";
      let lSub = "Compose 对应 collectAsStateWithLifecycle()";
      let title = "推荐模板：StateFlow 单向数据流";
      let snippet = "";

      if (kind === "oneshot") {
        carrier = "Channel(BUFFERED) + receiveAsFlow()";
        cSub = "单消费者精确消费 1 次，后台暂存不丢事件";
        op = "Channel.BUFFERED (64)";
        oSub = "或用 UI State 待消费事件队列（Google 官方首选）";
        life = "repeatOnLifecycle(STARTED)";
        lSub = "配合 Dispatchers.Main.immediate 防极端丢帧";
        title = "推荐模板：一次性 UI 导航/弹窗事件通道";
        snippet =
          "private val _navEvents = Channel<NavEvent>(Channel.BUFFERED)\n" +
          "val navEvents: Flow<NavEvent> = _navEvents.receiveAsFlow()\n\n" +
          "fun onOrderSuccess(id: String) {\n" +
          "    viewModelScope.launch {\n" +
          "        _navEvents.send(NavEvent.OpenReceipt(id))\n" +
          "    }\n" +
          "}\n\n" +
          "// Activity/Fragment 中收集：\n" +
          "viewLifecycleOwner.lifecycleScope.launch {\n" +
          "    viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {\n" +
          "        withContext(Dispatchers.Main.immediate) {\n" +
          "            viewModel.navEvents.collect { navigate(it) }\n" +
          "        }\n" +
          "    }\n" +
          "}";
      } else if (kind === "search") {
        carrier = "MutableStateFlow<String> + flatMapLatest";
        cSub = "输入即状态，上游变化立刻取消旧网络请求";
        op = "debounce(300) + flatMapLatest";
        oSub = "防抖降频 + 自动取消过期搜索请求防竞态乱序";
        life = "repeatOnLifecycle(STARTED)";
        lSub = "stateIn(WhileSubscribed(5_000)) 缓存最新搜索结果";
        title = "推荐模板：实时搜索防抖与竞态取消管线";
        snippet =
          "private val queryFlow = MutableStateFlow(\"\")\n\n" +
          "@OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)\n" +
          "val searchResults: StateFlow<SearchUiState> = queryFlow\n" +
          "    .debounce(300L)\n" +
          "    .map { it.trim() }\n" +
          "    .distinctUntilChanged()\n" +
          "    .flatMapLatest { keyword ->\n" +
          "        if (keyword.isEmpty()) flowOf(SearchUiState.Idle)\n" +
          "        else repo.searchFlow(keyword).flowOn(Dispatchers.IO)\n" +
          "    }\n" +
          "    .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), SearchUiState.Idle)";
      } else if (kind === "sensor") {
        carrier = sharing === "single_cold" ? "Cold Flow + conflate()" : "SharedFlow(DROP_OLDEST)";
        cSub = "高频数据流严禁无界缓存，优先丢弃过期中间帧";
        op = speed === "fast_prod_keep" ? "buffer(64, SUSPEND)" : "conflate() / sample(16)";
        oSub = speed === "fast_prod_keep" ? "满 64 挂起上游，保数据完整" : "只保留最新采样，杜绝主线程积压掉帧";
        life = "repeatOnLifecycle(STARTED)";
        lSub = "退后台必须立刻停流释放传感器与电量";
        title = "推荐模板：高频行情/传感器流背压治理";
        snippet =
          "val tickerFlow: Flow<QuoteTick> = marketSocket.observeTicks()\n" +
          "    .flowOn(Dispatchers.IO)\n" +
          (speed === "fast_prod_keep"
            ? "    .buffer(capacity = 64, onBufferOverflow = BufferOverflow.SUSPEND)\n"
            : "    .conflate() // 下游来不及渲染时自动跳过过期帧，只保留最新报价\n") +
          (sharing === "vm_rotate"
            ? "    .shareIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), replay = 1)"
            : "    .distinctUntilChanged()");
      } else if (kind === "callback_sdk") {
        carrier = "callbackFlow { ... awaitClose {} }";
        cSub = "将多值回调 SDK 转为支持自动反注册的冷 Flow";
        op = speed === "fast_prod_latest" ? "conflate() + distinctUntilChanged()" : "buffer(Channel.BUFFERED)";
        oSub = "回调线程中用 trySend() 非阻塞投递，严禁遗漏 awaitClose";
        life = sharing === "vm_rotate" ? "stateIn(WhileSubscribed(5_000))" : "flowWithLifecycle(STARTED)";
        lSub = "界面退后台自动触发 awaitClose 反注册 SDK 监听器";
        title = "推荐模板：多值回调 SDK 桥接与自动反注册";
        snippet =
          "fun observeLocation(): Flow<Location> = callbackFlow {\n" +
          "    val listener = LocationListener { loc -> trySend(loc) }\n" +
          "    locationManager.requestUpdates(listener)\n" +
          "    awaitClose {\n" +
          "        // 退后台或页面销毁时自动执行，彻底杜绝系统服务泄漏\n" +
          "        locationManager.removeUpdates(listener)\n" +
          "    }\n" +
          "}\n" +
          (speed === "fast_prod_latest" ? ".conflate()\n" : ".buffer(Channel.BUFFERED)\n") +
          ".flowOn(Dispatchers.IO)";
      } else {
        // Default: ui_state
        carrier = sharing === "single_cold" ? "Cold Flow<T>" : "StateFlow<UiState>";
        cSub = sharing === "app_global" ? "进程级只读 StateFlow（SharingStarted.Eagerly）" : "单向数据流状态容器（asStateFlow 只读暴露）";
        op = speed === "cancel_prev" ? "collectLatest / flatMapLatest" : speed === "fast_prod_keep" ? "buffer(64)" : "conflate (StateFlow 内置)";
        oSub = speed === "cancel_prev" ? "新状态到来时立刻中止旧渲染任务" : "StateFlow 天然合并中间态且按 equals 去重";
        life = "repeatOnLifecycle(STARTED)";
        lSub = "Compose 直接使用 uiState.collectAsStateWithLifecycle()";
        title = "推荐模板：ViewModel 标准 UI State 热流";
        const started =
          sharing === "app_global"
            ? "SharingStarted.Eagerly"
            : "SharingStarted.WhileSubscribed(stopTimeoutMillis = 5_000L)";
        snippet =
          "val uiState: StateFlow<ProfileUiState> = repo.observeProfile()\n" +
          "    .flowOn(Dispatchers.IO)\n" +
          (speed === "fast_prod_keep" ? "    .buffer(64)\n" : "") +
          "    .map<Profile, ProfileUiState> { ProfileUiState.Success(it) }\n" +
          "    .catch { emit(ProfileUiState.Error(it.message ?: \"Load failed\")) }\n" +
          "    .stateIn(\n" +
          "        scope = viewModelScope,\n" +
          "        started = " + started + ",\n" +
          "        initialValue = ProfileUiState.Loading\n" +
          "    )";
      }

      carrierVal.textContent = carrier;
      carrierSub.textContent = cSub;
      opVal.textContent = op;
      opSub.textContent = oSub;
      lifeVal.textContent = life;
      lifeSub.textContent = lSub;
      codeTitle.textContent = title;
      codeEl.setAttribute("data-raw", snippet);
      if (window.HandbookUI && window.HandbookUI.highlightCode) {
        codeEl.innerHTML = window.HandbookUI.highlightCode(snippet, "kotlin");
      } else {
        codeEl.textContent = snippet;
      }
    }

    [kindEl, speedEl, sharingEl].forEach(function (el) {
      el.addEventListener("change", update);
    });
    update();
  }

  initExceptionSimulator();
  initFlowDecider();
})();
