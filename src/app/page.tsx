"use client";

import { FormEvent, useMemo, useState, useEffect } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  ReferenceLine,
  ZAxis,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ReportPayload } from "@/lib/types";

interface FormState {
  primaryCompany: string;
  competitors: string[];
}

const defaultForm: FormState = {
  primaryCompany: "",
  competitors: ["", "", "", ""],
};

// Chart Colors
const CHART_COLORS = {
  primary: "#38BDF8",
  competitor1: "#818CF8",
  competitor2: "#FBBF24",
  competitor3: "#34D399",
  competitor4: "#FB7185",
  grid: "rgba(56, 189, 248, 0.05)",
  text: "#8B949E",
};

const companyColors = [
  CHART_COLORS.primary,
  CHART_COLORS.competitor1,
  CHART_COLORS.competitor2,
  CHART_COLORS.competitor3,
  CHART_COLORS.competitor4,
];

function fmt(value: number | undefined): string {
  if (value === undefined || Number.isNaN(value)) {
    return "n/a";
  }
  return new Intl.NumberFormat().format(Math.round(value));
}

function fmtCompact(value: number): string {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

const getScoreColor = (score: number) => {
  if (score >= 70) return "var(--emerald)";
  if (score >= 40) return "var(--amber)";
  return "var(--rose)";
};

export default function HomePage(): React.JSX.Element {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [report, setReport] = useState<ReportPayload | null>(null);
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStatusIndex, setLoadingStatusIndex] = useState(0);

  const [emailInput, setEmailInput] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const loadingStatuses = [
    "Discovering channel endpoints...",
    "Extracting video metadata...",
    "Running gap analysis matrix...",
    "Compiling intelligence report...",
  ];

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingStatusIndex((prev) => (prev + 1) % loadingStatuses.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading, loadingStatuses.length]);

  const scoreData = useMemo(
    () =>
      report?.scores.map((score, index) => ({
        company: score.company,
        score: score.score,
        fill: companyColors[index % companyColors.length],
      })) ?? [],
    [report]
  );

  const engagementData = useMemo(
    () =>
      report?.analysis.map((analysis, index) => ({
        company: analysis.company,
        avgViews: Math.round(analysis.avgViews),
        engagementRate: Number(analysis.engagementRate.toFixed(2)),
        uploadsPerWeek: Number(analysis.uploadsPerWeek.toFixed(2)),
        avgLikes: Math.round(analysis.avgLikes),
        avgComments: Math.round(analysis.avgComments),
        fill: companyColors[index % companyColors.length],
      })) ?? [],
    [report]
  );

  const engagementMedians = useMemo(() => {
    if (!report?.analysis.length) {
      return { avgViews: 0, engagementRate: 0 };
    }

    const values = report.analysis;
    const sortedViews = values
      .map((analysis) => analysis.avgViews)
      .sort((left, right) => left - right);
    const sortedEngagement = values
      .map((analysis) => analysis.engagementRate)
      .sort((left, right) => left - right);
    const midpoint = Math.floor(values.length / 2);

    return {
      avgViews: sortedViews[midpoint] ?? 0,
      engagementRate: sortedEngagement[midpoint] ?? 0,
    };
  }, [report]);

  const radarData = useMemo(() => {
    if (!report?.scores.length) {
      return [];
    }

    const leader = report.scores[0];
    if (!leader) return [];

    return [
      { metric: "Subscribers", value: Math.round(leader.normalized.subscribers * 100) },
      { metric: "Views", value: Math.round(leader.normalized.avgViews * 100) },
      { metric: "Engagement", value: Math.round(leader.normalized.engagementRate * 100) },
      { metric: "Frequency", value: Math.round(leader.normalized.postingFrequency * 100) },
      { metric: "Consistency", value: Math.round(leader.normalized.consistency * 100) },
      { metric: "Diversity", value: Math.round(leader.normalized.contentDiversity * 100) },
    ];
  }, [report]);

  const chartAxisStyle = {
    stroke: CHART_COLORS.text,
    fontSize: 12,
    fontFamily: "var(--font-mono)",
  };

  const chartTooltipStyle = {
    background: "var(--bg-elevated)",
    border: "1px solid var(--border-medium)",
    borderRadius: 8,
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  };

  const cleanCompetitors = form.competitors
    .map((name) => name.trim())
    .filter(Boolean);

  async function onAnalyze(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError(null);
    setReport(null);

    const primary = form.primaryCompany.trim();
    const competitors = cleanCompetitors;

    if (!primary) {
      setError("Primary company is required.");
      return;
    }

    if (competitors.length > 4) {
      setError("Maximum 4 competitors allowed.");
      return;
    }

    const duplicateCheck = [primary, ...competitors].map((item) =>
      item.toLowerCase()
    );
    if (new Set(duplicateCheck).size !== duplicateCheck.length) {
      setError("Company names must be unique.");
      return;
    }

    setLoading(true);
    setLoadingStatusIndex(0);
    setStatus("Initiating analysis...");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ primaryCompany: primary, competitors }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.message || "Analysis failed.");
      }

      const data = (await res.json()) as ReportPayload;
      setReport(data);
      setStatus("Complete");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error");
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  async function onDownloadPptx(): Promise<void> {
    if (!report) {
      return;
    }

    setStatus("Generating PowerPoint deck...");
    const res = await fetch("/api/pptx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.message || "PPTX export failed.");
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${report.primaryCompany
      .replace(/\s+/g, "-")
      .toLowerCase()}-video-benchmark.pptx`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStatus("PowerPoint downloaded");
  }
  const handleEmailReport = async () => {
    if (!emailInput || !emailInput.includes('@') || !report) return;
    setEmailStatus('sending');
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput,
          reportPayload: report,
          primaryCompany: report.companies?.[0]?.company || 'Report',
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setEmailStatus('sent');
    } catch {
      setEmailStatus('error');
    }
  };
  return (
    <>
      <header className="app-header">
        <a href="#" className="logomark">
          <div className="logomark-badge">VBI</div>
          <span className="logomark-text">Video Benchmark Intelligence</span>
        </a>
        <div className="status-badge">LIVE INTELLIGENCE</div>
      </header>

      <main>
        <section className="hero">
          <h1>Video Benchmark Intelligence</h1>
          <div className="hero-accent-line"></div>
          <p>Competitive YouTube Intelligence for Marketing Leaders</p>
        </section>

        <section className="form-panel">
          <form onSubmit={onAnalyze}>
            <div className="form-grid">
              <div className="input-group primary">
                <label htmlFor="primary">PRIMARY COMPANY</label>
                <input
                  id="primary"
                  placeholder="Example: HubSpot"
                  value={form.primaryCompany}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, primaryCompany: e.target.value }))
                  }
                />
              </div>
              {form.competitors.map((company, index) => (
                <div key={index} className="input-group">
                  <label htmlFor={`competitor-${index}`}>
                    COMPETITOR {index + 1}
                  </label>
                  <input
                    id={`competitor-${index}`}
                    placeholder="Optional"
                    value={company}
                    onChange={(e) =>
                      setForm((prev) => {
                        const next = [...prev.competitors];
                        next[index] = e.target.value;
                        return { ...prev, competitors: next };
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <div style={{ marginTop: "2rem" }}>
              <button type="submit" disabled={loading} className="analyze-button">
                {loading && <div className="spinner"></div>}
                {loading ? "Analyzing..." : "Analyze"}
              </button>
            </div>
          </form>
        </section>

        {error && (
          <div className="error-message">
            <span className="icon">⚠</span>
            {error}
          </div>
        )}

        {loading && (
          <div className="loading-overlay">
            <div className="loading-panel">
              <div className="logomark-badge">VBI</div>
              <div className="progress-bar">
                <div className="progress-bar-inner"></div>
              </div>
              <div className="loading-status">
                <span>{loadingStatuses[loadingStatusIndex]}</span>
              </div>
            </div>
          </div>
        )}

        {report ? (
          <div className="results-section">
            <header className="section-header">
              <h2>
                <span className="icon">[■]</span> INTELLIGENCE REPORT —{" "}
                {report.primaryCompany} vs {report.competitors.length} Competitors
              </h2>
              <div className="timestamp">
                Analysis completed: {new Date(report.requestedAt).toLocaleString()}
              </div>
            </header>

            <div className="company-cards-grid">
              {report.scores.map((s, index) => {
                const companyData = report.analysis.find(
                  (a) => a.company === s.company
                );
                return (
                  <div key={s.company} className="company-card">
                    <div
                      className="company-card-accent"
                      style={{ background: companyColors[index % companyColors.length] }}
                    ></div>
                    <div className="company-card-header">
                      <h3 className="company-card-name">{s.company}</h3>
                    </div>
                    <div>
                      <div
                        className="company-card-score"
                        style={{ color: getScoreColor(s.score) }}
                      >
                        {s.score}
                      </div>
                      <div className="company-card-score-label">
                        OVERALL SCORE
                      </div>
                    </div>
                    <div className="company-card-metrics">
                      <div className="metric-row">
                        <span className="metric-row-label">SUBSCRIBERS</span>
                        <span className="metric-row-value">
                          {fmt(
                            report.companies.find((c) => c.company === s.company)
                              ?.subscribers
                          )}
                        </span>
                      </div>
                      <div className="metric-row">
                        <span className="metric-row-label">AVG VIEWS</span>
                        <span className="metric-row-value">
                          {fmt(companyData?.avgViews)}
                        </span>
                      </div>
                      <div className="metric-row">
                        <span className="metric-row-label">ENGAGEMENT</span>
                        <span className="metric-row-value">
                          {companyData?.engagementRate.toFixed(2)}%
                        </span>
                      </div>
                      <div className="metric-row">
                        <span className="metric-row-label">UPLOADS/WK</span>
                        <span className="metric-row-value">
                          {companyData?.uploadsPerWeek.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="chart-container" style={{ marginTop: "2rem" }}>
              <h3 className="section-title">Overall Score Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={scoreData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="company" tick={chartAxisStyle} />
                  <YAxis tick={chartAxisStyle} />
                  <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "rgba(56, 189, 248, 0.07)" }} />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container" style={{ marginTop: "2rem" }}>
              <h3 className="section-title">Reach vs. Engagement</h3>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis
                    type="number"
                    dataKey="avgViews"
                    name="Avg. Views"
                    tickFormatter={fmtCompact}
                    tick={chartAxisStyle}
                  />
                  <YAxis
                    type="number"
                    dataKey="engagementRate"
                    name="Engagement Rate"
                    unit="%"
                    tick={chartAxisStyle}
                  />
                  <ZAxis
                    type="number"
                    dataKey="uploadsPerWeek"
                    name="Uploads/Week"
                    range={[60, 400]}
                  />
                  <Tooltip contentStyle={chartTooltipStyle} cursor={{ strokeDasharray: "3 3" }} />
                  <ReferenceLine x={engagementMedians.avgViews} stroke="var(--border-medium)" strokeDasharray="2 4" />
                  <ReferenceLine y={engagementMedians.engagementRate} stroke="var(--border-medium)" strokeDasharray="2 4" />
                  <Scatter name="Companies" data={engagementData} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            
            <div className="chart-container" style={{ marginTop: "2rem" }}>
              <h3 className="section-title">Leader Profile: {report.scores[0]?.company}</h3>
               <ResponsiveContainer width="100%" height={300}>
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke={CHART_COLORS.grid} />
                    <PolarAngleAxis dataKey="metric" tick={chartAxisStyle} />
                    <Radar name={report.scores[0]?.company} dataKey="value" stroke={CHART_COLORS.primary} fill={CHART_COLORS.primary} fillOpacity={0.2} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </RadarChart>
                </ResponsiveContainer>
            </div>

            <div className="chart-container" style={{ marginTop: "2rem" }}>
              <h3 className="section-title">Strategic Recommendations</h3>
              <ul className="recommendations-list">
                {report.recommendations.map((rec, i) => (
                  <li key={i} className="recommendation-item">
                    <span className="icon">→</span>
                    <p>{rec}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="chart-container" style={{ marginTop: "2rem" }}>
              <h3 className="section-title">Content Mix Gap Analysis</h3>
              <table className="gap-analysis-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    {report.companies.map(c => <th key={c.company}>{c.company}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {report.contentMix?.categories?.map((category: string) => (
                    <tr key={category}>
                      <td>{category}</td>
                      {report.companies.map(c => {
                        const companyMix = report.contentMix?.mix.find((m: any) => m.company === c.company);
                        const hasCategory = companyMix && companyMix.topics.includes(category);
                        return (
                          <td key={c.company}>
                            <span className={`status-badge-table ${hasCategory ? 'present' : 'gap'}`}>
                              {hasCategory ? 'Present' : 'Gap'}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: "3rem", textAlign: "center" }}>
              <button onClick={onDownloadPptx} className="download-button">
                <span className="icon">↓</span>
                Export Intelligence Deck (.pptx)
              </button>

  <div style={{ marginTop: '16px' }}>
    <p style={{
      fontFamily: 'var(--font-mono)',
      fontSize: '11px',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
      marginBottom: '8px'
    }}>
      Email this deck
    </p>
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <input
        type="email"
        placeholder="Enter email address"
        value={emailInput}
        onChange={(e) => {
          setEmailInput(e.target.value);
          setEmailStatus('idle');
        }}
        style={{
          flex: 1,
          height: '44px',
          padding: '0 14px',
          background: 'var(--bg)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          outline: 'none',
        }}
      />
      <button
        onClick={handleEmailReport}
        disabled={emailStatus === 'sending' || emailStatus === 'sent'}
        style={{
          height: '44px',
          padding: '0 20px',
          background: emailStatus === 'sent'
            ? 'var(--emerald)'
            : 'linear-gradient(135deg, var(--cyan-deep), var(--cyan))',
          color: '#080B10',
          fontFamily: 'var(--font-body)',
          fontWeight: 600,
          fontSize: '13px',
          border: 'none',
          borderRadius: '8px',
          cursor: emailStatus === 'sending' || emailStatus === 'sent'
            ? 'not-allowed'
            : 'pointer',
          opacity: emailStatus === 'sending' ? 0.7 : 1,
          whiteSpace: 'nowrap',
        }}
      >
        {emailStatus === 'sending' && 'Sending...'}
        {emailStatus === 'sent' && '✓ Sent'}
        {emailStatus === 'error' && 'Retry'}
        {emailStatus === 'idle' && 'Send Report'}
      </button>
    </div>
    {emailStatus === 'error' && (
      <p style={{
        marginTop: '6px',
        fontSize: '12px',
        color: 'var(--rose)',
        fontFamily: 'var(--font-body)',
      }}>
        Failed to send. Please check the email address and try again.
      </p>
    )}
    {emailStatus === 'sent' && (
      <p style={{
        marginTop: '6px',
        fontSize: '12px',
        color: 'var(--emerald)',
        fontFamily: 'var(--font-body)',
      }}>
        Report sent successfully. Check your inbox.
      </p>
    )}
  </div>
            </div>
          </div>
        ) : null}
      </main>

      <footer className="app-footer">
        VBI · Video Benchmark Intelligence · Real-time competitive analysis
      </footer>
    </>
  );
}
