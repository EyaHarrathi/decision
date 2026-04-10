"use client";

import React, { useState, useCallback, useMemo, memo } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000";

/* ─── Helpers ─── */
function importanceLabel(val) {
  return { 1: "Minimal", 2: "Low", 3: "Moderate", 4: "High", 5: "Critical" }[val] || "Moderate";
}

/* ─── Icons (SVG) ─── */
const Icon = {
  plus: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
  ),
  minus: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 12h14"/></svg>
  ),
  close: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>
  ),
  search: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
  ),
  reset: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 12a9 9 0 019-9 9.75 9.75 0 017 3V3"/><path d="M3 3v5h5"/><path d="M21 12a9 9 0 01-9 9 9.75 9.75 0 01-7-3v3"/><path d="M21 21v-5h-5"/></svg>
  ),
  bulb: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
  ),
  warn: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
  ),
  logo: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><path d="M12 3v18"/><path d="M3 12h18"/><circle cx="12" cy="12" r="3" fill="rgba(255,255,255,0.2)"/></svg>
  ),
};

/* ═══════════════════════════════════════════
   ITEM CARD (pro/con)
   ═══════════════════════════════════════════ */
const ItemCard = memo(({ item, type, onRemove, onImportanceChange }) => {
  const isPro = type === "pro";
  return (
    <div className={isPro ? "item-card-pro" : "item-card-con"}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontSize: 14, color: "#e2e8f0", lineHeight: 1.5, flex: 1 }}>{item.text}</span>
        <button className="btn-remove" onClick={() => onRemove(item.id, type)} aria-label="Remove">{Icon.close}</button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <span style={{ fontSize: 11, color: "rgba(148,163,184,0.7)", width: 42, flexShrink: 0 }}>Priority</span>
        <input
          type="range" min="1" max="5"
          value={item.importance}
          onChange={(e) => onImportanceChange(item.id, type, Number(e.target.value))}
          className={`range-pro ${isPro ? "range-green" : "range-red"}`}
          style={{ flex: 1, maxWidth: 100 }}
        />
        <span className={`priority-badge ${isPro ? "priority-badge-green" : "priority-badge-red"}`}>
          {importanceLabel(item.importance)}
        </span>
      </div>
    </div>
  );
});
ItemCard.displayName = "ItemCard";

/* ═══════════════════════════════════════════
   ITEMS COLUMN (Advantages / Disadvantages)
   ═══════════════════════════════════════════ */
const ItemsColumn = memo(({
  type, title, items, newItemText, newItemImportance,
  onNewItemChange, onNewItemImportanceChange,
  onAddItem, onRemoveItem, onImportanceChange,
}) => {
  const isPro = type === "pro";
  const accent = isPro ? "#10b981" : "#ef4444";

  return (
    <div className={isPro ? "column-pro" : "column-con"}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 10,
          background: `linear-gradient(135deg, ${accent}, ${isPro ? "#059669" : "#dc2626"})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 16px ${accent}33`,
        }}>
          <span style={{ color: "#fff" }}>{isPro ? Icon.plus : Icon.minus}</span>
        </div>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#e2e8f0", letterSpacing: "-0.01em" }}>{title}</h3>
        <span style={{
          marginLeft: "auto", fontSize: 12, fontWeight: 700, color: accent,
          background: `${accent}18`, padding: "3px 12px", borderRadius: 99,
        }}>{items.length}</span>
      </div>

      {/* Input */}
      <div style={{ marginBottom: 14 }}>
        <input
          type="text"
          className="input-pro"
          placeholder={`Add a${isPro ? "n advantage" : " disadvantage"}...`}
          value={newItemText}
          onChange={(e) => onNewItemChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAddItem()}
          style={{ fontSize: 14, padding: "10px 14px", borderRadius: 12, marginBottom: 10 }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 11, color: "rgba(148,163,184,0.6)", width: 42, flexShrink: 0 }}>Priority</span>
          <input
            type="range" min="1" max="5"
            value={newItemImportance}
            onChange={(e) => onNewItemImportanceChange(Number(e.target.value))}
            className={`range-pro ${isPro ? "range-green" : "range-red"}`}
            style={{ flex: 1 }}
          />
          <span className={`priority-badge ${isPro ? "priority-badge-green" : "priority-badge-red"}`}>
            {importanceLabel(newItemImportance)}
          </span>
          <button
            onClick={onAddItem}
            disabled={!newItemText.trim()}
            className={`btn-add ${isPro ? "btn-add-pro" : "btn-add-con"}`}
          >Add</button>
        </div>
      </div>

      {/* Items */}
      <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((item) => (
          <ItemCard key={item.id} item={item} type={type} onRemove={onRemoveItem} onImportanceChange={onImportanceChange} />
        ))}
        {items.length === 0 && (
          <p style={{ fontSize: 13, color: "rgba(148,163,184,0.4)", textAlign: "center", margin: "12px 0 0" }}>
            No {title.toLowerCase()} added yet
          </p>
        )}
      </div>
    </div>
  );
});
ItemsColumn.displayName = "ItemsColumn";

/* ═══════════════════════════════════════════
   ANALYSIS RESULT
   ═══════════════════════════════════════════ */
const AnalysisResult = memo(({ analysis, question, onReset }) => {
  const heroColors = {
    "STRONG YES": "linear-gradient(135deg, #059669, #10b981)",
    "YES": "linear-gradient(135deg, #0891b2, #06b6d4)",
    "NEUTRAL": "linear-gradient(135deg, #d97706, #f59e0b)",
    "NO": "linear-gradient(135deg, #ea580c, #f97316)",
    "STRONG NO": "linear-gradient(135deg, #dc2626, #ef4444)",
  };

  return (
    <div className="animate-fade-in">
      {/* Question recap */}
      <div style={{
        background: "rgba(255,255,255,0.03)", borderRadius: 14, padding: "14px 20px", marginBottom: 28,
        border: "1px solid rgba(255,255,255,0.06)",
      }}>
        <span className="section-label">Decision Evaluated</span>
        <p style={{ fontSize: 17, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>{question}</p>
      </div>

      {/* Hero */}
      <div className="result-hero" style={{ background: heroColors[analysis.recommendation] || heroColors["NEUTRAL"], marginBottom: 28 }}>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.85, marginBottom: 8, color: "#fff" }}>
            {analysis.recommendation}
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 10, color: "#fff" }}>
            {analysis.decision}
          </div>
          <div style={{
            display: "inline-block", background: "rgba(255,255,255,0.15)", borderRadius: 99,
            padding: "6px 20px", fontSize: 16, fontWeight: 700, color: "#fff",
          }}>
            {analysis.confidence}% Confidence
          </div>
        </div>
      </div>

      {/* Score cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div className="score-card">
          <div style={{ fontSize: 12, color: "rgba(148,163,184,0.7)", marginBottom: 6, fontWeight: 600 }}>Advantages Score</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#10b981", lineHeight: 1 }}>{analysis.stats.proScore}</div>
          <div style={{ fontSize: 12, color: "rgba(148,163,184,0.5)", marginTop: 4 }}>{analysis.stats.totalPros} item{analysis.stats.totalPros !== 1 ? "s" : ""}</div>
        </div>
        <div className="score-card">
          <div style={{ fontSize: 12, color: "rgba(148,163,184,0.7)", marginBottom: 6, fontWeight: 600 }}>Disadvantages Score</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#ef4444", lineHeight: 1 }}>{analysis.stats.conScore}</div>
          <div style={{ fontSize: 12, color: "rgba(148,163,184,0.5)", marginTop: 4 }}>{analysis.stats.totalCons} item{analysis.stats.totalCons !== 1 ? "s" : ""}</div>
        </div>
      </div>

      {/* Insight cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        {analysis.bias && (
          <div className="insight-card-pro">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b", marginBottom: 6 }}>&#x1f9e0; Emotional Pattern</div>
            <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.5 }}>{analysis.bias.message}</div>
          </div>
        )}
        {analysis.regret && (
          <div className="insight-card-pro">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#8b5cf6", marginBottom: 6 }}>&#x1f52e; Future Outlook</div>
            <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.5 }}>{analysis.regret.message}</div>
          </div>
        )}
      </div>

      {analysis.insights && analysis.insights.length > 0 && (
        <div className="insight-card-pro" style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#06b6d4", marginBottom: 12 }}>&#x1f4a1; Key Insights</div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {analysis.insights.map((ins, i) => (
              <li key={i} style={{ fontSize: 14, color: "#cbd5e1", marginBottom: 8, lineHeight: 1.5 }}>{ins}</li>
            ))}
          </ul>
        </div>
      )}

      <button className="btn-reset" onClick={onReset}>
        {Icon.reset}
        Start New Analysis
      </button>
    </div>
  );
});
AnalysisResult.displayName = "AnalysisResult";

/* ═══════════════════════════════════════════
   VALIDATION POPUP
   ═══════════════════════════════════════════ */
const ValidationPopup = memo(({ show, validationType, validationMessage, validationSuggestion, validationPart, misplacedItems, onClose }) => {
  if (!show) return null;
  const accentColors = {
    misplaced: "#f59e0b",
    validation_error: "#64748b",
    default: "#ef4444",
  };
  const accent = accentColors[validationType] || accentColors.default;

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: "20px 24px", background: `${accent}18`, borderBottom: `1px solid ${accent}30`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%", background: accent,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ color: "#fff" }}>{Icon.warn}</span>
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, color: "#e2e8f0" }}>
              {validationType === "misplaced" ? "Misplaced Items" : validationType === "validation_error" ? "Validation Error" : "Input Issue"}
            </span>
          </div>
          <button className="btn-remove" onClick={onClose}>{Icon.close}</button>
        </div>
        <div style={{ padding: 24 }}>
          {validationPart && validationPart !== "unknown" && (
            <div className="section-label" style={{ marginBottom: 8 }}>Issue in: {validationPart}</div>
          )}
          <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.7, margin: "0 0 16px" }}>{validationMessage}</p>
          {validationSuggestion && (
            <div style={{
              background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "14px 16px", marginBottom: 16,
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              <span className="section-label">Suggestion</span>
              <p style={{ fontSize: 13, color: "#94a3b8", margin: 0, lineHeight: 1.5 }}>{validationSuggestion}</p>
            </div>
          )}
          {misplacedItems && (
            <div style={{ marginBottom: 16 }}>
              {misplacedItems.prosToMoveToCons?.length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#f59e0b" }}>Move to Disadvantages:</span>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                    {misplacedItems.prosToMoveToCons.map((item, i) => (
                      <li key={i} style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 2 }}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {misplacedItems.consToMoveToPros?.length > 0 && (
                <div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#06b6d4" }}>Move to Advantages:</span>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                    {misplacedItems.consToMoveToPros.map((item, i) => (
                      <li key={i} style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 2 }}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          <button
            onClick={onClose}
            style={{
              width: "100%", background: accent, color: "#fff", border: "none",
              borderRadius: 12, padding: "12px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer",
            }}
          >Understood</button>
        </div>
      </div>
    </div>
  );
});
ValidationPopup.displayName = "ValidationPopup";

/* ═══════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════ */
export default function DecisionLabApp() {
  const [question, setQuestion] = useState("");
  const [pros, setPros] = useState([]);
  const [cons, setCons] = useState([]);
  const [newPro, setNewPro] = useState("");
  const [newCon, setNewCon] = useState("");
  const [newProImportance, setNewProImportance] = useState(3);
  const [newConImportance, setNewConImportance] = useState(3);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const [showValidation, setShowValidation] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");
  const [validationSuggestion, setValidationSuggestion] = useState("");
  const [validationType, setValidationType] = useState("nonsense");
  const [validationPart, setValidationPart] = useState("");
  const [misplacedItems, setMisplacedItems] = useState(null);
  const [isValidating, setIsValidating] = useState(false);

  const [suggestions, setSuggestions] = useState(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestError, setSuggestError] = useState("");

  /* ─── CRUD ─── */
  const addPro = useCallback(() => {
    if (newPro.trim()) {
      setPros((p) => [...p, { id: Date.now() + Math.random(), text: newPro, weight: 1, importance: newProImportance }]);
      setNewPro(""); setNewProImportance(3);
    }
  }, [newPro, newProImportance]);

  const addCon = useCallback(() => {
    if (newCon.trim()) {
      setCons((c) => [...c, { id: Date.now() + Math.random(), text: newCon, weight: 1, importance: newConImportance }]);
      setNewCon(""); setNewConImportance(3);
    }
  }, [newCon, newConImportance]);

  const removeItem = useCallback((id, type) => {
    if (type === "pro") setPros((p) => p.filter((x) => x.id !== id));
    else setCons((c) => c.filter((x) => x.id !== id));
  }, []);

  const updateImportance = useCallback((id, type, importance) => {
    if (type === "pro") setPros((p) => p.map((x) => (x.id === id ? { ...x, importance } : x)));
    else setCons((c) => c.map((x) => (x.id === id ? { ...x, importance } : x)));
  }, []);

  /* ─── Validation ─── */
  const validateDecision = useCallback(async () => {
    if (!question.trim()) { alert("Please enter your decision question"); return false; }
    if (pros.length === 0 && cons.length === 0) { alert("Add at least one pro or con"); return false; }
    setIsValidating(true);
    try {
      const res = await axios.post(`${API_URL}/validate-decision`, {
        question, pros: pros.map((p) => ({ text: p.text })), cons: cons.map((c) => ({ text: c.text })),
      });
      if (!res.data.isValid) {
        setValidationMessage(res.data.message);
        setValidationSuggestion(res.data.suggestion || "");
        setValidationPart(res.data.nonsensePart || "unknown");
        setMisplacedItems(res.data.misplacedItems || null);
        setValidationType(res.data.issue || "nonsense");
        setShowValidation(true);
        setIsValidating(false);
        return false;
      }
      setIsValidating(false);
      return true;
    } catch {
      setIsValidating(false);
      setValidationMessage("Validation failed. Check inputs and try again.");
      setValidationSuggestion("Example: 'Should I change careers?' with real pros and cons.");
      setValidationType("validation_error");
      setShowValidation(true);
      return false;
    }
  }, [question, pros, cons]);

  /* ─── Analyze ─── */
  const handleAnalyze = useCallback(async () => {
    const ok = await validateDecision();
    if (!ok) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/analyze`, {
        question,
        pros: pros.map((p) => ({ text: p.text, weight: p.weight, importance: p.importance })),
        cons: cons.map((c) => ({ text: c.text, weight: c.weight, importance: c.importance })),
      });
      setAnalysis(res.data.analysis);
    } catch {
      alert("Analysis failed. Please try again.");
    }
    setLoading(false);
  }, [question, pros, cons, validateDecision]);

  const resetAnalysis = useCallback(() => { setQuestion(""); setPros([]); setCons([]); setAnalysis(null); }, []);
  const handleClosePopup = useCallback(() => { setShowValidation(false); setMisplacedItems(null); }, []);

  /* ─── Suggestions ─── */
  const handleSuggestMissing = useCallback(async () => {
    if (!question.trim()) return;
    setIsSuggesting(true); setSuggestError(""); setSuggestions(null);
    try {
      const res = await axios.post(`${API_URL}/suggest-missing`, {
        question, pros: pros.map((p) => ({ text: p.text })), cons: cons.map((c) => ({ text: c.text })),
      });
      if (res.data.success) setSuggestions(res.data);
      else setSuggestError(res.data.error || "Could not get suggestions.");
    } catch (err) {
      setSuggestError(err.response?.data?.error || "AI unavailable. Try again later.");
    }
    setIsSuggesting(false);
  }, [question, pros, cons]);

  const addSuggestion = useCallback((text, type) => {
    const item = { id: Date.now() + Math.random(), text, weight: 1, importance: 3 };
    if (type === "pro") setPros((p) => [...p, item]);
    else setCons((c) => [...c, item]);
  }, []);

  const canSubmit = useMemo(() => question.trim() && (pros.length > 0 || cons.length > 0), [question, pros.length, cons.length]);

  /* ═══════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════ */
  return (
    <div className="app-bg">
      {/* ─── Navbar ─── */}
      <nav className="navbar-pro">
        <div style={{ maxWidth: 920, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="nav-logo">{Icon.logo}</div>
            <span style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 20, letterSpacing: "-0.03em" }}>
              Decision<span style={{ color: "#a78bfa" }}>Lab</span>
            </span>
          </div>
          <span style={{ color: "rgba(148,163,184,0.5)", fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            AI Decision Analysis
          </span>
        </div>
      </nav>

      {/* ─── Main ─── */}
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "36px 20px 80px", position: "relative", zIndex: 1 }}>
        <div className="glass-card" style={{ overflow: "hidden" }}>
          {/* Card header */}
          <div style={{ padding: "32px 36px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9", margin: 0, letterSpacing: "-0.03em" }}>
              Decision Analysis
            </h1>
            <p style={{ fontSize: 14, color: "rgba(148,163,184,0.6)", margin: "8px 0 0", lineHeight: 1.5 }}>
              Define your decision, weigh the pros and cons, and get an AI-powered analysis.
            </p>
          </div>

          {/* Card body */}
          <div style={{ padding: "32px 36px 36px" }}>
            {!analysis ? (
              <>
                {/* Question */}
                <div style={{ marginBottom: 32 }}>
                  <label className="section-label">Decision Question</label>
                  <input
                    type="text"
                    className="input-pro"
                    placeholder="e.g. Should I accept the new job offer?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                  />
                </div>

                {/* Pros / Cons */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
                  <ItemsColumn
                    type="pro" title="Advantages" items={pros}
                    newItemText={newPro} newItemImportance={newProImportance}
                    onNewItemChange={setNewPro} onNewItemImportanceChange={setNewProImportance}
                    onAddItem={addPro} onRemoveItem={removeItem} onImportanceChange={updateImportance}
                  />
                  <ItemsColumn
                    type="con" title="Disadvantages" items={cons}
                    newItemText={newCon} newItemImportance={newConImportance}
                    onNewItemChange={setNewCon} onNewItemImportanceChange={setNewConImportance}
                    onAddItem={addCon} onRemoveItem={removeItem} onImportanceChange={updateImportance}
                  />
                </div>

                {/* "What am I missing?" */}
                <div style={{ textAlign: "center", marginBottom: 20 }}>
                  <button
                    className="btn-suggest"
                    onClick={handleSuggestMissing}
                    disabled={!question.trim() || isSuggesting}
                  >
                    {isSuggesting ? (
                      <><div className="spinner-pro" /> Thinking...</>
                    ) : (
                      <>{Icon.bulb} What am I missing?</>
                    )}
                  </button>
                </div>

                {suggestError && <div className="error-toast" style={{ marginBottom: 16 }}>{suggestError}</div>}

                {suggestions && (
                  <div className="suggestions-panel" style={{ marginBottom: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 18 }}>&#x1f4a1;</span>
                        <span style={{ fontWeight: 700, fontSize: 15, color: "#c4b5fd" }}>Things you might have missed</span>
                      </div>
                      <button className="btn-remove" onClick={() => { setSuggestions(null); setSuggestError(""); }}>{Icon.close}</button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                      <div>
                        <div className="section-label" style={{ color: "#10b981" }}>Possible Advantages</div>
                        {(suggestions.suggestedPros || []).map((text, i) => (
                          <div key={i} className="suggestion-chip">
                            <span>{text}</span>
                            <button className="suggestion-add-btn" onClick={() => addSuggestion(text, "pro")}>+ Add</button>
                          </div>
                        ))}
                      </div>
                      <div>
                        <div className="section-label" style={{ color: "#ef4444" }}>Possible Disadvantages</div>
                        {(suggestions.suggestedCons || []).map((text, i) => (
                          <div key={i} className="suggestion-chip">
                            <span>{text}</span>
                            <button className="suggestion-add-btn" onClick={() => addSuggestion(text, "con")}>+ Add</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Stats bar */}
                <div className="stats-bar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <span style={{ fontSize: 13, color: "rgba(148,163,184,0.6)" }}>
                      <strong style={{ color: "#10b981" }}>{pros.length}</strong> advantage{pros.length !== 1 ? "s" : ""}
                    </span>
                    <span style={{ color: "rgba(255,255,255,0.08)" }}>|</span>
                    <span style={{ fontSize: 13, color: "rgba(148,163,184,0.6)" }}>
                      <strong style={{ color: "#ef4444" }}>{cons.length}</strong> disadvantage{cons.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: "rgba(148,163,184,0.35)" }}>Validated before analysis</span>
                </div>

                {/* Analyze button */}
                <button
                  className="btn-analyze"
                  onClick={handleAnalyze}
                  disabled={loading || isValidating || !canSubmit}
                >
                  {loading || isValidating ? (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                      <div className="spinner-pro" />
                      {isValidating ? "Validating..." : "Analysing..."}
                    </span>
                  ) : (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                      {Icon.search} Run Analysis
                    </span>
                  )}
                </button>

                {!canSubmit && (
                  <div style={{
                    marginTop: 16, padding: "12px 16px",
                    background: "rgba(255,255,255,0.02)", borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.04)",
                    fontSize: 13, color: "rgba(148,163,184,0.4)", textAlign: "center",
                  }}>
                    Enter a decision and add at least one advantage or disadvantage to continue.
                  </div>
                )}
              </>
            ) : (
              <AnalysisResult analysis={analysis} question={question} onReset={resetAnalysis} />
            )}
          </div>
        </div>

        <p style={{ textAlign: "center", marginTop: 28, fontSize: 12, color: "rgba(148,163,184,0.3)" }}>
          Be specific and honest with your inputs for the most accurate analysis.
        </p>
      </div>

      <ValidationPopup
        show={showValidation}
        validationType={validationType}
        validationMessage={validationMessage}
        validationSuggestion={validationSuggestion}
        validationPart={validationPart}
        misplacedItems={misplacedItems}
        onClose={handleClosePopup}
      />
    </div>
  );
}
