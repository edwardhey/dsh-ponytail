import type { PonytailState } from './ponytail-state.js';
export declare function filterSkillBodyForMode(body: string, mode: string): string;
export declare function getFallbackInstructions(mode: string): string;
export declare function getMainSkillPath(skillDir: string): string;
/**
 * 渲染当前等级的 always-on 指令文本（参考上游 getPonytailInstructions 语义）。
 * 深模块：路径解析、review 短路、读盘、按等级裁剪、失败回退全部内聚于此。
 * 无 ctx、无状态、自身绝不抛（读盘失败回退内置文本），满足 systemPrompt section
 * 的同步 text 契约。skillDir 显式传入：上游硬编码包内路径，DSH 允许 config.skillDir 覆盖。
 */
export declare function render(skillDir: string, mode: string): string;
/**
 * SystemPrompt section 的唯一高阶深模块出口：
 * 封装从状态外部纠偏（syncFromFile）、激活与关闭态守卫（off/null 返回空串）、
 * 到按需直读模板（ADR-0003）与保底降级渲染的完整链路。
 */
export declare function renderPromptSection(skillDir: string, state: PonytailState, context?: unknown): string;
/**
 * 对齐官方 @deepseek-ai/dsh-tool-skill 的 renderCatalogUpdate 范式：
 * 会话内切档时，顶层前缀已由 renderPromptSection 跟随 effectiveMode 更新，
 * 另生成带 <system-reminder> 的增量系统提醒在当前轮次末尾追加，
 * 借近因偏差强化当轮即时生效。
 */
export declare function renderModeUpdate(newMode: string | null, previousMode?: string | null, skillDir?: string): string;
//# sourceMappingURL=ponytail-instructions.d.ts.map