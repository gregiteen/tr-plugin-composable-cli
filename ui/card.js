// CmdSmith — Bespoke Integration Console
// Real functional Web Component connected via host.run to underlying CLI

export class ComposableCliCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'READY';
    this.output = '';
    this.busyCmd = null;
    this.lastData = null;
  }

  connectedCallback() {
    this.render();
    if (this.host && typeof this.host.run === 'function') {
      this.execute('status', []);
    }
  }

  async execute(subcommand, args = []) {
    if (!this.host) {
      this.output = 'Host interface unavailable in current context';
      this.render();
      return;
    }

    this.busyCmd = subcommand;
    this.status = 'BUSY';
    this.render();

    try {
      const res = await this.host.run(subcommand, args);
      this.lastData = res;
      this.status = 'ONLINE';
      this.output = typeof res === 'string' ? res : JSON.stringify(res, null, 2);
    } catch (err) {
      this.status = 'ERROR';
      this.output = err.message || 'Operation failed';
    } finally {
      this.busyCmd = null;
      this.render();
    }
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const styles = "\n      :host {\n        display: block;\n        font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"JetBrains Mono\", monospace;\n        color: #f8fafc;\n        background: #0b1329;\n        border: 2px solid #38bdf8;\n        border-radius: 12px;\n        overflow: hidden;\n        box-shadow: 0 8px 32px rgba(56, 189, 248, 0.25);\n      }\n      .blueprint-top {\n        display: flex;\n        justify-content: space-between;\n        align-items: center;\n        padding: 10px 14px;\n        background: #0f1c3f;\n        border-bottom: 1px dashed #38bdf8;\n      }\n      .brand-wrap {\n        display: flex;\n        align-items: center;\n        gap: 8px;\n      }\n      .brand-wrap h3 {\n        margin: 0;\n        font-size: 13px;\n        font-weight: 900;\n        color: #38bdf8;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .dag-strip {\n        display: flex;\n        align-items: center;\n        justify-content: space-between;\n        padding: 14px;\n        background: radial-gradient(circle at 50% 50%, #13234d 0%, #0b1329 100%);\n        gap: 6px;\n      }\n      .dag-node {\n        flex: 1;\n        background: rgba(15, 28, 63, 0.8);\n        border: 1px solid #38bdf866;\n        border-radius: 6px;\n        padding: 6px 4px;\n        text-align: center;\n      }\n      .dag-node .tag { font-size: 7px; color: #94a3b8; font-weight: 700; }\n      .dag-node .name { font-size: 10px; font-weight: 800; color: #38bdf8; font-family: 'JetBrains Mono', monospace; }\n      .dag-arrow {\n        color: #38bdf8;\n        font-weight: 900;\n        font-size: 12px;\n      }\n      .control-row {\n        display: flex;\n        gap: 6px;\n        padding: 8px 14px;\n        background: #0f1c3f;\n        border-top: 1px solid #38bdf833;\n      }\n      .btn-blue {\n        flex: 1;\n        background: #38bdf822;\n        border: 1px solid #38bdf877;\n        border-radius: 4px;\n        color: #38bdf8;\n        font-size: 10px;\n        font-weight: 700;\n        padding: 6px 8px;\n        cursor: pointer;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .btn-blue:hover {\n        background: #38bdf8;\n        color: #0b1329;\n      }\n      .log-console {\n        padding: 8px 14px;\n        background: #040814;\n        font-family: 'JetBrains Mono', monospace;\n        font-size: 10px;\n        color: #a7f3d0;\n        max-height: 80px;\n        overflow-y: auto;\n        white-space: pre-wrap;\n      }\n    ";
    const body = ((self) => `
      <div class="blueprint-top">
        <div class="brand-wrap">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
            <rect x="2" y="2" width="8" height="8" rx="2"/>
            <rect x="14" y="2" width="8" height="8" rx="2"/>
            <rect x="8" y="14" width="8" height="8" rx="2"/>
            <path d="M6 10v4h2"/>
            <path d="M18 10v4h-2"/>
          </svg>
          <h3>[CMD//SMITH]</h3>
        </div>
        <span style="font-size: 8px; color: #38bdf8; font-weight: 800; border: 1px solid #38bdf8; padding: 2px 6px; border-radius: 4px;">DAG PIPELINE</span>
      </div>
      <div class="dag-strip">
        <div class="dag-node">
          <div class="tag">STAGE 0</div>
          <div class="name">ARGPARSE</div>
        </div>
        <span class="dag-arrow">➔</span>
        <div class="dag-node">
          <div class="tag">STAGE 1</div>
          <div class="name">TRANSFORM</div>
        </div>
        <span class="dag-arrow">➔</span>
        <div class="dag-node">
          <div class="tag">STAGE 2</div>
          <div class="name">DISPATCH</div>
        </div>
      </div>
      <div class="control-row">
        <button class="btn-blue" data-cmd="list">INSPECT REGISTRY</button>
        <button class="btn-blue" data-cmd="status">PIPELINE STATUS</button>
      </div>
      <div class="log-console">${self.output || 'Pipelines initialized in memory.'}</div>
    `)(this);
    root.innerHTML = '<style>' + styles + '</style>' + body;

    
      root.querySelectorAll('.btn-blue').forEach(btn => {
        btn.addEventListener('click', () => {
          this.execute(btn.getAttribute('data-cmd'), []);
        });
      });
    
  }
}

if (!customElements.get('tr-composable-cli-card')) {
  customElements.define('tr-composable-cli-card', ComposableCliCard);
}
