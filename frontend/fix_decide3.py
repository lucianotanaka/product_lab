#!/usr/bin/env python3
"""Fix the broken decide section at line 4603."""

FILE = "frontend/src/modules/discovery/pages/DiscoveryPage.tsx"
with open(FILE, encoding="utf-8") as f:
    content = f.read()

BROKEN = '            <div style={{ display:"flex", justifyContent:"flex\n        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>'

FIXED = '''            <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
              <button className="btn-save" onClick={viewingDecisionId&&!editingDecisionId?updateDecision:(editingDecisionId?updateDecision:saveDecision)} disabled={viewingDecisionId&&!editingDecisionId?!decisionDirty:false}>
                {viewingDecisionId&&!editingDecisionId?t("discovery.btn_save"):(editingDecisionId?t("discovery.decide_btn_update"):t("discovery.decide_btn_register"))}
              </button>
            </div>
          </>)}
          {!phaseSkips.decide && (
            <button onClick={()=>{ setSkipModal({ phase:"decide", mode:"skip" }); setSkipReason(""); }} style={{ background:"transparent", border:"1px solid rgba(120,153,176,0.4)", color:"#7899b0", fontFamily:"var(--font-mono,monospace)", fontSize:9, letterSpacing:1, padding:"4px 12px", cursor:"pointer", borderRadius:2, display:"flex", alignItems:"center", gap:5, marginTop:8 }}>
              {t("discovery.phase_skip_btn_not_required")}
            </button>
          )}
        </StageSection>
      );
    }

    return (
      <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>'''

if BROKEN not in content:
    print("BROKEN pattern not found, trying alternative search...")
    # Search just the first part
    idx = content.find('            <div style={{ display:"flex", justifyContent:"flex\n')
    if idx < 0:
        print("Can't find broken line")
        import sys; sys.exit(1)
    end_idx = content.find('\n        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr"', idx)
    if end_idx < 0:
        print("Can't find end of broken section")
        import sys; sys.exit(1)
    broken_actual = content[idx:end_idx+len('\n        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>')]
    print(f"Actual broken: {repr(broken_actual[:200])}")
    import sys; sys.exit(1)
else:
    content = content.replace(BROKEN, FIXED, 1)
    with open(FILE, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Fixed! New file: {len(content)} chars")
