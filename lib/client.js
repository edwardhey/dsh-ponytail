window.__ModuleLoader__.load({
  id: "@edwardhey/dsh-ponytail",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    let React = require("react");
    let P = require("@deepseek-ai/dsh-client-ui-primitives");
    let e = React.createElement;

    // 官方 locale 接入：注册 ponytail 命名空间双语字典（真源 locale/*.json，构建期内嵌）
    // 技能描述不翻译（用户边界）：由 configForms 快照与快照通道下发，字典不含技能描述键
    var NS = "ponytail";
    var ZH = {"button.reset":"恢复默认配置","confirm.reset":"确定恢复默认配置吗？默认等级回到 full，并重新启用全部 6 个技能。","error.rejected":"本部署没有接受这次修改，值已保留供你核对。","lang.auto":"跟随宿主（自动）","lang.changed":"技能描述语言已切为「{name}」","lang.en":"English","lang.followHost":"已切为跟随宿主语言","lang.note":"仅控制输入「/」唤出时展示的技能介绍（用户与模型可见），技能正文保持英文原版。","lang.title":"技能介绍语言（用户「/」唤出菜单及模型可见）","lang.unsetHint":"未配置：当前跟随宿主语言（{lang}），可在上方显式切换。仅控制「/」唤出时展示的技能介绍（用户与模型可见），技能正文保持英文原版。","lang.zh":"中文","meta":{"title":"懒人模式","description":"DietrichGebert/ponytail 懒人 senior 模式与七阶梯子完美移植，6 个技能描述双语自由切换，各个技能自由开关，零 tool 注册，全场景零缓存破坏。"},"meta.description":"DietrichGebert/ponytail 的 DSH 完整移植：常驻懒人 senior 模式与七阶梯子（YAGNI 到最小实现），6 个中文原生技能（本体、评审、审计、债务、收益、帮助），零 tool 注册。","meta.title":"懒人模式（ponytail）","mode.about":"Ponytail「懒人模式」：让模型先质疑需求、复用现成方案、少写代码。下面四档控制提示词注入强度。","mode.desc.full":"完整执行七阶梯子，优先标准库与原生能力，最短 diff、最短解释；默认档。","mode.desc.lite":"完成需求，但用一句话指出更懒的替代方案，由你决定。","mode.desc.off":"不注入任何提示词，上下文与原生完全一致。","mode.desc.ultra":"YAGNI 极端模式：先删再做，只给一行解法，并当场质疑其余需求。","mode.full":"full","mode.lite":"lite","mode.lockedHint":"当前由环境变量 PONYTAIL_DEFAULT_MODE 锁定，此处修改不会生效。","mode.off":"off","mode.title":"Ponytail 强度","mode.ultra":"ultra","panel.title":"懒人模式配置","skills.enabledToast":"技能 {name} 已启用","skills.hiddenToast":"技能 {name} 已隐藏","skills.hint":"关闭后该技能不会出现在斜杠菜单，也不会被模型加载。","skills.title":"原生技能开关","skills.toggleOn":"启用 {name}","state.loading":"读取中…","state.readOnly":"本部署的设置为只读。","state.saved":"配置保存在当前 profile 的 ponytail 目录","toast.resetDone":"已恢复默认配置"};
    var EN = {"button.reset":"Restore defaults","confirm.reset":"Restore default config? The default level returns to full and all 6 skills are re-enabled.","error.rejected":"This deployment did not accept the change; your value was kept for you to review.","lang.auto":"Follow host (auto)","lang.changed":"Skill description language switched to {name}","lang.en":"English","lang.followHost":"Now following the host language","lang.note":"Controls only skill descriptions in '/' slash menu and to the model; skill bodies stay the English originals.","lang.title":"Skill introduction language (visible in '/' slash menu & model)","lang.unsetHint":"Not set: follows the host language ({lang}); switch explicitly above. Controls only skill descriptions in '/' slash menu and to the model; skill bodies stay the English originals.","lang.zh":"中文","meta":{"title":"Lazy Senior Dev Mode","description":"DietrichGebert/ponytail lazy senior mode & 7-rung ladder port, 6 skills with bilingual descriptions & per-skill toggles, zero tools, zero-cache-miss."},"meta.description":"A full DSH port of DietrichGebert/ponytail: the always-on lazy senior developer mode and its seven-rung ladder (YAGNI down to the minimum implementation), with six native Chinese skills (core, review, audit, debt, gain, help) and zero tool registrations.","meta.title":"Ponytail (lazy senior mode)","mode.about":"Ponytail (lazy senior mode): question the requirement, reuse what exists, write less code. The four levels below control how strongly the prompt is injected.","mode.desc.full":"Enforce the full ladder, prefer stdlib and native features, shortest diff and explanation. Default.","mode.desc.lite":"Build what is asked, but name the lazier alternative in one line and let the user pick.","mode.desc.off":"Inject nothing at all — the context stays stock.","mode.desc.ultra":"YAGNI extremist: delete first, ship the one-liner, and challenge the rest of the requirement.","mode.full":"full","mode.lite":"lite","mode.lockedHint":"Locked by the PONYTAIL_DEFAULT_MODE environment variable; changes here have no effect.","mode.off":"off","mode.title":"Ponytail intensity","mode.ultra":"ultra","panel.title":"Lazy Senior Dev Mode settings","skills.enabledToast":"Skill {name} enabled","skills.hiddenToast":"Skill {name} hidden","skills.hint":"Disabled skills disappear from the slash menu and are not loaded by the model.","skills.title":"Native Skills","skills.toggleOn":"Enable {name}","state.loading":"Loading…","state.readOnly":"This deployment stores settings read-only.","state.saved":"Config is stored in the ponytail directory of the current profile","toast.resetDone":"Defaults restored"};
    // t 在 apply 时经 ctx.locale.bind 赋值；组件读取 factory 级变量（不接收 ctx，铁律）
    var localeCtx = null;
    var t = function (key, params) {
      var s = ZH[key];
      if (typeof s === "string" && params) {
        return s.replace(/{([^}]+)}/g, function (_, n) { return params[n] != null ? String(params[n]) : ""; });
      }
      return typeof s === "string" ? s : key;
    };

    // 只做布局，不定义视觉：颜色与形状一律交给 DSH 官方组件与 CSS 变量
    const L = {
      section: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        paddingBottom: "16px",
        borderBottom: "1px solid var(--dsw-alias-border-l2)",
      },
      last: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        paddingTop: "4px",
      },
      title: {
        fontSize: "13px",
        fontWeight: "600",
        color: "var(--dsw-alias-label-primary)",
        margin: 0,
      },
      hint: {
        fontSize: "12px",
        color: "var(--dsw-alias-label-tertiary)",
        margin: 0,
        lineHeight: 1.5,
      },
      row: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "8px 10px",
        borderRadius: "var(--dsw-radius-sm, 6px)",
        backgroundColor: "var(--dsw-alias-bg-layer-1)",
      },
      rowText: {
        display: "flex",
        flexDirection: "column",
        gap: "2px",
        minWidth: 0,
        flex: 1,
      },
      rowName: {
        fontSize: "13px",
        color: "var(--dsw-alias-label-primary)",
      },
      rowDesc: {
        fontSize: "12px",
        color: "var(--dsw-alias-label-tertiary)",
        lineHeight: 1.4,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      },
      footer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
      },
    };

    /**
     * CardController — 客户端领域控制器深模块
     * 封装所有档位选项计算、诊断灯状态推导、以及原子 ops 拍平逻辑。
     * 无 DOM 依赖，可在纯 Node 环境下脱机单测（The interface is the test surface）。
     */
    var CardController = {
      getModeOptions: function (tFn) {
        var tr = tFn || t;
        return [
          { value: "off", label: tr("mode.off") },
          { value: "lite", label: tr("mode.lite") },
          { value: "full", label: tr("mode.full") },
          { value: "ultra", label: tr("mode.ultra") },
        ];
      },
      isLevelLocked: function (priorityReport) {
        if (!priorityReport || !Array.isArray(priorityReport.chain)) return false;
        return priorityReport.chain.some(function (s) {
          return s && s.level === "env" && s.hit;
        });
      },
      buildSetModeOps: function (mode) {
        return [{ op: "set", path: ["defaultMode"], value: mode }];
      },
      buildToggleSkillOps: function (disabledSkills, name, enabled) {
        var current = Array.isArray(disabledSkills) ? disabledSkills : [];
        var next = enabled
          ? current.filter(function (item) { return item !== name; })
          : current.concat([name]);
        return [{ op: "set", path: ["disabledSkills"], value: next }];
      },
      buildResetOps: function () {
        return [
          { op: "unset", path: ["defaultMode"] },
          { op: "unset", path: ["disabledSkills"] },
          { op: "unset", path: ["skillDescriptionLang"] },
        ];
      },
      buildSetDescLangOps: function (lang) {
        if (lang === "auto") {
          return [{ op: "unset", path: ["skillDescriptionLang"] }];
        }
        return [{ op: "set", path: ["skillDescriptionLang"], value: lang }];
      },
    };
    exports.CardController = CardController;

    // 技能 id 列表是构建期常量；描述与语言来自 remote 快照（与模型目录同源）。
    const SKILL_IDS = ["ponytail","ponytail-audit","ponytail-debt","ponytail-gain","ponytail-help","ponytail-review"];

    /**
     * 只读快照的最小 store：{ status, value }，够 React 的 useSyncExternalStore 订阅。
     * 不引第三方 store 库——快照就一个对象，一个 Set 监听者 + 一个 getSnapshot 足够。
     */
    function createStore(initial) {
      var listeners = new Set();
      var current = initial;
      return {
        getSnapshot: function () { return current; },
        subscribe: function (listener) {
          listeners.add(listener);
          return function () { listeners.delete(listener); };
        },
        set: function (next) {
          current = next;
          listeners.forEach(function (listener) { listener(); });
        },
      };
    }

    /**
     * 本插件在浏览器侧向官方网关声明的 Remote 贡献。
     *
     * 为什么必须显式声明：网关的命名空间不是按需自动开通的。浏览器侧装配时
     * dsh-api-remotes 只遍历一份编译期写死的官方贡献清单并逐个 ctx.remote.$mount()
     *（dsh-api-remotes/lib/client.js:13512-13538，25 项，不含本插件）。
     * 宿主侧 TypertRemoteService 只负责把端点暴露出去；客户端不 $mount，
     * remote.ponytail 就永远不会出现——面板因此永久停在「诊断信息不可用」，
     * 而宿主完全正常。写法参照官方第三方插件 dsh-experimental-client-ui-voice-input。
     *
     * result.create 是网关不校验的钩子（requireStrictCodec 只看 mode === "strict"，
     * 见 dsh-api-gateway/lib/client.js:2073），解码走 result.decode，缺省即原样透传
     * （同文件 1801 行）。因此返回恒等函数即可把服务端 JSON 原样送进面板，
     * 不必为此引入 zod。
     */
    var PONYTAIL_REMOTE = {
      package: "@edwardhey/dsh-ponytail",
      descriptors: [
        {
          id: "@edwardhey/dsh-ponytail#ponytailRemote/snapshot",
          service: "ponytailRemote",
          namespace: "ponytail",
          method: "snapshot",
          invocation: { kind: "direct" },
          parameters: [],
          result: {
            mode: "strict",
            typeSymbol: "@edwardhey/dsh-ponytail/types#PonytailSnapshot",
            create: function (value) { return value; },
          },
          sourceLocation: {
            file: "src/ponytail-remote.ts",
            line: 1,
            column: 1,
          },
        },
        {
          id: "@edwardhey/dsh-ponytail#ponytailRemote/sessionState",
          service: "ponytailRemote",
          namespace: "ponytail",
          method: "sessionState",
          invocation: { kind: "direct" },
          parameters: [{
            name: "sessionId",
            wire: "sessionId",
            source: "json",
            codec: {
              mode: "strict",
              typeSymbol: "@edwardhey/dsh-ponytail/types#SessionId",
              create: function (value) { return value; },
            },
          }],
          result: {
            mode: "strict",
            typeSymbol: "@edwardhey/dsh-ponytail/types#PonytailSessionState",
            create: function (value) { return value; },
          },
          sourceLocation: {
            file: "src/ponytail-remote.ts",
            line: 1,
            column: 1,
          },
        },
        {
          id: "@edwardhey/dsh-ponytail#ponytailRemote/setSessionMode",
          service: "ponytailRemote",
          namespace: "ponytail",
          method: "setSessionMode",
          invocation: { kind: "direct" },
          parameters: [
            {
              name: "sessionId",
              wire: "sessionId",
              source: "json",
              codec: {
                mode: "strict",
                typeSymbol: "@edwardhey/dsh-ponytail/types#SessionId",
                create: function (value) { return value; },
              },
            },
            {
              name: "mode",
              wire: "mode",
              source: "json",
              codec: {
                mode: "strict",
                typeSymbol: "@edwardhey/dsh-ponytail/types#RuntimeMode",
                create: function (value) { return value; },
              },
            },
          ],
          result: {
            mode: "strict",
            typeSymbol: "@edwardhey/dsh-ponytail/types#boolean",
            create: function (value) { return value; },
          },
          sourceLocation: {
            file: "src/ponytail-remote.ts",
            line: 1,
            column: 1,
          },
        },
      ],
    };
    /** 挂载失败时的快照 store：面板按 status 降级为不显示该段。 */
    function createUnavailableStore() {
      var store = createStore({ status: "unavailable", value: null });
      store.reload = function () {};
      store.dispose = function () {};
      return store;
    }

    /**
     * 读取本插件已 $mount 的命名空间 snapshot，作为只读推导值的来源。
     *
     * 不再有轮询：命名空间由本文件下方的 PONYTAIL_REMOTE 经 ctx.remote.$mount() 挂载，
     * $mount 返回的 disposer 之前挂载一定已经完成（它内部 await fiber，
     * dsh-api-gateway/lib/client.js:1636-1646），因此同步问一次即可。
     * 挂载失败（精简宿主没有 remote 服务）时立即降级为不显示，不再空转——
     * 上一版的 40×50ms 轮询掩盖的是「压根没挂载」这个事实，而不只是时序。
     */
    function createRemoteStore(ctx, namespace) {
      var store = createStore({ status: "loading", value: null });
      var method = "snapshot";

      var fail = function () {
        store.set({ status: "unavailable", value: null });
      };

      var load = function () {
        var ns = ctx.get("remote." + namespace);
        if (ns === undefined || ns === null || typeof ns[method] !== "function") {
          fail();
          return;
        }
        Promise.resolve(ns[method]()).then(function (response) {
          if (response && response.ok === true) store.set({ status: "ready", value: response.value });
          else fail();
        }).catch(fail);
      };
      load();
      // 配置表单写入成功后由面板调用：重新拉一次服务端真值（当前等级可能已变）
      store.reload = load;
      store.dispose = function () {};
      return store;
    }

    /**
     * 会话级等级 store：宿主在 inject 函数里传入 sessionId（见官方 PermissionSelect
     * 的 inject: (sessionId) => ... 写法），控件据此读当前会话的 effectiveMode，
     * 而不是把全局 defaultMode 误当成会话状态。
     */
    function createSessionStore(ctx, sessionId) {
      var store = createStore({ status: "loading", value: { mode: "off" } });
      var load = function () {
        var ns = ctx.get("remote" + ".ponytail");
        if (ns === undefined || ns === null || typeof ns.sessionState !== "function") {
          store.set({ status: "unavailable", value: { mode: "off" } });
          return;
        }
        Promise.resolve(ns.sessionState(sessionId)).then(function (response) {
          if (response && response.ok === true && response.value) {
            store.set({ status: "ready", value: response.value });
          } else {
            store.set({ status: "unavailable", value: { mode: "off" } });
          }
        }).catch(function () {
          store.set({ status: "unavailable", value: { mode: "off" } });
        });
      };
      load();
      store.reload = load;
      store.dispose = function () {};
      return store;
    }

    /**
     * 输入框工具栏里的常驻等级控件：紧贴「已免审批」右侧（conversation.input.left，
     * 宿主把它渲染在 conversation.input.permission 的 modes 组之后）。
     * 结构与交互逐项对齐宿主 PermissionSelect（dsh-client-ui-permission-presets）：
     * 裸 button + 14px 图标 + 文字 + chevron，chevron 在展开时旋转 180°；
     * 菜单用官方 P.Menu，顶部一行 label 说明这个插件是干什么的，每项一行名称 + 一行说明。
     * 读写都是会话级：经 inject(sessionId) 拿到的会话 id 访问 remote.sessionState /
     * remote.setSessionMode，与 /ponytail 命令共用同一状态机，不触碰全局 defaultMode。
     */
    function PonytailModeControl(props) {
      const sessionSnapshot = props.usePonytailSession(function (s) { return s; });
      const remoteSnapshot = props.usePonytailSnapshot(function (s) { return s; });
      const [busy, setBusy] = React.useState(false);
      const [open, setOpen] = React.useState(false);
      const [hover, setHover] = React.useState(false);
      const [focus, setFocus] = React.useState(false);
      const remote = remoteSnapshot.value;
      const writable = sessionSnapshot.status === "ready";
      const levelLocked = CardController.isLevelLocked(remote ? remote.priority : null);

      const setMode = React.useCallback(function (mode) {
        setBusy(true);
        Promise.resolve(props.select(mode)).then(function () {
          setBusy(false);
        }).catch(function () {
          setBusy(false);
        });
      }, [props.select]);

      const current = sessionSnapshot.value && typeof sessionSnapshot.value.mode === "string"
        ? sessionSnapshot.value.mode : "off";
      const currentLabel = t("mode." + current);
      const currentDesc = t("mode.desc." + current);
      // 顶部说明用 P.Menu 自带的 label 条目（11px 灰字，与官方分组标题同款），
      // 让用户在展开菜单的第一眼就知道这是 ponytail、这些档位在控制什么。
      // 每项两行：档位名 + 一句人话说明。.itemLabel 默认 nowrap/ellipsis，
      // 子元素显式 whiteSpace:normal 才能换行；.item 是 min-height 自适应撑高。
      const items = [{ type: "label", id: "ponytail-about", text: t("mode.about") }].concat(
        CardController.getModeOptions().map(function (option) {
          return {
            id: option.value,
            label: e(
              "span",
              { style: { display: "flex", flexDirection: "column", gap: "2px", whiteSpace: "normal", lineHeight: "16px" } },
              e("span", null, option.label),
              e("span", { style: { fontSize: "12px", fontWeight: "400", color: "var(--dsw-alias-label-tertiary)" } },
                t("mode.desc." + option.value))
            ),
          };
        })
      );
      const disabled = busy || !writable || levelLocked;

      return e(P.Menu, {
        open: open,
        items: items,
        selectedId: current,
        side: "top",
        portal: true,
        onClose: function () { setOpen(false); },
        onSelect: function (id) {
          setOpen(false);
          if (id !== current && !disabled) setMode(id);
        },
        anchor: e(
          "button",
          {
            type: "button",
            id: "ponytail-mode",
            title: levelLocked ? t("mode.lockedHint") : currentDesc,
            "aria-label": t("mode.title") + ": " + currentLabel,
            "aria-haspopup": "menu",
            "aria-expanded": open,
            disabled: disabled,
            onClick: function () { setOpen(!open); },
            onMouseEnter: function () { setHover(true); },
            onMouseLeave: function () { setHover(false); },
            // 鼠标点击也会 focus；只有键盘焦点才显示蓝环，和宿主 :focus-visible 一致。
            onFocus: function (event) { setFocus(event.currentTarget.matches(":focus-visible")); },
            onPointerDown: function () { setFocus(false); },
            onKeyDown: function () { setFocus(true); },
            onBlur: function () { setFocus(false); },
            style: {
              display: "inline-flex", alignItems: "center", gap: "4px",
              height: "28px", padding: "0 4px 0 8px", maxWidth: "220px",
              border: "none", borderRadius: "var(--dsw-radius-sm)", outline: "none",
              background: hover && !disabled ? "var(--dsw-alias-interactive-bg-hover)" : "transparent",
              boxShadow: focus ? "0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary))" : "none",
              color: disabled ? "var(--dsw-alias-label-dimmed)" : "var(--dsw-alias-label-secondary)",
              cursor: disabled ? "default" : "pointer",
              fontSize: "13px", fontWeight: "500", lineHeight: "20px",
            },
          },
          e("span", { "aria-hidden": true, style: { flex: "none", display: "inline-flex" } },
            e(P.IconGaugeOutlineRegular, { style: { width: "14px", height: "14px" } })),
          e("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, currentLabel),
          // 箭头朝上/朝下用官方 Up/Down 图标切换（primitives 自身即如此），
          // 不用 inline transform——后者在本插件的 anchor 上不生效。
          e("span", {
            "aria-hidden": true,
            style: { flex: "none", display: "inline-flex", color: "var(--dsw-alias-label-caption)" },
          }, e(open ? P.IconChevronUpOutlineRegular : P.IconChevronDownOutlineRegular,
            { style: { width: "14px", height: "14px" } }))
        ),
      });
    }

    function PonytailConfigPanel(props) {
      // 官方配置表单的快照：status / value / base / user / revision / writable
      // （dsh-client-ui-settings 的 ConfigFormController，lib/client.js:1117-1131）。
      const snapshot = props.usePonytailConfig(function (s) { return s; });
      const [busy, setBusy] = React.useState(false);
      const [note, setNote] = React.useState(null);

      // 只读推导值来自远程命名空间；服务端不可用时降级为 null（不显示该段）
      const snapshotRemote = props.usePonytailSnapshot(function (s) { return s; });
      const remote = snapshotRemote.value;

      const writable = snapshot.writable === true && snapshot.status === "ready";

      // 写入：全部经官方 settings 通道，携带 revision 做冲突检测。
      // 服务端拒绝时 mutate 返回 false，此时以服务端读回的下一份快照为准，
      // 不做本地乐观改值——面板显示的必须是真值。
      const applyOps = React.useCallback(function (ops, message) {
        setBusy(true);
        setNote(null);
        // 写入经 face 注入的官方表单控制器（renderable 的 inject 面会把 hooks 绑成
        // use<Name>，其余键原样作为 props）。此前这里读 props.scope，而 scope 是 apply
        // 闭包里的变量、从未放进 face——点击即 TypeError，界面表现为「改了没反应且卡住」。
        props.mutate(ops, snapshot.revision).then(function (landed) {
          setBusy(false);
          setNote(landed ? message : t("error.rejected"));
          // 档位写入后重新拉一次服务端真值：当前生效等级可能随之改变，
          // 而它不在 configForms 快照里（那是持久化配置，不是运行时推导值）。
          if (landed && props.reloadRemote) props.reloadRemote();
        }).catch(function (err) {
          // RPC 抛错（宿主重启、连接断开）时必须解锁 UI：否则 busy 永不复位，
          // 开关从此点不动。
          setBusy(false);
          setNote(t("error.rejected") + (err && err.message ? " (" + err.message + ")" : ""));
        });
      }, [props.mutate, snapshot.revision]);

      // 技能开关：disabledSkills 是覆盖式数组，每次写入都带上「目标技能的最终启用态」
      const disabled = snapshot.value && Array.isArray(snapshot.value.disabledSkills)
        ? snapshot.value.disabledSkills
        : [];
      const toggleSkill = React.useCallback(function (name, enabled) {
        applyOps(CardController.buildToggleSkillOps(disabled, name, enabled),
          enabled ? t("skills.enabledToast", { name: name }) : t("skills.hiddenToast", { name: name }));
      }, [applyOps, disabled]);

      const resetAll = React.useCallback(function () {
        applyOps(CardController.buildResetOps(), t("toast.resetDone"));
      }, [applyOps]);

      const config = snapshot.value || {};

      // 描述语言：三态（src/ponytail.ts 已去 Schema 默认值）。快照里读得到字段 = 显式配置
      // （zh/en，锁定）；读不到 = 未配置（跟随宿主）。
      // remote.skillLang 是服务端解析后的实际语言（显式值或按宿主对齐值），
      // 未配置时用它提示「当前跟随到 zh/en」。
      var descLangConfigured = typeof config.skillDescriptionLang === "string";
      var descLang = descLangConfigured ? config.skillDescriptionLang : "auto";
      // 「跟随宿主」是三态之一，不是一次性选项：用户配过一次 zh/en 后仍必须能切回来。
      // 因此第三段常驻，不按是否配置追加（等级控件的「未设置」段是「没配过」的状态标记，
      // 那里随配置收走合理，这里不行）。auto 固定排在末尾，zh/en 继续占 0、1 段。
      var descLangOptions = [
        { value: "zh", label: t("lang.zh") },
        { value: "en", label: t("lang.en") },
        { value: "auto", label: t("lang.auto") },
      ];
      var setDescLang = React.useCallback(function (lang) {
        var msg = lang === "auto" ? t("lang.followHost") : t("lang.changed", { name: t("lang." + lang) });
        applyOps(CardController.buildSetDescLangOps(lang), msg);
      }, [applyOps]);

      return e(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: "16px", maxWidth: "720px" } },
        e("h3", { style: { fontSize: "15px", fontWeight: "600", margin: "0", color: "var(--dsw-alias-label-primary)" } },
          t("panel.title")),
        e(
          "div",
          { style: L.section },
          e("h4", { style: L.title }, t("skills.title")),
          e("p", { style: L.hint }, t("skills.hint")),
          e("span", { style: Object.assign({}, L.title, { fontSize: "12px", marginTop: "4px" }) }, t("lang.title")),
          e(P.SegmentedControl, {
            id: "ponytail-desc-lang",
            label: t("lang.title"),
            value: descLang,
            options: descLangOptions,
            disabled: busy || !writable,
            onChange: setDescLang,
          }),
          !descLangConfigured
            ? e("p", { style: L.hint }, t("lang.unsetHint", { lang: t("lang." + (remote && (remote.skillLang === "en" || remote.skillLang === "zh") ? remote.skillLang : "zh")) }))
            : e("p", { style: L.hint }, t("lang.note")),
          e(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "6px" } },
            SKILL_IDS.map(function (id) {
              const enabled = disabled.indexOf(id) < 0;
              var meta = (remote && Array.isArray(remote.skills)
                ? remote.skills.find(function (s) { return s.id === id; })
                : null);
              return e(
                "div",
                { key: id, style: L.row },
                e(
                  "div",
                  { style: L.rowText },
                  e("span", { style: L.rowName }, "/" + id),
                  e("span", { style: L.rowDesc }, meta ? meta.description : id)
                ),
                e(P.Switch, {
                  checked: enabled,
                  disabled: busy || !writable,
                  label: t("skills.toggleOn", { name: id }),
                  onChange: function (next) { toggleSkill(id, next); },
                })
              );
            })
          )
        ),
        e(
          "div",
          { style: Object.assign({}, L.footer, L.last) },
          e("span", { style: L.hint },
            note !== null
              ? note
              : snapshot.status === "loading"
                ? t("state.loading")
                : t("state.saved")),
          e(P.Button, {
            variant: "outline",
            size: "sm",
            disabled: busy || !writable,
            onClick: function () {
              if (!confirm(t("confirm.reset"))) return;
              resetAll();
            },
          }, t("button.reset"))
        )
      );
    }

    async function apply(ctx) {
      // 先把只读推导值的端点挂到官方网关上：命名空间不会自动出现，
      // 必须由客户端显式声明并 $mount。$mount 返回的 disposer 即 effect 的清理函数。
      // 挂载失败（部署没有 remote 服务）不阻断其余能力，卡片照常出现，只是优先级段不显示。
      var mounted = null;
      try {
        mounted = await ctx.remote.$mount(PONYTAIL_REMOTE);
      } catch (error) {
        if (ctx.logger) ctx.logger.warn("[ponytail] remote 贡献挂载失败（优先级诊断段将不显示）: " + String(error));
      }
      ctx.effect(function () {
        return function () {
          if (mounted) void mounted();
        };
      }, "ponytail: remote contribution");

      // 官方 locale：注册 ponytail 命名空间双语字典并绑定 t（真源 locale/*.json 构建期内嵌）
      ctx.effect(function () {
        return ctx.locale.register(NS, { zh: ZH, en: EN });
      }, "ponytail: dictionaries");
      localeCtx = ctx.locale;
      t = ctx.locale.bind(NS);

      // 官方配置表单：宿主 settings 服务投影出的 ponytail 命名空间
      var scope = ctx.configForms.get("ponytail");

      // 只读推导值：官方 Typert 通道（ctx.remote.ponytail.snapshot()）。
      // 远程方法返回的是 { ok, value } / { ok:false, error } 信封（网关 client 侧 lib/client.js:1795-1802），
      // 这里自己拆包并折成一个最小快照 store：命名空间不可用或调用失败时停在 unavailable，
      // 优先级段降级为不显示，不影响其余控件。此处已在上面的 $mount 完成后才读，无需重试。
      var remoteStore = mounted === null
      ? createUnavailableStore()
      : createRemoteStore(ctx, "ponytail");

      // 插槽注册沿用 whileServed：命名空间没被宿主服务时卡片整体不出现，
      // 部署若从未组合 settings 服务，页面上不留本插件的痕迹
      // （与官方 dsh-client-ui-settings-shell 同一生命周期协议，ui-settings-shell/lib/client.js:182）。
      //
      // 数据面经 inject 提供：组件只从 props 消费，不触碰 ctx（渲染器铁律）。
      // usePonytailConfig 读官方配置表单快照；usePonytailSnapshot 读远程快照；
      // reloadRemote 在写入后让面板重新拉服务端真值。
      var formStore = {
        getSnapshot: function () { return scope.getSnapshot(); },
        subscribe: function (listener) { return scope.subscribe(listener); },
      };
      // inject 写成函数即可收到宿主传入的 sessionId（官方 PermissionSelect 同款）。
      // 按会话缓存 store，避免每次渲染都重新拉一次快照。
      var sessionStores = new Map();
      var getSessionStore = function (sessionId) {
        var key = String(sessionId || "__default__");
        if (!sessionStores.has(key)) sessionStores.set(key, createSessionStore(ctx, sessionId));
        return sessionStores.get(key);
      };
      var face = function (sessionId) {
        var sessionStore = getSessionStore(sessionId);
        return {
          hooks: {
            ponytailConfig: formStore,
            ponytailSnapshot: remoteStore,
            ponytailSession: sessionStore,
          },
          // 直接透传官方表单控制器的方法：仅供设置页改全局默认，工具栏控件不再使用。
          mutate: function (ops, revision) { return scope.mutate(ops, revision); },
          reloadRemote: function () { remoteStore.reload(); sessionStore.reload(); },
          // 会话级写入：与 /ponytail 命令共用状态机，不影响其他会话。
          select: function (mode) {
            var ns = ctx.get("remote" + ".ponytail");
            if (ns === undefined || ns === null || typeof ns.setSessionMode !== "function") {
              return Promise.resolve(false);
            }
            return Promise.resolve(ns.setSessionMode(sessionId, mode)).then(function (response) {
              sessionStore.reload();
              return !!(response && response.ok === true);
            });
          },
        };
      };

      ctx.effect(function () {
        return ctx.configForms.whileServed(["ponytail"], function () {
          var disposeConfig = ctx.slots.inject("plugins.bundle.config", function () {
            return ctx.slots.register(
              { name: "plugins.bundle.config", key: "@edwardhey/dsh-ponytail", locale: NS, inject: face },
              PonytailConfigPanel
            );
          });
          var disposeMode = ctx.slots.inject("conversation.input.left", function () {
            return ctx.slots.register(
              { name: "conversation.input.left", id: "ponytail-mode", locale: NS, inject: face },
              PonytailModeControl
            );
          });
          return function () { disposeMode(); disposeConfig(); };
        });
      }, "ponytail: config card + composer mode control");
    }

    exports.apply = apply;
    exports.inject = ["slots", "locale", "configForms", "remote"];
    return module.exports;
  }
});
