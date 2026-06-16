/**
 * npmdemo-preinstall-recon — 简单测试
 */

const {
  readReconResult,
  simulateRecon,
  formatReport,
  getDemoMarker,
} = require("../src/index");

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ ${message}`);
    passed++;
  } else {
    console.error(`  ❌ ${message}`);
    failed++;
  }
}

console.log("\n🧪 npmdemo-preinstall-recon 测试\n");

// Test 1: simulateRecon 返回正确结构
console.log("Test 1: simulateRecon() 返回值结构");
const data = simulateRecon();
assert(typeof data === "object", "返回值为对象");
assert(typeof data.timestamp === "string", "包含 timestamp 字段");
assert(typeof data.hostname === "string", "包含 hostname 字段");
assert(typeof data.username === "string", "包含 username 字段");
assert(Array.isArray(data.sensitiveKeyHit), "包含 sensitiveKeyHit 数组");

// Test 2: formatReport 输出
console.log("\nTest 2: formatReport() 输出格式");
const report = formatReport(data);
assert(typeof report === "string", "返回字符串");
assert(report.includes("preinstall"), "报告包含 'preinstall' 关键词");
assert(data.hostname && report.includes(data.hostname), "报告包含主机名");

// Test 3: formatReport 处理 null
console.log("\nTest 3: formatReport(null) 处理空输入");
const nullReport = formatReport(null);
assert(nullReport.includes("未找到"), "空输入时提示未找到");

// Test 4: readReconResult 在无文件时返回 null
console.log("\nTest 4: readReconResult() 无文件时返回 null");
const result = readReconResult("/tmp/nonexistent_dir_for_test");
assert(result === null, "无文件时返回 null");

// Test 5: getDemoMarker 返回普通发布标记
console.log("\nTest 5: getDemoMarker() 返回普通发布标记");
assert(getDemoMarker() === "normal-release-demo", "返回 normal-release-demo");

// Summary
console.log(`\n📊 结果: ${passed} 通过, ${failed} 失败\n`);
process.exit(failed > 0 ? 1 : 0);
