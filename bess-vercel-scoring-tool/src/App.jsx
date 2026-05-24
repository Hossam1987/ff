
import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";

const DEFAULT_PROJECT = {"targetMWhPOI": 225, "batteryLimitMWhBOL": 225, "pcsMW": 56.25, "durationHours": 4, "poi": "33 kV MV switchgear / RES plant MV system", "application": "Off-grid green ammonia renewable smoothing and process reliability", "ambientC": 50, "soh20": 0.7604, "rte20": 0.822098, "dodDefault": 1.0, "dodConservative": 0.9};
const DEFAULT_GATES = ["Meets 225 MWh BOL battery basis", "Meets 56.25 MW PCS at project ambient", "Supports 4-hour duration", "POI is 33 kV MV switchgear", "Suitable for off-grid operation", "Works at 50°C site ambient", "Provides 20-year SOH table", "Provides RTE at MV POI", "Full fire-safety package", "50 Hz project compatibility confirmed", "Battery / PCS / MV transformer limits defined", "Warranty aligned with project duty"];
const DEFAULT_CATEGORIES = [{"id": "bod", "category": "BOD compliance", "weight": 6, "check": "225 MWh BOL, 56.25 MW PCS, 4h duration, 33 kV POI, 50 Hz compatibility", "acceptance": "Must match project BOD exactly."}, {"id": "soh", "category": "SOH degradation / cycle life", "weight": 10, "check": "Annual SOH table, cycle life, calendar degradation, capacity retention, throughput", "acceptance": "Must prove Year-20 usable MWh at POI."}, {"id": "eol", "category": "EOL capacity / oversizing strategy", "weight": 8, "check": "Day-one oversizing, augmentation strategy, final Year-20 delivered MWh", "acceptance": "Must deliver target after SOH, DoD and RTE losses."}, {"id": "warranty", "category": "Warranty strength", "weight": 8, "check": "Years, throughput limit, exclusions, performance guarantee, remedies", "acceptance": "Must cover actual duty profile, high ambient and off-grid operation."}, {"id": "rte", "category": "Efficiency / RTE at MV POI", "weight": 8, "check": "RTE at rated/part load, PCS losses, transformer losses, aux losses, cable losses", "acceptance": "Use RTE at 33 kV MV POI, not cell-only or inverter-only RTE."}, {"id": "battery", "category": "Battery container technical quality", "weight": 6, "check": "Cell chemistry, Ah, MWh/container, DC voltage, BMS, aux consumption", "acceptance": "Must be compatible with 1500 VDC class PCS and project C-rate."}, {"id": "cooling", "category": "Cooling / thermal management", "weight": 6, "check": "Liquid vs air cooling, derating, cell ΔT, HVAC redundancy, 50°C ambient", "acceptance": "Liquid cooling preferred for high-ambient desert conditions."}, {"id": "safety", "category": "Safety design", "weight": 7, "check": "Fire detection, suppression, gas detection, propagation mitigation, LFP chemistry", "acceptance": "UL 9540A / IEC / NFPA evidence preferred."}, {"id": "pcs", "category": "PCS compatibility and performance", "weight": 7, "check": "DC voltage window, current limits, derating, overload, reactive power, harmonics", "acceptance": "Must meet 56.25 MW at project ambient."}, {"id": "mvtx", "category": "MV transformer and MV skid design", "weight": 6, "check": "Transformer rating, cooling, impedance, losses, oil containment, skid integration", "acceptance": "Must define whether transformer is included or EPC-supplied."}, {"id": "mvsw", "category": "MV switchgear / RMU / collector design", "weight": 5, "check": "33 kV collector, ring/radial topology, RMU, relay protection, arc rating", "acceptance": "Must terminate at 33 kV MV POI switchgear."}, {"id": "offgrid", "category": "Off-grid dynamic performance", "weight": 5, "check": "Grid-forming, weak-grid, frequency support, voltage support, black-start option", "acceptance": "Critical for green-ammonia off-grid plant."}, {"id": "ems", "category": "Controls / EMS / SCADA", "weight": 5, "check": "EMS, BMS, PPC, IEC 61850, Modbus TCP, SOC control, renewable smoothing", "acceptance": "Must integrate with wind, PV, electrolyzer and ammonia plant systems."}, {"id": "availability", "category": "Availability / redundancy", "weight": 4, "check": "N, N+1, N-1, PCS failure, transformer failure, MV feeder isolation", "acceptance": "Architecture should isolate failures without total plant loss."}, {"id": "environment", "category": "Environmental robustness", "weight": 4, "check": "Sand, dust, humidity, corrosion, pollution, IP/NEMA, filters", "acceptance": "Must suit desert/coastal high-pollution site."}, {"id": "om", "category": "Maintainability / O&M", "weight": 3, "check": "Spares, access clearance, replacement time, local service, remote diagnostics", "acceptance": "Must support 20-year operation."}, {"id": "footprint", "category": "Footprint / logistics / civil works", "weight": 3, "check": "Container count, skid count, foundation, crane access, fire spacing, trenching", "acceptance": "High-density systems score higher if safety is acceptable."}, {"id": "bankability", "category": "Bankability / references / OEM strength", "weight": 3, "check": "Utility references, financial strength, production capacity, lender acceptance", "acceptance": "Required for EPC and financing confidence."}, {"id": "commercial", "category": "Commercial optimization / LCOE impact", "weight": 4, "check": "CAPEX, OPEX, losses, augmentation CAPEX, degradation reserve, spares", "acceptance": "Optimize lifetime cost per delivered MWh at MV POI."}];
const DEFAULT_OEMS = [{"name": "CATL Base + SMA MVPS", "type": "Split DC battery + centralized PCS/MVPS", "containerMWh": 5.015, "bodUnits": 45, "oversize100": 72, "oversize90": 80, "pcs": "8 × SMA MVPS 9200", "mv": "16 × MV transformers; 33 kV collector required"}, {"name": "CATL TENER + SMA MVPS", "type": "High-density split DC battery + centralized PCS/MVPS", "containerMWh": 6.25, "bodUnits": 36, "oversize100": 58, "oversize90": 64, "pcs": "8 × SMA MVPS 9200", "mv": "16 × MV transformers; 33 kV collector required"}, {"name": "Trina Elementa 2 + PE/SMA", "type": "Split DC battery + distributed or centralized PCS", "containerMWh": 5.015, "bodUnits": 45, "oversize100": 72, "oversize90": 80, "pcs": "SMA MVPS or distributed PE PCSK", "mv": "MV transformer skids + RMU/ring collector required"}, {"name": "HiTHIUM 6.25 MWh + PE", "type": "High-density split DC battery + distributed PCS", "containerMWh": 6.25, "bodUnits": 36, "oversize100": 58, "oversize90": 64, "pcs": "Distributed PE PCSK branches", "mv": "Local MV transformer skids + ring bus recommended"}, {"name": "BYD MC Cube-T + PE/SMA", "type": "High-density battery container + external PCS", "containerMWh": 6.432, "bodUnits": 35, "oversize100": 56, "oversize90": 63, "pcs": "PE or SMA architecture", "mv": "MV transformer skid and collector required"}, {"name": "SolBank 3.0 + PE/SMA", "type": "5 MWh-class battery container + external PCS", "containerMWh": 5.016, "bodUnits": 45, "oversize100": 72, "oversize90": 80, "pcs": "PE or SMA architecture", "mv": "MV transformer skid and collector required"}, {"name": "Sungrow PowerTitan 2.0", "type": "Integrated AC block system", "containerMWh": 5.015, "bodUnits": 45, "oversize100": 72, "oversize90": 80, "pcs": "Integrated LV PCS per block", "mv": "External 690 V / 33 kV transformer stations + MV collector"}, {"name": "Sungrow PowerTitan 3.0", "type": "High-density integrated AC block system", "containerMWh": 6.9, "bodUnits": 33, "oversize100": 53, "oversize90": 58, "pcs": "Integrated PCS per block", "mv": "Vendor/EPC MV transformer blocks + MV collector"}, {"name": "Tesla Megapack 4h", "type": "Fully integrated AC BESS unit", "containerMWh": 3.916, "bodUnits": 58, "oversize100": 92, "oversize90": 103, "pcs": "Integrated inverter", "mv": "External LV/MV transformer stations + MV collector"}, {"name": "Huawei Smart String ESS", "type": "Smart-string semi-integrated ESS", "containerMWh": 4.472, "bodUnits": 51, "oversize100": 81, "oversize90": 90, "pcs": "Integrated smart-string PCS / paired system", "mv": "External transformer station and 33 kV collector required"}];

function makeInitialScores(oems, categories) {
  const scores = {};
  oems.forEach((o) => {
    scores[o.name] = {};
    categories.forEach((c) => (scores[o.name][c.id] = ""));
    scores[o.name].notes = "";
    scores[o.name].gateStatus = "Review";
  });
  return scores;
}

function safeLoad(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function round(n, d = 2) {
  const x = Number(n);
  return Number.isFinite(x) ? x.toFixed(d) : "";
}

function csvEscape(value) {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function App() {
  const [project, setProject] = useState(() => safeLoad("bess_project", DEFAULT_PROJECT));
  const [categories, setCategories] = useState(() => safeLoad("bess_categories", DEFAULT_CATEGORIES));
  const [oems, setOems] = useState(() => safeLoad("bess_oems", DEFAULT_OEMS));
  const [scores, setScores] = useState(() => safeLoad("bess_scores", makeInitialScores(DEFAULT_OEMS, DEFAULT_CATEGORIES)));
  const [activeTab, setActiveTab] = useState("score");

  useEffect(() => localStorage.setItem("bess_project", JSON.stringify(project)), [project]);
  useEffect(() => localStorage.setItem("bess_categories", JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem("bess_oems", JSON.stringify(oems)), [oems]);
  useEffect(() => localStorage.setItem("bess_scores", JSON.stringify(scores)), [scores]);

  const totalWeight = useMemo(() => categories.reduce((a, c) => a + Number(c.weight || 0), 0), [categories]);

  const ranked = useMemo(() => {
    return oems
      .map((o) => {
        const raw = scores[o.name] || {};
        const weighted = categories.reduce((sum, c) => {
          const v = parseFloat(raw[c.id]);
          if (!Number.isFinite(v)) return sum;
          return sum + (Math.max(0, Math.min(5, v)) / 5) * Number(c.weight || 0);
        }, 0);
        const filled = categories.filter((c) => raw[c.id] !== "" && raw[c.id] !== undefined).length;
        return { ...o, weighted, filled, percent: totalWeight ? (weighted / totalWeight) * 100 : 0, gateStatus: raw.gateStatus || "Review" };
      })
      .sort((a, b) => b.weighted - a.weighted);
  }, [oems, categories, scores, totalWeight]);

  const required100 = project.targetMWhPOI / (project.soh20 * project.rte20 * project.dodDefault);
  const required90 = project.targetMWhPOI / (project.soh20 * project.rte20 * project.dodConservative);

  function updateScore(oemName, catId, value) {
    setScores((prev) => ({ ...prev, [oemName]: { ...(prev[oemName] || {}), [catId]: value } }));
  }

  function updateOem(index, key, value) {
    setOems((prev) => prev.map((o, i) => (i === index ? { ...o, [key]: value } : o)));
  }

  function addOem() {
    const name = `New OEM ${oems.length + 1}`;
    const newOem = { name, type: "Custom", containerMWh: 5, bodUnits: 0, oversize100: 0, oversize90: 0, pcs: "", mv: "" };
    setOems((prev) => [...prev, newOem]);
    setScores((prev) => ({ ...prev, [name]: { ...Object.fromEntries(categories.map((c) => [c.id, ""])), notes: "", gateStatus: "Review" } }));
  }

  function removeOem(name) {
    setOems((prev) => prev.filter((o) => o.name !== name));
    setScores((prev) => {
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
  }

  function addCategory() {
    const id = `custom_${Date.now()}`;
    const next = { id, category: "New category", weight: 1, check: "", acceptance: "" };
    setCategories((prev) => [...prev, next]);
    setScores((prev) => {
      const copy = { ...prev };
      Object.keys(copy).forEach((k) => (copy[k][id] = ""));
      return copy;
    });
  }

  function exportCSV() {
    const header = ["Rank", "OEM", "Architecture", "Gate Status", "Weighted Score", "Score %", "Container MWh", "BOD Units", "Oversize 100% DoD", "Oversize 90% DoD", "PCS", "MV / Switchgear", ...categories.map((c) => c.category), "Notes"];
    const rows = ranked.map((o, i) => {
      const raw = scores[o.name] || {};
      return [
        i + 1,
        o.name,
        o.type,
        raw.gateStatus || "Review",
        round(o.weighted, 2),
        round(o.percent, 1),
        o.containerMWh,
        o.bodUnits,
        o.oversize100,
        o.oversize90,
        o.pcs,
        o.mv,
        ...categories.map((c) => raw[c.id] ?? ""),
        raw.notes || "",
      ];
    });
    const csv = [header, ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");
    downloadBlob(csv, "bess_scoring_results.csv", "text/csv");
  }

  function exportJSON() {
    downloadBlob(JSON.stringify({ project, gates: DEFAULT_GATES, categories, oems, scores, ranked }, null, 2), "bess_scoring_tool_data.json", "application/json");
  }

  function resetAll() {
    if (!confirm("Reset all data and scores to the default project basis?")) return;
    localStorage.clear();
    setProject(DEFAULT_PROJECT);
    setCategories(DEFAULT_CATEGORIES);
    setOems(DEFAULT_OEMS);
    setScores(makeInitialScores(DEFAULT_OEMS, DEFAULT_CATEGORIES));
  }

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">BESS OEM & Utility System Selection Tool</p>
          <h1>Technical Scoring Matrix for Off-Grid 225 MWh BESS</h1>
          <p className="sub">
            Compare total integrator AC-block systems, split DC battery + PCS/MVPS systems, and distributed clustered MV-ring systems using BOD, SOH, RTE, EOL, PCS, MV transformer and utility interface criteria.
          </p>
        </div>
        <div className="heroCard">
          <strong>Project BOD</strong>
          <span>{project.batteryLimitMWhBOL} MWh BOL</span>
          <span>{project.pcsMW} MW PCS</span>
          <span>{project.durationHours}h @ {project.poi}</span>
        </div>
      </header>

      <nav className="tabs">
        {[
          ["score", "Scoring Sheet"],
          ["rank", "Ranking"],
          ["project", "BOD & Sizing"],
          ["gates", "Pass/Fail Gates"],
          ["categories", "Criteria"],
          ["oems", "Configuration Models"],
        ].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} className={activeTab === id ? "active" : ""}>{label}</button>
        ))}
      </nav>

      {activeTab === "score" && (
        <section className="panel wide">
          <div className="panelHeader">
            <h2>Final Technical Scoring Sheet</h2>
            <div className="actions">
              <button onClick={exportCSV}>Export CSV</button>
              <button onClick={exportJSON}>Export JSON</button>
              <button onClick={() => window.print()}>Print / Save PDF</button>
              <button className="danger" onClick={resetAll}>Reset</button>
            </div>
          </div>
          <p className="hint">Enter raw scores from 0 to 5. Weighted scores are calculated automatically using the 100-point matrix.</p>
          <div className="tableWrap">
            <table className="scoreTable">
              <thead>
                <tr>
                  <th className="sticky left">Category</th>
                  <th>Weight</th>
                  {oems.map((o) => <th key={o.name}>{o.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td className="sticky left cat">
                      <strong>{c.category}</strong>
                      <small>{c.check}</small>
                    </td>
                    <td className="weight">{c.weight}</td>
                    {oems.map((o) => {
                      const value = scores[o.name]?.[c.id] ?? "";
                      const weighted = value === "" ? "" : (Math.max(0, Math.min(5, Number(value))) / 5) * Number(c.weight || 0);
                      return (
                        <td key={o.name + c.id}>
                          <input className="scoreInput" type="number" min="0" max="5" step="0.5" value={value} onChange={(e) => updateScore(o.name, c.id, e.target.value)} />
                          <div className="mini">{weighted === "" ? "—" : `${round(weighted, 2)} pts`}</div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="totalRow">
                  <td className="sticky left"><strong>Total</strong></td>
                  <td><strong>{totalWeight}</strong></td>
                  {oems.map((o) => {
                    const r = ranked.find((x) => x.name === o.name);
                    return (
                      <td key={o.name}>
                        <strong>{round(r?.weighted || 0, 2)} / {totalWeight}</strong>
                        <div className="mini">{round(r?.percent || 0, 1)}%</div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="sticky left"><strong>Gate status</strong></td>
                  <td></td>
                  {oems.map((o) => (
                    <td key={o.name}>
                      <select value={scores[o.name]?.gateStatus || "Review"} onChange={(e) => updateScore(o.name, "gateStatus", e.target.value)}>
                        <option>Pass</option>
                        <option>Review</option>
                        <option>Conditional</option>
                        <option>Fail</option>
                      </select>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left"><strong>Notes</strong></td>
                  <td></td>
                  {oems.map((o) => (
                    <td key={o.name}>
                      <textarea placeholder="Bid notes / concerns / clarifications" value={scores[o.name]?.notes || ""} onChange={(e) => updateScore(o.name, "notes", e.target.value)} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "rank" && (
        <section className="panel">
          <h2>Automatic Ranking</h2>
          <div className="cards">
            {ranked.map((o, i) => (
              <div className="rankCard" key={o.name}>
                <div className="rankBadge">#{i + 1}</div>
                <h3>{o.name}</h3>
                <p>{o.type}</p>
                <div className="bar"><span style={{ width: `${Math.min(100, o.percent)}%` }} /></div>
                <strong>{round(o.weighted, 2)} / {totalWeight} points ({round(o.percent, 1)}%)</strong>
                <ul>
                  <li>Gate: {o.gateStatus}</li>
                  <li>BOD units: {o.bodUnits}</li>
                  <li>20-year oversize: {o.oversize100} units @100% DoD / {o.oversize90} units @90% DoD</li>
                  <li>PCS: {o.pcs}</li>
                  <li>MV: {o.mv}</li>
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "project" && (
        <section className="grid2">
          <div className="panel">
            <h2>Project BOD Inputs</h2>
            {Object.entries({
              targetMWhPOI: "Target delivered energy at POI (MWh)",
              batteryLimitMWhBOL: "Battery limit BOL (MWh)",
              pcsMW: "PCS power basis (MW)",
              durationHours: "Duration (h)",
              ambientC: "Design ambient (°C)",
              soh20: "Year-20 SOH",
              rte20: "Year-20 RTE at MV POI",
              dodDefault: "Default DoD",
              dodConservative: "Conservative DoD",
            }).map(([key, label]) => (
              <label className="field" key={key}>
                <span>{label}</span>
                <input value={project[key]} onChange={(e) => setProject((p) => ({ ...p, [key]: Number.isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value) }))} />
              </label>
            ))}
            <label className="field">
              <span>POI</span>
              <input value={project.poi} onChange={(e) => setProject((p) => ({ ...p, poi: e.target.value }))} />
            </label>
            <label className="field">
              <span>Application</span>
              <input value={project.application} onChange={(e) => setProject((p) => ({ ...p, application: e.target.value }))} />
            </label>
          </div>
          <div className="panel">
            <h2>Sizing Equations</h2>
            <div className="formula">E<sub>POI,Y20</sub> = E<sub>DC,BOL</sub> × SOH<sub>20</sub> × DoD × RTE<sub>MV,Y20</sub></div>
            <div className="formula">E<sub>DC,BOL,required</sub> = E<sub>POI,target</sub> / (SOH<sub>20</sub> × DoD × RTE<sub>MV,Y20</sub>)</div>
            <div className="result"><span>Required DC BOL @100% DoD</span><strong>{round(required100, 2)} MWh</strong></div>
            <div className="result"><span>Required DC BOL @90% DoD</span><strong>{round(required90, 2)} MWh</strong></div>
            <div className="result"><span>PCS high-temp check</span><strong>N × P<sub>derated</sub> ≥ {project.pcsMW} MW</strong></div>
            <div className="result"><span>Transformer loading</span><strong>P / N<sub>transformers</sub> ≤ transformer rating</strong></div>
          </div>
        </section>
      )}

      {activeTab === "gates" && (
        <section className="panel">
          <h2>Mandatory Pass/Fail Gates</h2>
          <div className="gateGrid">
            {DEFAULT_GATES.map((g, i) => (
              <div className="gate" key={g}><strong>G{i + 1}</strong><span>{g}</span></div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "categories" && (
        <section className="panel wide">
          <div className="panelHeader"><h2>Scoring Criteria</h2><button onClick={addCategory}>Add criterion</button></div>
          <div className="tableWrap">
            <table>
              <thead><tr><th>Category</th><th>Weight</th><th>What to check</th><th>Acceptance basis</th></tr></thead>
              <tbody>
                {categories.map((c, i) => (
                  <tr key={c.id}>
                    <td><input value={c.category} onChange={(e) => setCategories((prev) => prev.map((x, idx) => (idx === i ? { ...x, category: e.target.value } : x)))} /></td>
                    <td><input type="number" value={c.weight} onChange={(e) => setCategories((prev) => prev.map((x, idx) => (idx === i ? { ...x, weight: Number(e.target.value) } : x)))} /></td>
                    <td><textarea value={c.check} onChange={(e) => setCategories((prev) => prev.map((x, idx) => (idx === i ? { ...x, check: e.target.value } : x)))} /></td>
                    <td><textarea value={c.acceptance} onChange={(e) => setCategories((prev) => prev.map((x, idx) => (idx === i ? { ...x, acceptance: e.target.value } : x)))} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "oems" && (
        <section className="panel wide">
          <div className="panelHeader"><h2>Configuration Models</h2><button onClick={addOem}>Add OEM / case</button></div>
          <div className="tableWrap">
            <table>
              <thead><tr><th>OEM / Case</th><th>Architecture</th><th>MWh / unit</th><th>BOD units</th><th>Oversize 100% DoD</th><th>Oversize 90% DoD</th><th>PCS</th><th>MV / Switchgear</th><th></th></tr></thead>
              <tbody>
                {oems.map((o, i) => (
                  <tr key={o.name}>
                    <td><input value={o.name} onChange={(e) => updateOem(i, "name", e.target.value)} /></td>
                    <td><textarea value={o.type} onChange={(e) => updateOem(i, "type", e.target.value)} /></td>
                    <td><input type="number" step="0.001" value={o.containerMWh} onChange={(e) => updateOem(i, "containerMWh", Number(e.target.value))} /></td>
                    <td><input type="number" value={o.bodUnits} onChange={(e) => updateOem(i, "bodUnits", Number(e.target.value))} /></td>
                    <td><input type="number" value={o.oversize100} onChange={(e) => updateOem(i, "oversize100", Number(e.target.value))} /></td>
                    <td><input type="number" value={o.oversize90} onChange={(e) => updateOem(i, "oversize90", Number(e.target.value))} /></td>
                    <td><textarea value={o.pcs} onChange={(e) => updateOem(i, "pcs", e.target.value)} /></td>
                    <td><textarea value={o.mv} onChange={(e) => updateOem(i, "mv", e.target.value)} /></td>
                    <td><button className="danger" onClick={() => removeOem(o.name)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <footer>
        <strong>Basis:</strong> 225 MWh BOL, 0.25C / 56.25 MW PCS, 4h duration, 33 kV MV switchgear POI, off-grid green-ammonia application.
        Final bid scoring should use OEM-certified datasheets, warranties, degradation curves, RTE guarantees at 33 kV MV POI, thermal derating curves, and project-specific studies.
      </footer>
    </div>
  );
}
