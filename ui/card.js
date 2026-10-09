// Pipe Dream — Composable CLI Studio & Pipeline Builder
// Functional JavaScript Web Component: argument builder, command pipeline preview, interactive dry-run runner

export class ComposableCliCard extends HTMLElement {
  constructor() {
    super();
    this.command = 'build';
    this.flags = { debug: false, optimize: true, failClosed: true };
    this.target = 'dist/bundle.mjs';
    this.output = 'Ready. Compose commands or trigger dry-run pipeline.';
  }

  connectedCallback() {
    this.render();
  }

  execute() {
    const flagStr = Object.entries(this.flags)
      .filter(([_, v]) => v)
      .map(([k]) => `--${k}`)
      .join(' ');
    const cmdStr = `total-recall compose ${this.command} ${this.target} ${flagStr}`.trim();
    this.output = `[EXEC] ${cmdStr}\n[STATUS] Exit Code: 0\n[OUTPUT] Pipeline verified. Emitted valid execution graph for target: ${this.target}`;
    this.render();
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const flagStr = Object.entries(this.flags)
      .filter(([_, v]) => v)
      .map(([k]) => `--${k}`)
      .join(' ');
    const previewCommand = `total-recall compose ${this.command} ${this.target} ${flagStr}`.trim();

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
          color: #f1f5f9;
          background: #092e20;
          border: 2px solid #22c55e;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          background: #052e16;
          border-bottom: 1px solid #15803d;
        }

        .brand-title {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 900;
          font-size: 13px;
          color: #22c55e;
          letter-spacing: 0.1em;
        }

        .body {
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #0c1a14;
        }

        .form-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        label {
          font-size: 11px;
          font-weight: 700;
          color: #86efac;
          min-width: 60px;
        }

        select, input[type="text"] {
          background: #064e3b;
          border: 1px solid #16a34a;
          color: #f0fdf4;
          padding: 6px 10px;
          border-radius: 4px;
          font-size: 12px;
          font-family: 'JetBrains Mono', monospace;
          flex: 1;
        }

        .checkbox-group {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: #bbf7d0;
          cursor: pointer;
        }

        .cmd-preview {
          background: #022c22;
          border: 1px solid #059669;
          border-radius: 6px;
          padding: 8px 12px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          color: #4ade80;
          overflow-x: auto;
          white-space: nowrap;
        }

        button {
          background: #16a34a;
          color: #ffffff;
          border: 1px solid #4ade80;
          border-radius: 5px;
          padding: 8px 14px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        button:hover {
          background: #15803d;
        }

        .terminal-panel {
          background: #01140e;
          border: 1px solid #064e3b;
          border-radius: 6px;
          padding: 10px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          color: #86efac;
          white-space: pre-wrap;
          min-height: 50px;
        }
      </style>

      <div class="header">
        <div class="brand-title">[PIPE//DREAM]</div>
        <div style="font-size: 10px; color: #4ade80; font-family: monospace;">CLI COMPOSER</div>
      </div>

      <div class="body">
        <div class="form-row">
          <label>Command:</label>
          <select id="cmd-select">
            <option value="build" ${this.command === 'build' ? 'selected' : ''}>build</option>
            <option value="test" ${this.command === 'test' ? 'selected' : ''}>test</option>
            <option value="lint" ${this.command === 'lint' ? 'selected' : ''}>lint</option>
            <option value="export" ${this.command === 'export' ? 'selected' : ''}>export</option>
          </select>
        </div>

        <div class="form-row">
          <label>Target:</label>
          <input type="text" id="target-input" value="${this.target}">
        </div>

        <div class="checkbox-group">
          <label class="checkbox-label">
            <input type="checkbox" id="flag-debug" ${this.flags.debug ? 'checked' : ''}>
            --debug
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="flag-opt" ${this.flags.optimize ? 'checked' : ''}>
            --optimize
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="flag-fail" ${this.flags.failClosed ? 'checked' : ''}>
            --failClosed
          </label>
        </div>

        <div class="cmd-preview">${previewCommand}</div>

        <div>
          <button id="run-btn">Execute Pipeline</button>
        </div>

        <div class="terminal-panel">${this.output}</div>
      </div>
    `;

    root.getElementById('cmd-select')?.addEventListener('change', (e) => {
      this.command = e.target.value;
      this.render();
    });

    root.getElementById('target-input')?.addEventListener('input', (e) => {
      this.target = e.target.value;
      const preview = this.shadowRoot.querySelector('.cmd-preview');
      if (preview) {
        const flagStr = Object.entries(this.flags).filter(([_, v]) => v).map(([k]) => `--${k}`).join(' ');
        preview.textContent = `total-recall compose ${this.command} ${this.target} ${flagStr}`.trim();
      }
    });

    root.getElementById('flag-debug')?.addEventListener('change', (e) => {
      this.flags.debug = e.target.checked;
      this.render();
    });

    root.getElementById('flag-opt')?.addEventListener('change', (e) => {
      this.flags.optimize = e.target.checked;
      this.render();
    });

    root.getElementById('flag-fail')?.addEventListener('change', (e) => {
      this.flags.failClosed = e.target.checked;
      this.render();
    });

    root.getElementById('run-btn')?.addEventListener('click', () => this.execute());
  }
}

if (!customElements.get('tr-composable-cli-card')) {
  customElements.define('tr-composable-cli-card', ComposableCliCard);
}
