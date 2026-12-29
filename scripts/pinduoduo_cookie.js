// 拼多多百亿补贴 Cookie 获取
// 原作者: MaYIHEI
// 适配: 009Mini
// 上游: https://github.com/MaYIHEI/paperclip/blob/af0b2841bb2c8cefabcdf577c3a72d8cb44557e5/app/pinduoduo/pinduoduo.js
// 目标环境: Stash
// 说明: 只负责保存 Paperclip 百亿补贴打卡使用的 pinduoduo_cookie，不包含定时签到

const PDD_NAME = "拼多多";
const PDD_COOKIE_KEY = "pinduoduo_cookie";
const PDD_STATUS_KEY = "pinduoduo_status";
const PDD_CK_KEY = "pinduoduo_ck";

function pddLog(text) {
    console.log("[拼多多 Cookie] " + text);
}

function pddHeader(headers, name) {
    const keys = Object.keys(headers || {});
    const target = String(name).toLowerCase();
    for (let i = 0; i < keys.length; i++) {
        if (keys[i].toLowerCase() === target) return String(headers[keys[i]] || "");
    }
    return "";
}

function pddReadCookie() {
    try {
        const value = JSON.parse($persistentStore.read(PDD_COOKIE_KEY) || "{}");
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch (e) {
        return {};
    }
}

function pddMask(value) {
    const text = String(value || "");
    if (text.length < 12) return "***";
    return text.slice(0, 4) + "..." + text.slice(-4);
}

function pddCapture() {
    if (typeof $request === "undefined" || !$request) return;

    const request = $request;
    const headers = request.headers || {};
    const token = pddHeader(headers, "accesstoken");
    const match = String(request.url || "").match(/[?&]pdduid=(\d+)/);
    const uid = match ? match[1] : "";

    if (token.length <= 20 || !uid || uid === "0") {
        pddLog("请求中没有有效登录信息，跳过");
        return;
    }

    const old = pddReadCookie();
    const oldToken = old.token ? String(old.token) : "";
    const oldUid = old.uid ? String(old.uid) : "";
    if (oldToken === token && oldUid === uid) {
        pddLog("Cookie 未变化");
        return;
    }

    const now = Date.now();
    const changed = oldToken !== token;
    const record = {
        token: token,
        uid: uid,
        uin: oldUid === uid ? old.uin : "",
        tokenCapturedAt: changed ? now : old.tokenCapturedAt || now,
        updatedAt: now
    };

    $persistentStore.write(JSON.stringify(record), PDD_COOKIE_KEY);
    if (changed) $persistentStore.write(String(now), PDD_CK_KEY);
    $persistentStore.write("", PDD_STATUS_KEY);

    pddLog("Cookie 已" + (oldToken ? "更新" : "获取"));
    $notification.post(PDD_NAME, "✅ 拼多多 Cookie 获取成功", "token: " + pddMask(token));
}

try {
    pddCapture();
} catch (e) {
    pddLog("Cookie 保存失败：" + ((e && e.message) || String(e)));
}

if (typeof $done === "function") $done({});
