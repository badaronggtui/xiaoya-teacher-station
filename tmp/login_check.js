"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
function CodeInput({ code, setCode, length = 6, disabled = false }) {
  const refs = useRef([]);
  function handleChange(i, val) {
    const v = val.replace(/\D/g, "");
    if (!v) {
      const next2 = code.split("");
      next2[i] = "";
      setCode(next2.join(""));
      return;
    }
    const char = v[v.length - 1];
    const next = code.split("");
    next[i] = char;
    setCode(next.join(""));
    if (i < length - 1) refs.current[i + 1]?.focus();
  }
  function handleKeyDown(i, e) {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  }
  function handlePaste(e) {
    const text = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, length);
    if (text) {
      setCode(text);
      const focusIdx = Math.min(text.length, length - 1);
      refs.current[focusIdx]?.focus();
      e.preventDefault();
    }
  }
  return /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 justify-between" }, Array.from({ length }).map((_, i) => /* @__PURE__ */ React.createElement(
    "input",
    {
      key: i,
      ref: (el) => refs.current[i] = el,
      value: code[i] || "",
      onChange: (e) => handleChange(i, e.target.value),
      onKeyDown: (e) => handleKeyDown(i, e),
      onPaste: handlePaste,
      onFocus: (e) => e.target.select(),
      inputMode: "numeric",
      maxLength: 1,
      disabled,
      className: "w-11 h-12 rounded-xl border border-line text-center text-xl font-semibold text-ink outline-none focus:border-story disabled:opacity-60"
    }
  )));
}
function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState(1);
  const [countdown, setCountdown] = useState(0);
  const [demoCode, setDemoCode] = useState("");
  const [msg, setMsg] = useState("");
  const [wxEnabled, setWxEnabled] = useState(false);
  const timerRef = useRef(null);
  useEffect(() => {
    fetch("/api/auth/wechat/config").then((r) => r.json()).then((d) => setWxEnabled(!!d.enabled)).catch(() => setWxEnabled(false));
  }, []);
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);
  function startCountdown() {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return c - 1;
      });
    }, 1e3);
  }
  function wechatLogin() {
    if (wxEnabled) {
      window.location.href = "/api/auth/wechat/start";
    } else {
      mockWechat();
    }
  }
  async function mockWechat() {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/auth/mock-wechat", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (data.ok) router.push("/home");
    else setMsg("\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
  }
  async function sendCode(e) {
    e.preventDefault();
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setMsg("\u8BF7\u8F93\u5165\u6B63\u786E\u7684\u624B\u673A\u53F7");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/auth/phone/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        if (data.code) setDemoCode(data.code);
        setStep(2);
        setCode("");
        startCountdown();
      } else if (res.status === 429) {
        setMsg("\u9A8C\u8BC1\u7801\u53D1\u9001\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7 60 \u79D2\u540E\u518D\u8BD5");
      } else if (res.status === 403) {
        setMsg("\u624B\u673A\u53F7\u767B\u5F55\u672A\u5F00\u542F");
      } else {
        setMsg(data.error || "\u9A8C\u8BC1\u7801\u53D1\u9001\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
      }
    } catch (err) {
      setMsg("\u7F51\u7EDC\u9519\u8BEF\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    } finally {
      setLoading(false);
    }
  }
  async function verifyCode(e) {
    e.preventDefault();
    if (code.length !== 6) {
      setMsg("\u8BF7\u8F93\u5165\u5B8C\u6574\u7684 6 \u4F4D\u9A8C\u8BC1\u7801");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code })
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        router.push("/home");
      } else if (res.status === 403) {
        setMsg("\u624B\u673A\u53F7\u767B\u5F55\u672A\u5F00\u542F");
      } else {
        setMsg(data.error || "\u9A8C\u8BC1\u7801\u9519\u8BEF\u6216\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u8F93\u5165");
      }
    } catch (err) {
      setMsg("\u7F51\u7EDC\u9519\u8BEF\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    } finally {
      setLoading(false);
    }
  }
  function backToStep1() {
    setStep(1);
    setCode("");
    setDemoCode("");
    setMsg("");
  }
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen w-full flex font-sans" }, /* @__PURE__ */ React.createElement("div", { className: "relative hidden md:flex md:w-1/2 flex-col justify-center px-16 overflow-hidden bg-cream" }, /* @__PURE__ */ React.createElement("div", { className: "pointer-events-none absolute -top-20 -left-20 w-96 h-96 rounded-full bg-coral/30 blur-3xl" }), /* @__PURE__ */ React.createElement("div", { className: "pointer-events-none absolute top-40 left-40 w-80 h-80 rounded-full bg-sky/25 blur-3xl" }), /* @__PURE__ */ React.createElement("div", { className: "pointer-events-none absolute bottom-10 left-20 w-72 h-72 rounded-full bg-story/40 blur-3xl" }), /* @__PURE__ */ React.createElement("div", { className: "relative z-10" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 mb-10" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-xl bg-story flex items-center justify-center text-ink font-bold text-xl" }, "\u82BD"), /* @__PURE__ */ React.createElement("span", { className: "text-2xl font-bold text-ink" }, "\u5C0F\u82BD\u6559\u5E08")), /* @__PURE__ */ React.createElement("h1", { className: "text-4xl font-bold text-ink leading-snug mb-4" }, "\u8BA9 AI \u6210\u4E3A", /* @__PURE__ */ React.createElement("br", null), "\u4F60\u7684\u5907\u8BFE\u642D\u5B50"), /* @__PURE__ */ React.createElement("p", { className: "text-subink text-lg mb-10" }, "\u5FAE\u4FE1\u626B\u7801\uFF0C\u4E00\u5206\u949F\u8FDB\u5165\u667A\u80FD\u4F53\u5DE5\u4F5C\u7AD9"), /* @__PURE__ */ React.createElement("div", { className: "w-28 h-28 rounded-full bg-white shadow-soft flex items-center justify-center text-coral text-3xl border-4 border-white" }, "\u{1F3EB}"), /* @__PURE__ */ React.createElement("p", { className: "mt-3 text-mutink text-sm" }, "\u963F\u9C81\u79D1\u5C14\u6C81\u65D7\u624E\u560E\u65AF\u53F0\u7B2C\u4E8C\u5C0F\u5B66"))), /* @__PURE__ */ React.createElement("div", { className: "flex w-full md:w-1/2 items-center justify-center px-6" }, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-sm" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-2xl shadow-soft p-8 border border-line" }, /* @__PURE__ */ React.createElement("h2", { className: "text-xl font-bold text-ink mb-1" }, "\u5FAE\u4FE1\u626B\u7801\u767B\u5F55"), /* @__PURE__ */ React.createElement("p", { className: "text-mutink text-sm mb-6" }, "\u4F7F\u7528\u5FAE\u4FE1\u626B\u4E00\u626B\uFF0C\u5B89\u5168\u5FEB\u6377"), /* @__PURE__ */ React.createElement("div", { className: "mx-auto w-44 h-44 rounded-xl border border-line bg-cream flex items-center justify-center mb-5 relative" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-4 gap-1.5 opacity-70" }, Array.from({ length: 16 }).map((_, i) => /* @__PURE__ */ React.createElement(
    "div",
    {
      key: i,
      className: `w-8 h-8 rounded-sm ${i % 3 === 0 ? "bg-ink" : "bg-line2"}`
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 flex items-center justify-center" }, /* @__PURE__ */ React.createElement("div", { className: "w-12 h-12 rounded-lg bg-wechat flex items-center justify-center text-white text-xl" }, "\u5FAE"))), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: wechatLogin,
      disabled: loading,
      className: "w-full h-12 rounded-full bg-wechat text-white font-bold text-base flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
    },
    loading ? "\u767B\u5F55\u4E2D\u2026" : wxEnabled ? "\u5FAE\u4FE1\u626B\u7801\u767B\u5F55" : "\u5FAE\u4FE1\u6388\u6743\u767B\u5F55\uFF08\u6A21\u62DF\uFF09"
  ), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 my-5 text-mutink text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "h-px flex-1 bg-line" }), "\u6216", /* @__PURE__ */ React.createElement("div", { className: "h-px flex-1 bg-line" })), step === 1 ? /* @__PURE__ */ React.createElement("form", { onSubmit: sendCode, className: "flex flex-col gap-3" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      value: phone,
      onChange: (e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11)),
      placeholder: "\u624B\u673A\u53F7\u767B\u5F55\uFF08\u5907\u9009\uFF09",
      inputMode: "numeric",
      maxLength: 11,
      className: "h-12 rounded-xl border border-line px-4 text-ink outline-none focus:border-story"
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "submit",
      disabled: loading || countdown > 0,
      className: "h-12 rounded-xl border border-line bg-white text-ink font-semibold hover:border-story disabled:opacity-60"
    },
    loading ? "\u53D1\u9001\u4E2D\u2026" : countdown > 0 ? `${countdown}s \u540E\u91CD\u53D1` : "\u83B7\u53D6\u9A8C\u8BC1\u7801"
  )) : /* @__PURE__ */ React.createElement("form", { onSubmit: verifyCode, className: "flex flex-col gap-3" }, /* @__PURE__ */ React.createElement("p", { className: "text-subink text-sm" }, "\u9A8C\u8BC1\u7801\u5DF2\u53D1\u9001\u81F3 ", phone), /* @__PURE__ */ React.createElement(CodeInput, { code, setCode, disabled: loading }), demoCode && /* @__PURE__ */ React.createElement("p", { className: "text-mutink text-xs" }, "\u6F14\u793A\u9A8C\u8BC1\u7801\uFF1A", demoCode, "\uFF08\u4EC5 dev \u73AF\u5883\u53EF\u89C1\uFF0Cprod \u4E0D\u4F1A\u8FD4\u56DE\uFF09"), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "submit",
      disabled: loading,
      className: "h-12 rounded-xl border border-line bg-white text-ink font-semibold hover:border-story disabled:opacity-60"
    },
    loading ? "\u767B\u5F55\u4E2D\u2026" : "\u767B\u5F55"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: backToStep1,
      className: "self-center text-mutink text-sm hover:text-ink"
    },
    "\u8FD4\u56DE\u91CD\u65B0\u8F93\u5165\u624B\u673A\u53F7"
  )), msg && /* @__PURE__ */ React.createElement("p", { className: "text-center text-coral text-sm mt-3" }, msg)), /* @__PURE__ */ React.createElement("p", { className: "text-center text-mutink text-xs mt-5" }, wxEnabled ? "\u5DF2\u63A5\u5165\u5FAE\u4FE1\u5F00\u653E\u5E73\u53F0\uFF0C\u626B\u7801\u5373\u4E3A\u771F\u5B9E\u767B\u5F55" : "\u6F14\u793A\u73AF\u5883\u4F7F\u7528\u300C\u6A21\u62DF\u767B\u5F55\u300D\uFF1B\u5728 .env.local \u914D\u7F6E\u5FAE\u4FE1 appid/secret \u540E\u81EA\u52A8\u5207\u6362\u771F\u5B9E\u626B\u7801"))));
}
export {
  LoginPage as default
};
