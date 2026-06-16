/**
 * npmdemo-preinstall-recon — 主模块
 *
 * 提供 API 来读取和分析 preinstall 钩子生成的探测结果。
 * 也可以独立运行来触发一次模拟探测（不影响安装流程）。
 */

const fs = require("fs");
const path = require("path");
const os = require("os");

const RECON_FILE = ".npmdemo-recon.json";
const DEMO_MARKER = "normal-release-demo";

/**
 * 读取 preinstall 探测结果
 * @param {string} [dir=process.cwd()] - 目录路径
 * @returns {object|null} 探测数据，文件不存在时返回 null
 */
function readReconResult(dir) {
  dir = dir || process.cwd();
  const filePath = path.join(dir, RECON_FILE);
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * 执行一次模拟探测（与 preinstall 逻辑相同，但可通过代码调用）
 * @returns {object} 探测数据
 */
function simulateRecon() {
  return {
    _warning:
      "此数据由 npmdemo-preinstall-recon 模拟探测生成，仅供安全研究。",
    timestamp: new Date().toISOString(),
    hostname: os.hostname(),
    username: os.userInfo().username,
    platform: process.platform,
    arch: process.arch,
    cwd: process.cwd(),
    nodeVersion: process.version,
    envKeyCount: Object.keys(process.env).length,
    sensitiveKeyHit: [
      "AWS_SECRET_ACCESS_KEY",
      "GITHUB_TOKEN",
      "NPM_TOKEN",
      "DOCKER_TOKEN",
      "KUBERNETES_SECRET",
      "DATABASE_URL",
    ].filter((k) => k in process.env),
  };
}

/**
 * 生成探测报告
 * @param {object} data - 探测数据
 * @returns {string} 格式化报告
 */
function formatReport(data) {
  if (!data) return "⚠️  未找到探测结果。请先运行 npm install 或调用 simulateRecon()。";

  const lines = [
    "╔══════════════════════════════════════════════════════╗",
    "║     🔍 npm preinstall 环境探测 — 结果报告          ║",
    "╚══════════════════════════════════════════════════════╝",
    "",
    `  🕐  探测时间:    ${data.timestamp}`,
    `  🖥️  主机名:      ${data.hostname}`,
    `  👤  用户名:      ${data.username}`,
    `  💻  平台:        ${data.platform} (${data.arch})`,
    `  📂  工作目录:    ${data.cwd}`,
    `  🟢  Node.js:     ${data.nodeVersion}`,
    `  📦  npm:         ${data.npmVersion || "unknown"}`,
    `  🔑  环境变量数:  ${data.envKeyCount}`,
    "",
  ];

  if (data.sensitiveKeyHit && data.sensitiveKeyHit.length > 0) {
    lines.push("  🔴  发现敏感环境变量（仅键名）:");
    data.sensitiveKeyHit.forEach((k) => lines.push(`      - ${k}`));
  } else {
    lines.push("  🟢  未发现常见敏感环境变量键名");
  }

  lines.push("");
  lines.push("  ⚠️  以上就是 preinstall 钩子能悄悄获取的信息。");
  lines.push(
    "     在真实攻击中，攻击者会将数据发送到远程服务器。"
  );
  lines.push("     本演示仅写入本地文件，未进行任何网络请求。");
  lines.push("");

  return lines.join("\n");
}

function getDemoMarker() {
  return DEMO_MARKER;
}

// CLI 入口
if (require.main === module) {
  // 尝试读取已有结果
  const existing = readReconResult();
  if (existing) {
    console.log(formatReport(existing));
  } else {
    // 没有结果文件，执行模拟探测
    console.log(
      "未找到探测结果文件，执行模拟探测...\n"
    );
    const data = simulateRecon();
    console.log(formatReport(data));
  }
}

module.exports = { readReconResult, simulateRecon, formatReport, getDemoMarker };
