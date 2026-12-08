from pathlib import Path

path = Path(r"frontend/src/modules/discovery/pages/DiscoveryPage.tsx")
s = path.read_text(encoding="utf-8")


def must_replace(old: str, new: str) -> None:
    global s
    if old not in s:
        raise SystemExit(f"Pattern not found:\n{old[:200]}")
    s = s.replace(old, new, 1)


must_replace(
'''  const [showResearchInfo, setShowResearchInfo] = useState(false);
  const [showMetricInfo, setShowMetricInfo] = useState(false);
  const [showInsightForm, setShowInsightForm] = useState(false);
''',
'''  const [showResearchInfo, setShowResearchInfo] = useState(false);
  const [showMetricInfo, setShowMetricInfo] = useState(false);
  const [viewingMetricId, setViewingMetricId] = useState<string|null>(null);
  const [metricNavIndex, setMetricNavIndex] = useState(0);
  const [showInsightForm, setShowInsightForm] = useState(false);
''',
)

must_replace(
'''    setViewingResearchId(null);
    setViewingInsightId(null);
    setViewingSolutionId(null);
    setResearchNavIndex(0);
    setInsightNavIndex(0);
    setSolutionNavIndex(0);
''',
'''    setViewingResearchId(null);
    setViewingInsightId(null);
    setViewingMetricId(null);
    setViewingSolutionId(null);
    setResearchNavIndex(0);
    setInsightNavIndex(0);
    setMetricNavIndex(0);
    setSolutionNavIndex(0);
''',
)

must_replace(
'''  const activeSolutionLinkedRisks = activeSolutionItem?.linked_risks ?? [];

  const researchInfoText = t("discovery.learn_research_info_body");
''',
'''  const activeSolutionLinkedRisks = activeSolutionItem?.linked_risks ?? [];
  const metricActiveId = viewingMetricId || editingMetricId;
  const activeMetricItem = metricActiveId
    ? metricItems.find(item => item.id === metricActiveId) ?? null
    : null;
  const activeMetricIndex = metricActiveId ? metricItems.findIndex(item => item.id === metricActiveId) : -1;
  const safeMetricNavIndex = metricItems.length ? Math.min(metricNavIndex, metricItems.length - 1) : 0;
  const metricPaginationLabel = metricItems.length ? `${safeMetricNavIndex + 1}/${metricItems.length}` : undefined;
  const hasMetricPrev = metricActiveId && activeMetricIndex >= 0 ? activeMetricIndex > 0 : safeMetricNavIndex > 0;
  const hasMetricNext = metricActiveId && activeMetricIndex >= 0 ? activeMetricIndex < metricItems.length - 1 : metricItems.length > 0 && safeMetricNavIndex < metricItems.length - 1;
  const loadedMetricForm = activeMetricItem ? {
    metric: activeMetricItem.metric || activeMetricItem.metric_name || "",
    metric_type: (activeMetricItem as unknown as { metric_type?:string }).metric_type || "outcome",
    status: activeMetricItem.status || "draft",
    baseline: (activeMetricItem as unknown as { baseline?:string }).baseline || "",
    target: (activeMetricItem as unknown as { target?:string }).target || "",
    data_source: (activeMetricItem as unknown as { data_source?:string }).data_source || "",
    measurement_frequency: (activeMetricItem as unknown as { measurement_frequency?:string }).measurement_frequency || "",
    responsible: (activeMetricItem as unknown as { responsible?:string }).responsible || "",
  } : EMPTY_METRIC_FORM;
  const metricDirty = !!viewingMetricId && JSON.stringify(metricForm) !== JSON.stringify(loadedMetricForm);

  const researchInfoText = t("discovery.learn_research_info_body");
''',
)

must_replace(
'''  const startEditMetric = (item:DiscoveryItem)=>{
    setEditingMetricId(item.id);
    setMetricForm({
''',
'''  const startEditMetric = (item:DiscoveryItem)=>{
    setEditingMetricId(item.id);
    setViewingMetricId(item.id);
    setMetricForm({
''',
)

must_replace(
'''  const saveMetric = async()=>{
    if(!editingMetricId || !metricForm.metric.trim()) return;
    try{
      await apiPatch(`/discovery/success-metrics/${editingMetricId}`, {
''',
'''  const saveMetric = async()=>{
    const targetMetricId = editingMetricId || viewingMetricId;
    if(!targetMetricId || !metricForm.metric.trim()) return;
    try{
      await apiPatch(`/discovery/success-metrics/${targetMetricId}`, {
''',
)

must_replace(
'''      setEditingMetricId(null);
      setMetricForm(EMPTY_METRIC_FORM);
      await reloadDiscoverData();
''',
'''      setEditingMetricId(null);
      await reloadDiscoverData();
''',
)

must_replace(
'''  const deleteMetric = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/success-metrics/${item.id}`);
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };
''',
'''  const deleteMetric = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/success-metrics/${item.id}`);
      if(editingMetricId === item.id || viewingMetricId === item.id){
        setEditingMetricId(null);
        setViewingMetricId(null);
        setMetricForm(EMPTY_METRIC_FORM);
      }
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };
''',
)

must_replace(
'''                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.metrics_eyebrow")}</div>
                      <button
                        type="button"
                        onClick={()=>setShowMetricInfo(v=>!v)}
                        title={t("discovery.validate_metrics_info_title")}
                        style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                      >i</button>
                    </div>
                  </div>
''',
'''                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.metrics_eyebrow")}</div>
                      <button
                        type="button"
                        onClick={()=>setShowMetricInfo(v=>!v)}
                        title={t("discovery.validate_metrics_info_title")}
                        style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                      >i</button>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                      {metricItems.length > 1 && (
                        <ItemNavigator
                          currentIndex={metricActiveId && activeMetricIndex >= 0 ? activeMetricIndex : safeMetricNavIndex}
                          total={metricItems.length}
                          canPrev={hasMetricPrev}
                          canNext={hasMetricNext}
                          prevLabel={t("backlog.btn_prev")}
                          nextLabel={t("backlog.btn_next")}
                          onPrev={()=>{
                            if (metricActiveId && activeMetricIndex > 0) {
                              const target = metricItems[activeMetricIndex - 1];
                              if (!target) return;
                              setViewingMetricId(target.id);
                              setEditingMetricId(null);
                              setMetricNavIndex(activeMetricIndex - 1);
                              setMetricForm({
                                metric: target.metric || target.metric_name || "",
                                metric_type: (target as unknown as { metric_type?:string }).metric_type || "outcome",
                                status: target.status || "draft",
                                baseline: (target as unknown as { baseline?:string }).baseline || "",
                                target: (target as unknown as { target?:string }).target || "",
                                data_source: (target as unknown as { data_source?:string }).data_source || "",
                                measurement_frequency: (target as unknown as { measurement_frequency?:string }).measurement_frequency || "",
                                responsible: (target as unknown as { responsible?:string }).responsible || "",
                              });
                              return;
                            }
                            if (!hasMetricPrev) return;
                            setMetricNavIndex(index => Math.max(0, index - 1));
                          }}
                          onNext={()=>{
                            if (metricActiveId && activeMetricIndex >= 0 && activeMetricIndex < metricItems.length - 1) {
                              const target = metricItems[activeMetricIndex + 1];
                              if (!target) return;
                              setViewingMetricId(target.id);
                              setEditingMetricId(null);
                              setMetricNavIndex(activeMetricIndex + 1);
                              setMetricForm({
                                metric: target.metric || target.metric_name || "",
                                metric_type: (target as unknown as { metric_type?:string }).metric_type || "outcome",
                                status: target.status || "draft",
                                baseline: (target as unknown as { baseline?:string }).baseline || "",
                                target: (target as unknown as { target?:string }).target || "",
                                data_source: (target as unknown as { data_source?:string }).data_source || "",
                                measurement_frequency: (target as unknown as { measurement_frequency?:string }).measurement_frequency || "",
                                responsible: (target as unknown as { responsible?:string }).responsible || "",
                              });
                              return;
                            }
                            if (!hasMetricNext) return;
                            setMetricNavIndex(index => Math.min(metricItems.length - 1, index + 1));
                          }}
                        />
                      )}
                      {(editingMetricId || viewingMetricId) && (
                        <button
                          className="btn-icon"
                          style={{ fontSize:8, padding:"3px 8px" }}
                          onClick={()=>{
                            setEditingMetricId(null);
                            setViewingMetricId(null);
                            setMetricForm(EMPTY_METRIC_FORM);
                          }}
                        >
                          {t("discovery.btn_close")}
                        </button>
                      )}
                    </div>
                  </div>
''',
)

must_replace(
'''                  <DataList items={metricItems} emptyMessage={t("discovery.metrics_empty")} onEdit={startEditMetric} onDelete={deleteMetric} />
''',
'''                  <DataList
                    items={metricItems}
                    emptyMessage={t("discovery.metrics_empty")}
                    onEdit={startEditMetric}
                    onDelete={deleteMetric}
                    onView={(item)=>{
                      if (editingMetricId === item.id) return;
                      const nextViewingId = viewingMetricId === item.id ? null : item.id;
                      const nextIndex = metricItems.findIndex(metric => metric.id === item.id);
                      if (nextIndex >= 0) setMetricNavIndex(nextIndex);
                      setViewingMetricId(nextViewingId);
                      setEditingMetricId(null);
                      if (nextViewingId) {
                        setMetricForm({
                          metric: item.metric || item.metric_name || "",
                          metric_type: (item as unknown as { metric_type?:string }).metric_type || "outcome",
                          status: item.status || "draft",
                          baseline: (item as unknown as { baseline?:string }).baseline || "",
                          target: (item as unknown as { target?:string }).target || "",
                          data_source: (item as unknown as { data_source?:string }).data_source || "",
                          measurement_frequency: (item as unknown as { measurement_frequency?:string }).measurement_frequency || "",
                          responsible: (item as unknown as { responsible?:string }).responsible || "",
                        });
                      } else {
                        setMetricForm(EMPTY_METRIC_FORM);
                      }
                    }}
                    activeItemId={metricActiveId}
                    activeLabel={editingMetricId
                      ? t("discovery.metric_active_item_label", { defaultValue:"ACTIVE METRIC" })
                      : t("discovery.metric_viewing_item_label", { defaultValue:"VIEWING METRIC" })
                    }
                    paginationLabel={metricPaginationLabel}
                    showOnlyActiveItem={!!metricActiveId}
                    maxVisibleItems={3}
                  />
''',
)

must_replace(
'''                  <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
                    <button className="btn-save" onClick={editingMetricId ? saveMetric : createMetric}>{editingMetricId ? t("discovery.metric_btn_update", { defaultValue:"ATUALIZAR MÉTRICA" }) : t("discovery.metric_btn_add", { defaultValue:"ADICIONAR MÉTRICA" })}</button>
                  </div>
''',
'''                  <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
                    <button
                      className="btn-save"
                      onClick={viewingMetricId && !editingMetricId ? saveMetric : (editingMetricId ? saveMetric : createMetric)}
                      disabled={viewingMetricId && !editingMetricId ? !metricDirty : false}
                    >
                      {viewingMetricId && !editingMetricId
                        ? t("discovery.btn_save")
                        : (editingMetricId
                          ? t("discovery.metric_btn_update", { defaultValue:"ATUALIZAR MÉTRICA" })
                          : t("discovery.metric_btn_add", { defaultValue:"ADICIONAR MÉTRICA" }))}
                    </button>
                  </div>
''',
)

path.write_text(s, encoding="utf-8")
print("OK")
