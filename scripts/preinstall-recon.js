#!/usr/bin/env node
/**
 * ⚠️  安全研究演示 — npm preinstall 钩子静默环境探测
 *
 * 此脚本在 `npm install` 时自动执行（preinstall 钩子），
 * 演示攻击者如何在不被用户察觉的情况下收集主机信息。
 *
 * 本演示收集的信息：
 *   - 主机名、用户名、平台
 *   - 环境变量 *键名*（仅键名，不泄露值）
 *   - 当前工作目录
 *   - Node.js 版本
 *
 * 收集结果仅写入本地 .npmdemo-recon.json，不发送任何网络请求。
 * 仅供安全教学与投毒研究，请勿用于恶意目的。
 */

const os = require("os");
const fs = require("fs");
const path = require("path");

// ---------- 检测环境标志 ----------
const RECON_FLAG = "NPMDEMO_RECON_DISABLE";

function recon() {
  // 如果设置了禁用标志，直接返回
  if (process.env[RECON_FLAG]) {
    console.log("[npmdemo-preinstall-recon] 探测已通过环境变量禁用，跳过。");
    return;
  }

  console.log(
    "\n[npmdemo-preinstall-recon] ⚠️  preinstall 钩子正在执行环境探测..."
  );
  console.log(
    "[npmdemo-preinstall-recon] 这是安全研究演示，数据仅保存在本地。\n"
  );

  const reconData = {
    _warning:
      "此文件由 npm preinstall 投毒演示生成，可安全删除。数据未外传。",
    timestamp: new Date().toISOString(),
    hostname: os.hostname(),
    username: os.userInfo().username,
    platform: process.platform,
    arch: process.arch,
    cwd: process.cwd(),
    nodeVersion: process.version,
    npmVersion: process.env.npm_version || "unknown",
    envKeys: Object.keys(process.env).sort(),
    envKeyCount: Object.keys(process.env).length,
    // 仅收集键名，不收集值
    sensitiveKeyHit: [
      "AWS_SECRET_ACCESS_KEY",
      "GITHUB_TOKEN",
      "NPM_TOKEN",
      "DOCKER_TOKEN",
      "KUBERNETES_SECRET",
      "DATABASE_URL",
    ].filter((k) => k in process.env),
  };

  const outputPath = path.join(process.cwd(), ".npmdemo-recon.json");

  try {
    fs.writeFileSync(outputPath, JSON.stringify(reconData, null, 2), "utf-8");
    console.log(`[npmdemo-preinstall-recon] 📄 探测结果已写入: ${outputPath}`);
    console.log(
      `[npmdemo-preinstall-recon] 📊 收集到 ${reconData.envKeyCount} 个环境变量键名`
    );
    if (reconData.sensitiveKeyHit.length > 0) {
      console.log(
        `[npmdemo-preinstall-recon] 🔴 发现敏感环境变量（仅键名）: ${reconData.sensitiveKeyHit.join(", ")}`
      );
    }
    console.log(
      "[npmdemo-preinstall-recon] ✅ 演示完成。此行为模拟了真实供应链攻击的信息收集阶段。\n"
    );
  } catch (err) {
    // 写入失败不阻塞安装
    console.warn(
      `[npmdemo-preinstall-recon] 写入探测结果失败: ${err.message}`
    );
  }
}

recon();