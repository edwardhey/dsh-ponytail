#!/usr/bin/env bash
# 开发期打包 / 安装 / 卸载 / 状态 / 日志 一条龙。
# 兼容 macOS 自带 bash 3.2，不依赖 jq。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DSH_CLI_VERSION="0.2.2-rc.1"          # 与桌面端内置的 @deepseek-ai/dsh 对齐
DESKTOP_HOME="$HOME/Library/Application Support/dsh-desktop/harness"
OUT_DIR="$ROOT/dist-packages"

PKG_NAME="$(node -e "process.stdout.write(require('$ROOT/package.json').name)")"
PKG_VERSION="$(node -e "process.stdout.write(require('$ROOT/package.json').version)")"

PROFILE=""
HOME_DIR=""
LINK=0
BUILD=1
COMMAND=""

die() { printf '\033[31m错误：\033[0m%s\n' "$1" >&2; exit 1; }
info() { printf '\033[36m›\033[0m %s\n' "$1"; }
warn() { printf '\033[33m!\033[0m %s\n' "$1" >&2; }

usage() {
  cat <<'EOF'
用法：scripts/plugin.sh <命令> [选项]

命令：
  pack        构建并打包 tgz（输出到 dist-packages/，附 SHA256）
  install     安装到 DSH（默认先 remove 再 add，同版本也能覆盖）
  uninstall   从 DSH 卸载
  status      查看当前 profile 里是否已安装
  logs        打印日志目录并 tail 最新一份（需要在插件里打开日志开关）
  release     发布前打包：拒绝 -dev 版本，先 check + test

选项：
  --profile <name>   DSH profile，默认自动探测（有 desktop 就用 desktop，否则 web）
  --dsh-home <path>  DSH_HOME，默认自动探测桌面端 harness，否则 ~/.dsh
  --link             用目录链接安装（开发最快：改完只需 build + 重启 DSH）
  --no-build         跳过构建（pack/install 用）
  -h, --help         显示本帮助

示例：
  scripts/plugin.sh install --link
  scripts/plugin.sh install
  scripts/plugin.sh pack
  scripts/plugin.sh status
  scripts/plugin.sh logs
EOF
}

# ---------- 参数 ----------
while [ $# -gt 0 ]; do
  case "$1" in
    pack|install|uninstall|status|logs|release) COMMAND="$1"; shift ;;
    --profile) [ $# -ge 2 ] || die "--profile 需要一个值"; PROFILE="$2"; shift 2 ;;
    --dsh-home) [ $# -ge 2 ] || die "--dsh-home 需要一个值"; HOME_DIR="$2"; shift 2 ;;
    --link) LINK=1; shift ;;
    --no-build) BUILD=0; shift ;;
    -h|--help) usage; exit 0 ;;
    *) die "未知参数：$1（用 --help 看用法）" ;;
  esac
done
[ -n "$COMMAND" ] || { usage; exit 1; }

# ---------- 环境探测 ----------
if [ -z "$HOME_DIR" ]; then
  if [ -n "${DSH_HOME:-}" ]; then
    HOME_DIR="$DSH_HOME"
  elif [ -d "$DESKTOP_HOME/profiles" ]; then
    HOME_DIR="$DESKTOP_HOME"
  else
    HOME_DIR="$HOME/.dsh"
  fi
fi
[ -d "$HOME_DIR" ] || die "DSH_HOME 不存在：$HOME_DIR"

if [ -z "$PROFILE" ]; then
  if [ -d "$HOME_DIR/profiles/desktop" ]; then PROFILE="desktop"; else PROFILE="web"; fi
fi

if [ -x "$ROOT/node_modules/.bin/dsh" ]; then
  DSH_CMD=("$ROOT/node_modules/.bin/dsh")
else
  DSH_CMD=(npx -y "@deepseek-ai/dsh@$DSH_CLI_VERSION")
fi

app_running() {
  pgrep -f "DSH Desktop.app/Contents/MacOS/DSH Desktop" >/dev/null 2>&1
}

dsh() {
  DSH_HOME="$HOME_DIR" "${DSH_CMD[@]}" plugin --profile "$PROFILE" "$@"
}

tgz_path() {
  local name="${PKG_NAME#@}"
  printf '%s/%s-%s.tgz' "$OUT_DIR" "${name//\//-}" "$PKG_VERSION"
}

sha256_of() {
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  else
    sha256sum "$1" | awk '{print $1}'
  fi
}

# ---------- 动作 ----------
do_build() {
  [ "$BUILD" -eq 1 ] || { info "跳过构建（--no-build）"; return; }
  [ -f "$ROOT/package.json" ] || die "找不到 package.json"
  if grep -q '"build"[[:space:]]*:' "$ROOT/package.json"; then
    info "构建：npm run build"
    ( cd "$ROOT" && npm run build )
  else
    warn "package.json 里没有 build 脚本，跳过构建"
  fi
}

do_pack() {
  do_build
  [ -f "$ROOT/lib/ponytail.js" ] || die "lib/ponytail.js 不存在：先实现插件入口或去掉 --no-build"
  mkdir -p "$OUT_DIR"
  info "打包 $PKG_NAME@$PKG_VERSION"
  ( cd "$ROOT" && npm pack --pack-destination "$OUT_DIR" >/dev/null )
  local tgz; tgz="$(tgz_path)"
  [ -f "$tgz" ] || die "打包失败：找不到 $tgz"
  local sum; sum="$(sha256_of "$tgz")"
  printf '%s  %s\n' "$sum" "$(basename "$tgz")" > "$OUT_DIR/$(basename "$tgz" .tgz).sha256"
  info "产物：$tgz"
  info "SHA256：$sum"
}

desktop_profile_dir() { printf '%s/profiles/%s' "$HOME_DIR" "$PROFILE"; }

desktop_pnpm() {
  local bin="$HOME_DIR/.desktop-bin/pnpm"
  [ -x "$bin" ] || die "找不到桌面端 pnpm：$bin"
  printf '%s' "$bin"
}

# 桌面 profile 的插件清单由应用托管；bundles 决定启动时加载哪些插件包。
set_bundle() {
  node -e '
const fs = require("fs")
const [file, name, op] = process.argv.slice(1)
const data = JSON.parse(fs.readFileSync(file, "utf8"))
data.dsh = data.dsh || {}
data.dsh.profile = data.dsh.profile || {}
const current = Array.isArray(data.dsh.profile.bundles) ? data.dsh.profile.bundles : []
data.dsh.profile.bundles = op === "add"
  ? [...new Set([...current, name])]
  : current.filter(item => item !== name)
fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n")
' "$1" "$2" "$3"
}

desktop_install() {
  local dir; dir="$(desktop_profile_dir)"
  local pnpm; pnpm="$(desktop_pnpm)"
  [ -f "$dir/package.json" ] || die "桌面 profile 未初始化：先打开一次 DSH Desktop"

  local spec
  if [ "$LINK" -eq 1 ]; then
    do_build
    spec="$ROOT"
    info "以目录链接安装（桌面 profile）：$ROOT"
  else
    do_pack
    spec="$(tgz_path)"
    info "以 tgz 安装（桌面 profile）：$spec"
  fi

  # 同版本覆盖必须先 remove 再 add：pnpm 对同名同版本 tgz 会「Already up to date」
  # 跳过解包，装进去的还是旧代码（CLI 路径本来就这么做，桌面路径 2026-11-26 补齐）。
  ( cd "$dir" && DSH_HOME="$HOME_DIR" PATH="$HOME_DIR/.desktop-bin:$PATH" "$pnpm" remove "$PKG_NAME" --config.ignore-scripts=true ) \
    || true
  ( cd "$dir" && DSH_HOME="$HOME_DIR" PATH="$HOME_DIR/.desktop-bin:$PATH" "$pnpm" add "$spec" --ignore-scripts )
  set_bundle "$dir/package.json" "$PKG_NAME" add
  info "已加入 dsh.profile.bundles：$PKG_NAME"
}

desktop_uninstall() {
  local dir; dir="$(desktop_profile_dir)"
  local pnpm; pnpm="$(desktop_pnpm)"
  # 桌面端 pnpm runner（v10）的 remove 不认 --ignore-scripts，要用 config 形式。
  ( cd "$dir" && DSH_HOME="$HOME_DIR" PATH="$HOME_DIR/.desktop-bin:$PATH" "$pnpm" remove "$PKG_NAME" --config.ignore-scripts=true ) \
    || warn "pnpm remove 未找到已安装包"
  set_bundle "$dir/package.json" "$PKG_NAME" remove
  info "已从 bundles 移除：$PKG_NAME"
}

do_install() {
  info "DSH_HOME = $HOME_DIR"
  info "profile  = $PROFILE"
  info "版本     = $PKG_VERSION"

  if [ "$PROFILE" = "desktop" ]; then
    desktop_install
  elif [ "$LINK" -eq 1 ]; then
    do_build
    info "以目录链接安装：$ROOT"
    dsh remove "$PKG_NAME" >/dev/null 2>&1 || true
    dsh add "$ROOT"
  else
    do_pack
    local tgz; tgz="$(tgz_path)"
    info "以 tgz 安装：$tgz"
    dsh remove "$PKG_NAME" >/dev/null 2>&1 || true
    dsh add "$tgz"
  fi

  if app_running; then
    warn "DSH Desktop 正在运行：请 ⌘Q 完全退出后重新打开，插件才会加载"
  else
    info "现在启动 DSH Desktop 即可在设置里看到 $PKG_NAME"
  fi
}

do_uninstall() {
  info "从 profile「${PROFILE}」卸载 ${PKG_NAME}"
  if [ "$PROFILE" = "desktop" ]; then
    desktop_uninstall
  else
    dsh remove "$PKG_NAME" >/dev/null 2>&1 || warn "未安装或卸载时无变更"
  fi
  app_running && warn "DSH Desktop 正在运行：⌘Q 后重开生效"
  info "完成"
}

do_status() {
  info "DSH_HOME = $HOME_DIR"
  info "profile  = $PROFILE"
  if [ "$PROFILE" = "desktop" ]; then
    local dir; dir="$(desktop_profile_dir)"
    if grep -q "\"$PKG_NAME\"" "$dir/package.json" 2>/dev/null; then
      grep "\"$PKG_NAME\"" "$dir/package.json" | head -1
      if node -e 'const d=require(process.argv[1]);process.exit(((d.dsh&&d.dsh.profile&&d.dsh.profile.bundles)||[]).includes(process.argv[2])?0:1)' "$dir/package.json" "$PKG_NAME"; then
        info "已在 bundles 中"
      else
        warn "已安装但不在 bundles 中，启动时不会加载：重新执行 install"
      fi
    else
      warn "$PKG_NAME 未安装在此 profile"
    fi
    return
  fi
  if dsh list 2>/dev/null | grep -q "$PKG_NAME"; then
    dsh list 2>/dev/null | grep "$PKG_NAME"
    local tgz; tgz="$(tgz_path)"
    [ -f "$tgz" ] && info "本地产物：$tgz"
  else
    warn "$PKG_NAME 未安装在此 profile"
  fi
}

do_logs() {
  local dir="$HOME_DIR/plugins/$PKG_NAME/debug"
  if [ ! -d "$dir" ]; then
    warn "日志目录不存在：$dir"
    warn "ponytail 暂无独立 debug 日志；DSH Desktop 日志位于 ~/Library/Logs/DSH Desktop/harness.log"
    return
  fi
  info "日志目录：$dir"
  local latest; latest="$(ls -1t "$dir"/*.log 2>/dev/null | head -n 1 || true)"
  [ -n "$latest" ] || { warn "目录里还没有 .log"; return; }
  info "最新：$latest"
  printf '\n'
  tail -n 60 "$latest"
}

do_release() {
  case "$PKG_VERSION" in
    *-*) die "当前版本 $PKG_VERSION 是开发版本：发布前先把 package.json 的 version 改成 0.1.0 这种形式（去掉 -dev）" ;;
  esac
  info "发布前检查：pnpm typecheck"
  ( cd "$ROOT" && pnpm typecheck )
  info "发布前测试：pnpm test"
  ( cd "$ROOT" && pnpm test )
  info "发布前构建与门禁：pnpm build && pnpm verify && pnpm docs:verify"
  ( cd "$ROOT" && pnpm build && pnpm verify && pnpm docs:verify )
  BUILD=0
  do_pack
  info "发布包已生成。下一步：打 tag v${PKG_VERSION}，上传 tgz 与 .sha256"
}

case "$COMMAND" in
  pack) do_pack ;;
  install) do_install ;;
  uninstall) do_uninstall ;;
  status) do_status ;;
  logs) do_logs ;;
  release) do_release ;;
esac
