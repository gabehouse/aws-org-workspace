import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import { useState, useEffect } from 'react';
import DownloadDashboard from './DownloadDashboard';
import '@aws-amplify/ui-react/styles.css';

function App() {
  return (
    <Authenticator.Provider>
      <InnerApp />
    </Authenticator.Provider>
  );
}

function InnerApp() {
  const { user, signOut, authStatus } = useAuthenticator((context) => [context.user]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const isSorted = authStatus === 'authenticated';
  const [backdropPressStarted, setBackdropPressStarted] = useState(false);

  useEffect(() => {
    if (isSorted && showAuthModal) {
      const timer = setTimeout(() => {
        setShowAuthModal(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isSorted, showAuthModal]);

  return (
    <div style={appContainerStyle}>
      <style>{`
        /* --- AMPLIFY AUTHENTICATOR: WARM OBSIDIAN & AMBER THEME --- */
        [data-amplify-authenticator] {
          --amplify-colors-background-primary: #221F1C;
          --amplify-colors-background-secondary: #1A1816;
          --amplify-colors-font-primary: #F5F0E8;
          --amplify-colors-font-secondary: #A8A096;
          --amplify-colors-font-interactive: #E5A93B;
          --amplify-colors-border-primary: #3A342E;
          --amplify-colors-border-secondary: #2C2722;
          --amplify-colors-border-focus: #E5A93B;
          --amplify-colors-brand-primary-10: rgba(229, 169, 59, 0.1);
          --amplify-colors-brand-primary-20: rgba(229, 169, 59, 0.2);
          --amplify-colors-brand-primary-80: #E5A93B;
          --amplify-colors-brand-primary-90: #F0B84D;
          --amplify-colors-brand-primary-100: #D4962A;
          --amplify-components-button-primary-background-color: #E5A93B;
          --amplify-components-button-primary-color: #1A1816;
          --amplify-components-button-primary-hover-background-color: #F0B84D;
          --amplify-components-button-link-color: #E5A93B;
          --amplify-components-button-link-hover-background-color: rgba(229, 169, 59, 0.1);
          --amplify-components-fieldcontrol-color: #F5F0E8;
          --amplify-components-fieldcontrol-background-color: #161412;
          --amplify-components-fieldcontrol-border-color: #3A342E;
          --amplify-components-tabs-item-color: #A8A096;
          --amplify-components-tabs-item-active-color: #E5A93B;
          --amplify-components-tabs-item-active-border-color: #E5A93B;
          --amplify-radii-medium: 10px;
        }

        [data-amplify-router] {
          border: none !important;
          box-shadow: none !important;
          background-color: #221F1C !important;
        }

        [data-amplify-authenticator] button[type="submit"] {
          color: #1A1816 !important;
          font-weight: 800 !important;
        }
        /* Force input text color and fix browser autofill */
        [data-amplify-authenticator] input,
        [data-amplify-authenticator] select,
        [data-amplify-authenticator] textarea {
          color: #F5F0E8 !important;
          background-color: #161412 !important;
          caret-color: #E5A93B !important;
        }

        [data-amplify-authenticator] input::placeholder {
          color: #6E675F !important;
          opacity: 1;
        }

        /* Override Chrome/Safari autofill white/yellow background & dark text */
        [data-amplify-authenticator] input:-webkit-autofill,
        [data-amplify-authenticator] input:-webkit-autofill:hover,
        [data-amplify-authenticator] input:-webkit-autofill:focus,
        [data-amplify-authenticator] input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px #161412 inset !important;
          -webkit-text-fill-color: #F5F0E8 !important;
          transition: background-color 5000s ease-in-out 0s;
        }

        /* THE CLEAN AUTH BUTTON */
        .auth-text-btn {
          background: transparent !important;
          border: 1px solid rgba(229, 169, 59, 0.25) !important;
          color: #E5A93B !important;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          padding: 8px 16px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .auth-text-btn:hover {
          color: #1A1816 !important;
          background-color: #E5A93B !important;
          border-color: #E5A93B !important;
          transform: translateY(-1px);
        }

        /* Pulsing Status Dot (Warm Amber) */
        .status-dot-active {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #E5A93B;
          box-shadow: 0 0 8px rgba(229, 169, 59, 0.5);
          animation: status-pulse 2s infinite;
        }

        @keyframes status-pulse {
          0% { box-shadow: 0 0 0 0px rgba(229, 169, 59, 0.5); }
          70% { box-shadow: 0 0 0 6px rgba(229, 169, 59, 0); }
          100% { box-shadow: 0 0 0 0px rgba(229, 169, 59, 0); }
        }

        [data-amplify-authenticator] button:focus,
        [data-amplify-authenticator] input:focus {
          outline: none !important;
          box-shadow: 0 0 0 2px rgba(229, 169, 59, 0.25) !important;
          border-color: #E5A93B !important;
        }

        button:focus,
        button:active {
          outline: none !important;
          -webkit-tap-highlight-color: transparent;
        }

        .auth-text-btn:focus-visible {
          box-shadow: 0 0 0 2px rgba(229, 169, 59, 0.35) !important;
        }

        .footer-support-link:hover {
          color: #E5A93B !important;
        }

        .auth-close-btn:hover {
          border-color: #E5A93B !important;
          color: #E5A93B !important;
        }
      `}</style>

      <nav style={navStyle}>
        <div style={logoStyle}>
          HOUSE <span style={{ color: '#E5A93B' }}>AUDIO</span>
        </div>
        <div style={navRightStyle}>
          {isSorted ? (
            <>
              <div style={userInfoStyle}>
                <span style={userLabelStyle}>{user?.signInDetails?.loginId || user?.username}</span>
                <div className="status-dot-active"></div>
              </div>
              <button onClick={signOut} className="auth-text-btn">Sign Out</button>
            </>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="auth-text-btn">Sign In</button>
          )}
        </div>
      </nav>

      <main style={mainContentStyle}>
        <header style={headerSectionStyle}>
          <h1 style={heroTitleStyle}>Your Sound Library</h1>
          <p style={heroSubStyle}>Access your licenses and download the latest builds.</p>
        </header>

        <DownloadDashboard
          isUserLoggedIn={isSorted}
          onTriggerLogin={() => setShowAuthModal(true)}
        />
      </main>

      {showAuthModal && (
        <div style={modalOverlayStyle} onMouseDown={(e) => {
          setBackdropPressStarted(e.target === e.currentTarget);
        }}
          onMouseUp={(e) => {
            const shouldClose = backdropPressStarted && e.target === e.currentTarget;
            setBackdropPressStarted(false);
            if (shouldClose) {
              setShowAuthModal(false);
            }
          }}>
          <div style={authModalContentStyle} onClick={(e) => e.stopPropagation()}>
            <button
              className="auth-close-btn"
              style={closeModalStyle}
              onClick={() => setShowAuthModal(false)}
            >
              ✕
            </button>
            <Authenticator
              components={{
                Header: () => (
                  <div style={{ textAlign: 'center', padding: '20px 0 12px 0' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#F5F0E8', letterSpacing: '1px', margin: 0 }}>
                      HOUSE <span style={{ color: '#E5A93B' }}>AUDIO</span>
                    </h2>
                  </div>
                ),
                Footer: () => (
                  <div style={{
                    textAlign: 'center',
                    padding: '14px 16px',
                    borderTop: '1px solid #302B26',
                    backgroundColor: '#1A1816',
                    borderRadius: '0 0 12px 12px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      color: '#8C847A'
                    }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E5A93B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      </svg>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase'
                      }}>
                        Identity Managed by AWS Cognito
                      </span>
                    </div>
                  </div>
                )
              }}
            />
          </div>
        </div>
      )}

      <footer style={footerStyle}>
        <div style={footerContentStyle}>
          <div style={footerLeftStyle}>© 2026 HOUSE AUDIO</div>
          <div style={footerRightStyle}>
            <a href="mailto:support@houseaudio.net" className="footer-support-link" style={footerLinkStyle}>
              Contact Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- STYLES ---

const closeModalStyle = {
  position: 'absolute',
  top: '-12px',
  right: '-12px',
  background: '#221F1C',
  border: '1px solid #3A342E',
  color: '#A8A096',
  fontSize: '14px',
  cursor: 'pointer',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
  transition: 'all 0.2s ease',
  zIndex: 1001,
};

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(10, 9, 8, 0.85)',
  backdropFilter: 'blur(6px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};

const authModalContentStyle = {
  backgroundColor: '#221F1C',
  border: '1px solid #38332D',
  padding: '16px',
  borderRadius: '16px',
  position: 'relative',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
};

const footerContentStyle = {
  maxWidth: '950px',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '20px',
};

const footerStyle = {
  width: '100%',
  padding: '40px 5%',
  marginTop: 'auto',
  boxSizing: 'border-box',
  backgroundColor: 'transparent',
  borderTop: 'none',
};

const footerLeftStyle = {
  fontSize: '11px',
  color: '#57514A',
  fontWeight: '600',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const footerRightStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '24px',
};

const footerLinkStyle = {
  fontSize: '12px',
  color: '#8C847A',
  textDecoration: 'none',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  transition: 'color 0.2s ease',
};

const appContainerStyle = {
  backgroundColor: '#12100E',
  minHeight: '100vh',
  width: '100%',
  overflowX: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  margin: 0,
  padding: 0,
  color: '#F5F0E8',
};

const navStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0 5%',
  height: '80px',
  backgroundColor: '#181512',
  borderBottom: '1px solid #2C2722',
  color: '#F5F0E8',
  width: '100%',
  boxSizing: 'border-box',
  position: 'sticky',
  top: 0,
  zIndex: 100,
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.45)',
};

const logoStyle = {
  fontSize: '20px',
  fontWeight: '900',
  letterSpacing: '1.5px',
  color: '#F5F0E8',
  textTransform: 'uppercase',
};

const navRightStyle = { display: 'flex', alignItems: 'center', gap: '20px' };
const userInfoStyle = { display: 'flex', alignItems: 'center', gap: '10px' };
const userLabelStyle = { fontSize: '13px', color: '#A8A096', fontWeight: '500' };

const mainContentStyle = {
  flex: 1,
  padding: '36px 5% 20px 5%',
  width: '100%',
  boxSizing: 'border-box',
  maxWidth: '1050px',
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
};

const headerSectionStyle = {
  width: '100%',
  maxWidth: '950px',
  margin: '0 auto 28px auto',
  textAlign: 'left',
};

const heroTitleStyle = {
  fontSize: '30px',
  fontWeight: '800',
  margin: '0 0 8px 0',
  color: '#F5F0E8',
  letterSpacing: '-0.5px',
};

const heroSubStyle = {
  fontSize: '15px',
  color: '#A8A096',
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
};

export default App;