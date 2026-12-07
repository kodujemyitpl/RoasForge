import { useMemo, useState } from "react";
import {
  generateDemoDataset,
  buildProfitReport,
  runFullAudit,
  type AuditFinding,
} from "@roasforge/core/browser";

const PLATFORM_LABEL: Record<string, string> = {
  google_ads: "Google Ads",
  meta_ads: "Meta Ads",
  tiktok_ads: "TikTok Ads",
  microsoft_ads: "Microsoft Ads",
};

export function App() {
  const [tab, setTab] = useState<"overview" | "campaigns" | "findings">("overview");

  const { report, findings, generatedAt } = useMemo(() => {
    const demo = generateDemoDataset(42);
    const report = buildProfitReport({
      insights: demo.insights,
      orders: demo.orders,
    });
    const findings = runFullAudit({
      report,
      insights: demo.insights,
      monthlyBudget: 12000,
    });
    return { report, findings, generatedAt: new Date().toISOString() };
  }, []);

  const m = report.metrics;

  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <span className="mark" aria-hidden />
          <div>
            <h1>RoasForge</h1>
            <p className="tag">Profit-first ad automation · POAS over ROAS</p>
          </div>
        </div>
        <div className="top-meta">
          <span className="pill">Demo mode</span>
          <span className="muted">Synthetic multi-channel · {generatedAt.slice(0, 10)}</span>
        </div>
      </header>

      <section className="hero-strip">
        <Metric
          label="POAS"
          value={(m.poas ?? 0).toFixed(2)}
          hint="Contribution margin ÷ spend"
          accent
        />
        <Metric label="MER" value={(m.mer ?? 0).toFixed(2)} hint="Blended revenue ÷ spend" />
        <Metric
          label="Platform ROAS"
          value={(m.roas ?? 0).toFixed(2)}
          hint="What ad panels show"
        />
        <Metric
          label="Break-even ROAS"
          value={(m.breakEvenRoas ?? 0).toFixed(2)}
          hint="Below this = losing money"
        />
        <Metric
          label="Profit after ads"
          value={fmtMoney(m.profitAfterAds)}
          hint={`${fmtMoney(report.totalSpend)} spend`}
        />
      </section>

      <nav className="tabs" aria-label="Views">
        {(
          [
            ["overview", "Overview"],
            ["campaigns", "Campaigns"],
            ["findings", `Findings (${findings.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "tab active" : "tab"}
            onClick={() => setTab(id)}
            type="button"
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "overview" && (
        <section className="grid">
          <article className="panel">
            <h2>Channels</h2>
            <p className="lede">Google Ads · Meta Ads · TikTok Ads · Microsoft Advertising</p>
            <ul className="channel-list">
              {Object.entries(report.byPlatform).map(([id, row]) => (
                <li key={id}>
                  <div>
                    <strong>{PLATFORM_LABEL[id] ?? id}</strong>
                    <span className="muted">Spend {fmtMoney(row.spend)}</span>
                  </div>
                  <div className="nums">
                    <span>ROAS {(row.roas ?? 0).toFixed(2)}</span>
                    <span className="poas">POAS {(row.poas ?? 0).toFixed(2)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </article>
          <article className="panel explain">
            <h2>Why ROAS lies</h2>
            <p>
              Platform ROAS ignores COGS, shipping, payment fees, and refunds. A 3.0 ROAS can
              still lose money when your contribution margin is 25% (break-even ROAS = 4.0).
            </p>
            <p>
              RoasForge connects <strong>WooCommerce</strong>, <strong>Shopify</strong>, and{" "}
              <strong>Shoper</strong>, then scores every campaign on <em>POAS</em> with YAML
              guardrails — dry-run by default, never auto-apply.
            </p>
            <pre className="cmd">{`roasforge audit && roasforge plan`}</pre>
          </article>
        </section>
      )}

      {tab === "campaigns" && (
        <section className="panel wide">
          <h2>Campaign profit</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Platform</th>
                  <th>Spend</th>
                  <th>ROAS</th>
                  <th>POAS</th>
                  <th>Break-even</th>
                  <th>After ads</th>
                </tr>
              </thead>
              <tbody>
                {[...report.byCampaign]
                  .sort((a, b) => a.profitAfterAds - b.profitAfterAds)
                  .map((c) => (
                    <tr key={c.campaignId} className={c.belowBreakEven ? "bad" : ""}>
                      <td>{c.campaignId}</td>
                      <td>{PLATFORM_LABEL[c.platform] ?? c.platform}</td>
                      <td>{fmtMoney(c.spend)}</td>
                      <td>{(c.roas ?? 0).toFixed(2)}</td>
                      <td className="poas">{(c.poas ?? 0).toFixed(2)}</td>
                      <td>{(c.breakEvenRoas ?? 0).toFixed(2)}</td>
                      <td>{fmtMoney(c.profitAfterAds)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "findings" && (
        <section className="findings">
          {findings.map((f) => (
            <FindingCard key={f.id} finding={f} />
          ))}
        </section>
      )}

      <footer className="foot">
        <span>MIT · KODUJEMY IT / kodujemyitpl</span>
        <span>Guardrails on · Dry-run default · MCP ready</span>
      </footer>
    </div>
  );
}

function Metric(props: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className={props.accent ? "metric accent" : "metric"}>
      <span className="label">{props.label}</span>
      <strong>{props.value}</strong>
      <span className="hint">{props.hint}</span>
    </div>
  );
}

function FindingCard({ finding }: { finding: AuditFinding }) {
  return (
    <article className={`finding sev-${finding.severity}`}>
      <header>
        <span className="sev">{finding.severity}</span>
        <code>{finding.code}</code>
      </header>
      <h3>{finding.title}</h3>
      <p>{finding.detail}</p>
      {finding.suggestedAction && (
        <p className="suggest">
          Suggest: {finding.suggestedAction.action} → {finding.suggestedAction.entityId}
        </p>
      )}
    </article>
  );
}

function fmtMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}
