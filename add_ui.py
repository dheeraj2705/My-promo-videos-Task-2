import re

with open("src/app/page.tsx", "r", encoding="utf-8") as f:
    code = f.read()

pattern = r'(<button onClick=\{onDownloadPptx\} className="download-button">\s*<span className="icon">.*?</span>\s*Export Intelligence Deck \(\.pptx\)\s*</button>)'

replacement = r"""\1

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
  </div>"""

new_code = re.sub(pattern, replacement, code, flags=re.DOTALL)

with open("src/app/page.tsx", "w", encoding="utf-8") as f:
    f.write(new_code)
