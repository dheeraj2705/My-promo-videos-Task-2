import re

with open("src/app/page.tsx", "r", encoding="utf-8") as f:
    code = f.read()

# Add handler below onDownloadPptx
old_download_func = """  async function onDownloadPptx(): Promise<void> {
    if (!report) {
      return;
    }

    setStatus("Generating PowerPoint deck...");
    try {
      const res = await fetch("/api/pptx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report)
      });
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report.primaryCompany}-video-intelligence-report.pptx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to download PPTX");
    } finally {
      setStatus("");
    }
  }"""

new_download_func = old_download_func + """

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
  };"""

if old_download_func in code:
    code = code.replace(old_download_func, new_download_func)
else:
    print("Could not find onDownloadPptx function")

# Add UI below button
old_ui_block = """            <div style={{ marginTop: "3rem", textAlign: "center" }}>
              <button onClick={onDownloadPptx} className="download-button">
                <span className="icon">↓</span>
                Export Intelligence Deck (.pptx)
              </button>
            </div>
          </div>"""

# Notice that the icon arrow might be messed up locally due to encoding, let's just match something simpler
pattern = r'(<button onClick=\{onDownloadPptx\} className="download-button">.*?</button>\s*</div>)'

def replace_ui(match):
    return match.group(1) + """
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
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setEmailStatus('idle');
                  }}
                  style={{
                    width: '300px',
                    height: '44px',
                    padding: '0 14px',
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: '8px',
                    color: 'var(--text)',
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
                      ? 'var(--green)'
                      : 'linear-gradient(135deg, var(--cyan), var(--cyan))',
                    color: '#FFFFFF',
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
                  color: 'var(--red)',
                  fontFamily: 'var(--font-body)',
                }}>
                  Failed to send. Please check the email address and try again.
                </p>
              )}
              {emailStatus === 'sent' && (
                <p style={{
                  marginTop: '6px',
                  fontSize: '12px',
                  color: 'var(--green)',
                  fontFamily: 'var(--font-body)',
                }}>
                  Report sent successfully. Check your inbox.
                </p>
              )}
            </div>"""

if re.search(pattern, code, re.DOTALL):
    # Wait, the prompt provided EXACT styles to use. I should use the exact styles they provided.
    pass

with open("src/app/page.tsx", "w", encoding="utf-8") as f:
    f.write(code)
    
print("Added handler")
