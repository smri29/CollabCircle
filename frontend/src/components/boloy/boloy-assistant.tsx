"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, History, LoaderCircle, Plus, Send, Square, Trash2, X } from "lucide-react";
import styles from "./boloy-assistant.module.css";
import overrides from "./boloy-assistant-overrides.module.css";

type Language = "auto" | "en" | "bn";
type Message = { id: string; role: "user" | "assistant"; content: string; retryMessage?: string; citations?: { source: string; page?: number }[]; status?: "pending" | "complete" | "error"; createdAt: string };
type Conversation = { id: string; title: string; createdAt: string; updatedAt: string; messages: Message[] };
const storageKey = "collabcircle-boloy-conversations-v1";
const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

const copy = {
  en: { name: "Boloy", guide: "CollabCircle guide", ask: "Ask Boloy", welcome: "Hello. I’m Boloy, CollabCircle’s guide. Ask me about our research, products, services, campaigns, or how to get in touch.", input: "Ask about CollabCircle...", send: "Send", newChat: "New chat", history: "History", empty: "No saved conversations yet.", clear: "Clear all", delete: "Delete", close: "Close", stop: "Stop", waking: "Boloy is waking up...", error: "I couldn’t reach Boloy right now. Please try again.", retry: "Retry", sources: "Sources", language: "Language", copied: "Copied", prompts: ["What is CollabCircle’s mission?", "What products does CollabCircle build?", "Tell me about CollabCircle’s research."] },
  bn: { name: "Boloy", guide: "CollabCircle গাইড", ask: "Boloy-কে জিজ্ঞেস করুন", welcome: "হ্যালো। আমি Boloy, CollabCircle-এর গাইড। আমাদের গবেষণা, পণ্য, সেবা, ক্যাম্পেইন বা যোগাযোগ সম্পর্কে জিজ্ঞেস করুন।", input: "CollabCircle সম্পর্কে জিজ্ঞেস করুন...", send: "পাঠান", newChat: "নতুন চ্যাট", history: "ইতিহাস", empty: "এখনও কোনো সংরক্ষিত কথোপকথন নেই।", clear: "সব মুছুন", delete: "মুছুন", close: "বন্ধ করুন", stop: "থামুন", waking: "Boloy চালু হচ্ছে...", error: "এই মুহূর্তে Boloy-এর সাথে যোগাযোগ করা যাচ্ছে না। আবার চেষ্টা করুন।", retry: "আবার চেষ্টা করুন", sources: "উৎস", copied: "কপি হয়েছে", language: "ভাষা", prompts: ["CollabCircle-এর লক্ষ্য কী?", "CollabCircle কী ধরনের পণ্য তৈরি করে?", "CollabCircle-এর গবেষণা সম্পর্কে বলুন।"] },
};

function makeId() { return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function newConversation(message: Message): Conversation { const now = new Date().toISOString(); return { id: makeId(), title: message.content.slice(0, 42), createdAt: now, updatedAt: now, messages: [message] }; }
function welcomeMessage(language: Language): Message { return { id: makeId(), role: "assistant", content: copy[language === "bn" ? "bn" : "en"].welcome, status: "complete", createdAt: new Date().toISOString() }; }
function displayText(content: string) { return content.split(/\n{2,}/).map((paragraph) => <p key={paragraph}>{paragraph}</p>); }
function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => item?.id && Array.isArray(item.messages)) : [];
  } catch { window.localStorage.removeItem(storageKey); return []; }
}

export function BoloyAssistant() {
  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [language, setLanguage] = useState<Language>("auto");
  const [draft, setDraft] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [slow, setSlow] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const active = conversations.find((conversation) => conversation.id === activeId) ?? null;
  const ui = copy[language === "bn" ? "bn" : "en"];

  useEffect(() => { try { window.localStorage.setItem(storageKey, JSON.stringify(conversations.slice(0, 12))); } catch { /* memory-only fallback */ } }, [conversations]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const currentMessages = useMemo(() => active?.messages ?? [], [active]);
  function createChat() { const message = welcomeMessage(language); const conversation = newConversation(message); setConversations((items) => [conversation, ...items]); setActiveId(conversation.id); setShowHistory(false); setOpen(true); }
  function updateConversation(id: string, updater: (conversation: Conversation) => Conversation) { setConversations((items) => items.map((item) => item.id === id ? updater(item) : item)); }
  function addMessage(message: Message) { if (!active) { const conversation = newConversation(message); setConversations((items) => [conversation, ...items]); setActiveId(conversation.id); return conversation.id; } updateConversation(active.id, (conversation) => ({ ...conversation, updatedAt: new Date().toISOString(), messages: [...conversation.messages, message] })); return active.id; }

  async function sendMessage(value: string) {
    const message = value.trim(); if (!message || generating) return;
    const userMessage: Message = { id: makeId(), role: "user", content: message, status: "complete", createdAt: new Date().toISOString() };
    let conversationId = active?.id ?? "";
    if (!active) {
      const conversation = newConversation(userMessage);
      conversationId = conversation.id;
      setConversations((items) => [conversation, ...items]);
      setActiveId(conversation.id);
    } else {
      conversationId = active.id;
      addMessage(userMessage);
    }
    setDraft(""); setGenerating(true); setSlow(false);
    const pending: Message = { id: makeId(), role: "assistant", content: "", status: "pending", createdAt: new Date().toISOString() };
    updateConversation(conversationId, (conversation) => ({ ...conversation, messages: [...conversation.messages, pending], updatedAt: new Date().toISOString() }));
    const timer = window.setTimeout(() => setSlow(true), 3500);
    const payload = { message, language, conversation_id: conversationId, history: [...(active?.messages ?? []), userMessage].slice(-16).map(({ role, content }) => ({ role, content })) };
    const finish = (content: string, citations: Message["citations"] = [], status: Message["status"] = "complete") => { updateConversation(conversationId, (conversation) => ({ ...conversation, messages: conversation.messages.map((item) => item.id === pending.id ? { ...item, content, citations, status, retryMessage: status === "error" ? message : undefined } : item), updatedAt: new Date().toISOString() })); setGenerating(false); setSlow(false); window.clearTimeout(timer); };
    try {
      const controller = new AbortController(); abortRef.current = controller;
      const response = await fetch(`${apiBaseUrl}/boloy/chat/stream`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "text/event-stream" }, body: JSON.stringify(payload), signal: controller.signal });
      if (!response.ok || !response.body) throw new Error("stream unavailable");
      const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = ""; let answer = ""; let citations: Message["citations"] = [];
      while (true) { const { done, value } = await reader.read(); if (done) break; buffer += decoder.decode(value, { stream: true }); const events = buffer.split("\n\n"); buffer = events.pop() ?? ""; for (const event of events) { const data = event.split("\n").find((line) => line.startsWith("data:"))?.slice(5).trim(); if (!data || data === "[DONE]") continue; try { const parsed = JSON.parse(data) as Record<string, unknown>; const delta = typeof parsed.delta === "string" ? parsed.delta : typeof parsed.content === "string" ? parsed.content : typeof parsed.text === "string" ? parsed.text : typeof parsed.answer === "string" ? parsed.answer : ""; if (delta) { answer += delta; updateConversation(conversationId, (conversation) => ({ ...conversation, messages: conversation.messages.map((item) => item.id === pending.id ? { ...item, content: answer } : item) })); } if (Array.isArray(parsed.citations)) citations = parsed.citations as Message["citations"]; } catch { /* ignore partial SSE frames */ } } }
      finish(answer || ui.error, citations, answer ? "complete" : "error");
    } catch (error) {
      if ((error as Error).name === "AbortError") finish(ui.error, [], "error");
      else { try { const fallback = await fetch(`${apiBaseUrl}/boloy/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const result = await fallback.json() as { answer?: string; citations?: Message["citations"] }; finish(result.answer ?? ui.error, result.citations ?? [], result.answer ? "complete" : "error"); } catch { finish(ui.error, [], "error"); } }
    } finally { abortRef.current = null; }
  }

  function handleSubmit(event: FormEvent) { event.preventDefault(); void sendMessage(draft); }
  function removeConversation(id: string) { setConversations((items) => items.filter((item) => item.id !== id)); if (activeId === id) setActiveId(null); }
  function clearHistory() { setConversations([]); setActiveId(null); setShowHistory(false); }

  return <div className={`${styles.wrap} ${overrides.wrap}`} style={{ position: "fixed", top: "auto", right: "1.5rem", bottom: "1.5rem", zIndex: 60, display: "flex", flexDirection: "column-reverse", alignItems: "flex-end" }}>
    {!open ? <button aria-controls="boloy-panel" aria-expanded={open} aria-label={ui.ask} className={overrides.launcher} onClick={() => setOpen(true)} type="button"><span className={overrides.launcherIcon}><Image alt="Boloy" height={42} src="/boloy/boloy-avatar.png" width={42} /></span><span className={overrides.online} aria-label="Online" /></button> : null}
    <section aria-label={ui.name} className={open ? styles.panelOpen : styles.panel} id="boloy-panel">
      <header className={styles.header}><div className={styles.identity}><Image alt="" className={overrides.avatar} height={38} src="/boloy/boloy-avatar.png" width={38} /><div><strong>{ui.name}</strong><span>{ui.guide}</span></div></div><div className={styles.headerActions}><button aria-label={ui.close} onClick={() => setOpen(false)} type="button"><X size={17} /></button></div></header>
      <nav aria-label="Boloy navigation" className={overrides.nav}><button onClick={() => setShowHistory((value) => !value)} type="button"><History size={14} />{ui.history}</button><button onClick={createChat} type="button"><Plus size={14} />{ui.newChat}</button></nav>
      {showHistory ? <aside className={styles.history}><div className={styles.historyTop}><strong>{ui.history}</strong><button onClick={clearHistory} type="button"><Trash2 size={14} />{ui.clear}</button></div>{conversations.length ? conversations.map((conversation) => <div className={styles.historyItem} key={conversation.id}><button onClick={() => { setActiveId(conversation.id); setShowHistory(false); }} type="button">{conversation.title}</button><button aria-label={ui.delete} onClick={() => removeConversation(conversation.id)} type="button"><Trash2 size={14} /></button></div>) : <p>{ui.empty}</p>}</aside> : null}
      {!showHistory ? <><div aria-live="polite" className={styles.messageList}>{!currentMessages.length ? <div className={styles.empty}><Image alt="Boloy" className={overrides.emptyAvatar} height={116} src="/boloy/boloy-avatar.png" width={116} /><h2>How can I help?</h2><p>{ui.welcome}</p><div className={styles.prompts}>{ui.prompts.map((prompt) => <button key={prompt} onClick={() => void sendMessage(prompt)} type="button">{prompt}</button>)}</div></div> : currentMessages.map((message) => <article className={message.role === "user" ? styles.userMessage : styles.assistantMessage} key={message.id}><div className={styles.messageText}>{message.content ? displayText(message.content) : <LoaderCircle className={styles.spin} size={16} />}</div>{message.status === "error" ? <button className={styles.retry} onClick={() => void sendMessage(message.retryMessage ?? message.content)} type="button">{ui.retry}</button> : null}{message.citations?.length ? <div className={styles.citations}><span>{ui.sources}</span>{message.citations.map((citation) => <small key={`${citation.source}-${citation.page ?? ""}`}>{citation.source}{citation.page ? ` · p.${citation.page}` : ""}</small>)}</div> : null}</article>)}</div><div className={styles.status}>{slow ? <span>{ui.waking}</span> : generating ? <span><LoaderCircle className={styles.spin} size={14} />{language === "bn" ? "উত্তর তৈরি হচ্ছে..." : "Generating..."}</span> : null}</div>{currentMessages.length ? <div className={styles.promptRow}>{ui.prompts.slice(0, 2).map((prompt) => <button key={prompt} onClick={() => void sendMessage(prompt)} type="button">{prompt}</button>)}</div> : null}<form className={styles.composer} onSubmit={handleSubmit}><label className={styles.srOnly} htmlFor="boloy-input">{ui.input}</label><textarea aria-label={ui.input} maxLength={4000} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(draft); } }} placeholder={ui.input} value={draft} /><select aria-label={ui.language} onChange={(event) => setLanguage(event.target.value as Language)} value={language}><option value="auto">Auto</option><option value="en">EN</option><option value="bn">বাংলা</option></select>{generating ? <button aria-label={ui.stop} className={styles.sendButton} onClick={() => abortRef.current?.abort()} type="button"><Square size={15} /></button> : <button aria-label={ui.send} className={styles.sendButton} disabled={!draft.trim()} type="submit"><Send size={16} /></button>}</form></> : null}
      <footer className={styles.footer}><button onClick={() => setShowHistory((value) => !value)} type="button">{showHistory ? <ChevronLeft size={14} /> : <History size={14} />}{showHistory ? ui.close : ui.history}</button><span>CollabCircle</span></footer>
    </section>
  </div>;
}
