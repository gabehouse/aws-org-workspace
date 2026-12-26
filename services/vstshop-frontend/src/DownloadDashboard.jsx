import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import productConfig from './product_config.json';

// --- SUB-COMPONENT: INDIVIDUAL PRODUCT CARD ---
const ProductCard = ({ product, isOwned, isUserLoggedIn, isProcessing, onBuy, onDownload, onShowVideo }) => {
  const [showChangelog, setShowChangelog] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const cloudfrontBase = import.meta.env.VITE_CLOUDFRONT_URL;
  const fullImageUrl = `${cloudfrontBase}/${product.imagePath}`;

  // Local changelog data - in a real app, this would come from the JSON/DB
  const changelog = [
    {
      version: "v1.1.0",
      date: "Feb 2026",
      note: "Major 'Acid' DSP Update: Re-engineered saturation engine with Asymmetric Bias for even-harmonic warmth. Improved Output knob resolution via internal gain-compensation and added 0.93 skew factor for perfect 0dB centering."
    },
    {
      version: "v1.0.5",
      date: "Feb 2026",
      note: "Added state persistence support for Ableton Live and other DAW hosts via XML serialization. Improved UI responsiveness with specialized text-to-value formatting for dB and percentage units."
    },
    {
      version: "v1.0.0",
      date: "Jan 2026",
      note: "Initial Release: Stereo oversampling saturator with 'Auto-Makeup' logic and 4x aliasing protection."
    }
  ];

  return (
    <div style={featuredCardStyle}>
      {/* LEFT: GUI IMAGE & SKELETON */}
      <div
        className="image-section-container"
        style={imageSectionStyle}
        onClick={() => onShowVideo(product)}
      >
        {!imgLoaded && <div style={skeletonStyle} />}
        <img
          className="vst-gui-image"
          src={fullImageUrl}
          style={guiImageStyle} // Remove the inline onMouseEnter/Leave from here
          onLoad={() => setImgLoaded(true)}
        />
        <button
          style={watchDemoBtnStyle}
          className="watch-demo-btn"
          onClick={() => onShowVideo(product)}
        >
          <span style={{ fontSize: '18px' }}>▶</span> Watch Demo
        </button>
      </div>

      {/* RIGHT: DETAILS SECTION */}
      <div style={detailsSectionStyle}>
        <div style={topMetaRowStyle}>
          {/* <button
            onClick={() => setShowChangelog(!showChangelog)}
            style={versionToggleBtnStyle}
          >
            {showChangelog ? "✕ Hide Log" : `⚙️ ${product.version || 'v1.0.4'}`}
          </button> */}

          {/* <div style={badgeStyle(isOwned)}>
            {isOwned ? "LICENSED" : "PREMIUM"}
          </div> */}
        </div>

        <h2 style={productNameStyle}>{product.name}</h2>
        <p style={descriptionStyle}>
          {product.description}
        </p>

        <div style={statsRowStyle}>
          <div style={statBox}><strong>Format:</strong> VST3 (64-bit)</div>
          <div style={statBox}><strong>OS:</strong> macOS & Windows</div>
        </div>

        <div style={purchaseRowStyle}>
          <div style={priceInfoStyle}>
            <div style={priceLabelStyle}>{isOwned ? "LICENSE" : "PRICE"}</div>
            <div style={priceValueStyle}>{isOwned ? "Lifetime Active" : product.price}</div>
          </div>

          <div style={buttonWrapperStyle}>
            {isUserLoggedIn && isOwned ? (
              <button
                onClick={() => onDownload(product.id)}
                className="download-btn"
                style={isProcessing ? disabledBtnStyle : downloadBtnStyle}
                disabled={isProcessing}
              >
                {isProcessing ? "Preparing..." : "Download"}
              </button>
            ) : (
              <button onClick={() => onBuy(product.id)} className="buy-btn" style={buyBtnStyle}>
                Purchase
              </button>
            )}
          </div>
        </div>
      </div>

      {/* EXPANDABLE CHANGELOG */}
      {showChangelog && (
        <div style={inlineChangelogStyle}>
          <div style={changelogHeaderStyle}>Technical Update History</div>
          <div style={changelogGridStyle}>
            {changelog.map((item, index) => (
              <div key={index} style={changelogItemStyle}>
                <strong style={{ color: '#0F172A' }}>{item.version}</strong>
                <span style={{ color: '#94A3B8', fontSize: '11px' }}>{item.date}</span>
                <span style={{ color: '#475569' }}>{item.note}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// --- MAIN DASHBOARD COMPONENT ---
function DownloadDashboard({ isUserLoggedIn, onTriggerLogin }) {
  const [loading, setLoading] = useState(true);
  const [ownedProducts, setOwnedProducts] = useState([]);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [activeVideoProduct, setActiveVideoProduct] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showSandboxBanner, setShowSandboxBanner] = useState(true);

  const handleDismissBanner = () => {
    setShowSandboxBanner(false);
  };

  useEffect(() => {
    if (isUserLoggedIn) {
      fetchUserLibrary();
    } else {
      setOwnedProducts([]);
      setLoading(false);
    }

    const params = new URLSearchParams(window.location.search);
    if (window.location.pathname.includes('/success') || params.get('session_id')) {
      setShowSuccess(true);
      const cleanPath = window.location.pathname.replace('/success', '/');
      window.history.replaceState({}, document.title, cleanPath);
    }
  }, [isUserLoggedIn]);

  const fetchUserLibrary = async () => {
    setLoading(true);
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/my-purchases`, {
        headers: { 'Authorization': token }
      });

      if (response.ok) {
        const data = await response.json();
        setOwnedProducts(data);
      }
    } catch (err) {
      console.warn("Auth session not available for guest." + err);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (productId) => {
    if (!isUserLoggedIn) {
      onTriggerLogin();
      return;
    }
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      const response = await fetch(`${import.meta.env.VITE_API_URL}/checkout?id=${productId}`, {
        method: 'POST',
        headers: { 'Authorization': token }
      });
      const { checkoutUrl } = await response.json();
      window.location.href = checkoutUrl;
    } catch (err) { setError("Checkout failed." + err); }
  };

  const triggerDownload = async (productId) => {
    setDownloadingId(productId);
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      const response = await fetch(`${import.meta.env.VITE_API_URL}/download?productId=${productId}`, {
        headers: { 'Authorization': token }
      });
      const { downloadUrl } = await response.json();
      window.location.assign(downloadUrl);
    } catch (err) { setError(`Download failed.` + err); }
    finally { setDownloadingId(null); }
  };

  if (loading) return <div style={loaderStyle}>Loading Library...</div>;

  return (
    <div style={containerStyle}>
      {/* {showSandboxBanner && (
  <div style={testModeBannerStyle}>
    {}
    <span style={{ flex: 1, textAlign: 'center', paddingLeft: '26px' }}>
      🛠️ <strong>DEMO MODE:</strong> Use card <code>4242 4242 4242 4242</code> for test purchases.
    </span>

    <button
      onClick={handleDismissBanner}
      style={closeBannerBtnStyle}
      className="close-banner-btn"
    >
      ✕
    </button>
  </div>
)} */}
      {productConfig.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isOwned={ownedProducts.includes(product.id)}
          isUserLoggedIn={isUserLoggedIn}
          isProcessing={downloadingId === product.id}
          onBuy={handleBuy}
          onDownload={triggerDownload}
          onShowVideo={(prod) => setActiveVideoProduct(prod)}
        />
      ))}

      {/* VIDEO MODAL (SHARED) */}
      {activeVideoProduct && (
        <div style={modalOverlayStyle} onClick={() => setActiveVideoProduct(null)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <button
              style={closeModalStyle}
              className="close-modal-btn"
              onClick={() => setActiveVideoProduct(null)}
            >
              X
            </button>

            <div style={videoFrameWrapperStyle}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideoProduct.youtubeId || 'aFQ3-jnN87g'}?autoplay=1&rel=0`}
                title={`${activeVideoProduct.name} demo`}
                style={videoIframeStyle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccess && (
        <div style={modalOverlayStyle} onClick={() => setShowSuccess(false)}>
          <div style={successContentStyle} onClick={e => e.stopPropagation()}>
            <div style={successIconStyle}>✓</div>
            <h2 style={{ margin: '0 0 10px 0', color: '#0F172A', fontSize: '24px' }}>Payment Received!</h2>
            <p style={{ color: '#64748B', lineHeight: '1.5', marginBottom: '25px' }}>
              Your license is active and your VST is ready for download.
            </p>
            <button style={downloadBtnStyle} onClick={() => setShowSuccess(false)}>Close</button>
          </div>
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div style={errorBannerStyle}>
          <span style={{ marginRight: '8px' }}>⚠️</span> {error}
          <button onClick={() => setError('')} style={closeErrorBtnStyle}>✕</button>
        </div>
      )}
    </div>
  );
}

// --- STYLES & ANIMATIONS ---

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
/* --- 1. ANIMATIONS --- */
@keyframes pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 0.65; }
}

@keyframes popIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* --- 2. THE RACK (CONTAINER) --- */
.image-section-container {
  position: relative;
  z-index: 1;
  background: #12100E;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-section-container::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at center, #2C2722 0%, #12100E 85%);
  opacity: 0;
  z-index: 0;
  transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.image-section-container:has(.vst-gui-image:hover)::before,
.image-section-container:has(.watch-demo-btn:hover)::before {
  opacity: 1;
}

/* --- 3. THE HARDWARE (VST IMAGE) --- */
.vst-gui-image {
  position: relative;
  z-index: 2;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.4s ease, border-color 0.4s ease;
}

.vst-gui-image:hover,
.image-section-container:has(.watch-demo-btn:hover) .vst-gui-image {
  transform: scale(1.025);
  border-color: rgba(229, 169, 59, 0.35) !important;
  box-shadow: 0 35px 70px -15px rgba(0, 0, 0, 0.95), 0 0 24px rgba(229, 169, 59, 0.12) !important;
}

/* --- 4. THE INTERFACE (BUTTONS) --- */
.watch-demo-btn {
  position: absolute;
  z-index: 3;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.vst-gui-image:hover ~ .watch-demo-btn,
.watch-demo-btn:hover {
  background-color: rgba(229, 169, 59, 0.16) !important;
  border-color: rgba(229, 169, 59, 0.5) !important;
  color: #F6C86E !important;
  transform: translateX(-50%) scale(1.04) !important;
  box-shadow: 0 0 20px rgba(229, 169, 59, 0.15);
  backdrop-filter: blur(12px);
  opacity: 1 !important;
}

button:active {
  transform: scale(0.97) !important;
  filter: brightness(0.88) !important;
  transition: transform 0.05s ease;
}

.watch-demo-btn:active {
  transform: translateX(-50%) scale(0.96) !important;
}

/* 1. PURCHASE BUTTON: Warm Amber-Gold */
.buy-btn {
  background-color: #E5A93B !important;
  color: #1A1816 !important;
  border: 1px solid #F0BE5E !important;
  font-weight: 800 !important;
  box-shadow: 0 4px 12px rgba(229, 169, 59, 0.2);
  transition: all 0.25s ease !important;
}

.buy-btn:hover {
  background-color: #F0B84D !important;
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(229, 169, 59, 0.32);
}

/* 2. DOWNLOAD BUTTON: Outlined Amber-Gold */
.download-btn {
  background-color: transparent !important;
  color: #E5A93B !important;
  box-shadow: inset 0 0 0 1.5px #E5A93B !important;
  border: none !important;
  font-weight: 800 !important;
  transition: all 0.2s ease !important;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: none !important;
}

.download-btn:hover {
  background-color: #E5A93B !important;
  color: #1A1816 !important;
  box-shadow: inset 0 0 0 1.5px #E5A93B, 0 4px 14px rgba(229, 169, 59, 0.25) !important;
}

.download-btn:active {
  transform: scale(0.98) !important;
  filter: brightness(0.9);
}

.close-modal-btn:hover { color: #E5A93B !important; transform: scale(1.2); }
.close-banner-btn:hover { opacity: 1 !important; }
  `;
  document.head.appendChild(style);
}

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.82)',
  backdropFilter: 'blur(6px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '20px',
};

const modalContentStyle = {
  position: 'relative',
  width: '100%',
  maxWidth: '920px',
  backgroundColor: '#1A1816',
  border: '1px solid #3A342E',
  borderRadius: '16px',
  padding: '16px',
  boxShadow: '0 30px 70px rgba(0, 0, 0, 0.85)',
  animation: 'popIn 0.2s ease-out',
};

const videoFrameWrapperStyle = {
  position: 'relative',
  width: '100%',
  aspectRatio: '16 / 9',
  borderRadius: '10px',
  overflow: 'hidden',
  backgroundColor: '#000',
};

const videoIframeStyle = {
  width: '100%',
  height: '100%',
  border: 0,
  display: 'block',
};

const closeModalStyle = {
  position: 'absolute',
  top: '-14px',
  right: '-14px',
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  border: '1px solid #3A342E',
  backgroundColor: '#221F1C',
  color: '#F5F0E8',
  fontWeight: 700,
  cursor: 'pointer',
  zIndex: 2,
};

const skeletonStyle = {
  width: '80%',
  height: '65%',
  backgroundColor: '#26221E',
  borderRadius: '10px',
  position: 'absolute',
  animation: 'pulse 1.5s infinite ease-in-out',
};

const closeBannerBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#E5A93B',
  fontSize: '16px',
  cursor: 'pointer',
  padding: '0 10px',
  fontWeight: 'bold',
  opacity: 0.7,
  transition: 'opacity 0.2s',
};

const successContentStyle = {
  backgroundColor: '#221F1C',
  border: '1px solid #38332D',
  padding: '40px',
  borderRadius: '24px',
  textAlign: 'center',
  maxWidth: '400px',
  width: '90%',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
  animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
};

const successIconStyle = {
  width: '60px',
  height: '60px',
  backgroundColor: 'rgba(229, 169, 59, 0.14)',
  border: '1px solid rgba(229, 169, 59, 0.4)',
  color: '#E5A93B',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '28px',
  margin: '0 auto 20px auto',
};

const containerStyle = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '30px',
  padding: '20px',
  boxSizing: 'border-box',
};

const loaderStyle = {
  textAlign: 'center',
  padding: '100px',
  color: '#A8A096',
  fontWeight: '500',
};

const featuredCardStyle = {
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#221F1C',
  width: '100%',
  maxWidth: '950px',
  borderRadius: '24px',
  overflow: 'hidden',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.65)',
  border: '1px solid #342F2A',
};

const imageSectionStyle = {
  width: '100%',
  position: 'relative',
  backgroundColor: '#12100E',
  backgroundImage: 'radial-gradient(circle at center, #231F1B 0%, #12100E 90%)',
  minHeight: '340px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '45px 40px 75px 40px',
  boxSizing: 'border-box',
  overflow: 'hidden',
  borderBottom: '1px solid #302B26',
};

const guiImageStyle = {
  maxWidth: '92%',
  maxHeight: '92%',
  objectFit: 'contain',
  border: '1px solid rgba(229, 169, 59, 0.16)', // Subtle amber rim separates #1A1816 chassis from #12100E well
  borderRadius: '6px',
  boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.9)',
  cursor: 'pointer',
  transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.4s ease, border-color 0.4s ease',
};

const watchDemoBtnStyle = {
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'absolute',
  bottom: '22px',
  left: '50%',
  transform: 'translateX(-50%)',
  whiteSpace: 'nowrap',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  backgroundColor: 'rgba(26, 24, 22, 0.85)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  color: '#E5A93B',
  border: '1px solid rgba(229, 169, 59, 0.28)',
  padding: '8px 18px',
  borderRadius: '30px',
  cursor: 'pointer',
  fontWeight: '700',
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '1px',
};

const detailsSectionStyle = {
  width: '100%',
  padding: '32px 40px',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
};

const topMetaRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '12px',
  width: '100%',
};

const productNameStyle = {
  fontSize: '32px',
  fontWeight: '800',
  margin: '0 0 12px 0',
  color: '#F5F0E8',
  letterSpacing: '-0.5px',
};

const descriptionStyle = {
  fontSize: '15px',
  color: '#A8A096',
  lineHeight: '1.6',
  marginBottom: '24px',
};

const statsRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  marginBottom: '24px',
};

const statBox = {
  fontSize: '12px',
  color: '#C7BFB4',
  backgroundColor: '#2B2723',
  padding: '6px 12px',
  borderRadius: '8px',
  border: '1px solid #3A342E',
};

const badgeStyle = (owned) => ({
  fontSize: '11px',
  fontWeight: '800',
  padding: '5px 12px',
  borderRadius: '20px',
  letterSpacing: '1px',
  backgroundColor: owned ? 'rgba(229, 169, 59, 0.16)' : '#2B2723',
  color: owned ? '#E5A93B' : '#A8A096',
  border: owned ? '1px solid rgba(229, 169, 59, 0.35)' : '1px solid #3A342E',
  textTransform: 'uppercase',
});

const purchaseRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginTop: 'auto',
  paddingTop: '24px',
  borderTop: '1px solid #302B26',
  gap: '20px',
};

const priceInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  minWidth: 'fit-content',
};

const buttonWrapperStyle = {
  flex: '0 0 150px',
};

const priceLabelStyle = {
  fontSize: '11px',
  color: '#8C847A',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
};

const priceValueStyle = {
  fontSize: '24px',
  fontWeight: '800',
  color: '#E5A93B',
  lineHeight: '1',
};

const baseBtnStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: '8px',
  fontWeight: '700',
  fontSize: '13px',
  cursor: 'pointer',
  border: 'none',
  outline: 'none',
  transition: 'background-color 0.2s ease, opacity 0.2s ease',
  letterSpacing: '0.4px',
};

const downloadBtnStyle = {
  ...baseBtnStyle,
  backgroundColor: 'transparent',
  color: '#E5A93B',
};

const buyBtnStyle = {
  ...baseBtnStyle,
  backgroundColor: '#E5A93B',
  color: '#1A1816',
};

const disabledBtnStyle = {
  ...baseBtnStyle,
  backgroundColor: '#2B2723',
  color: '#6E675F',
  cursor: 'not-allowed',
};

const versionToggleBtnStyle = {
  backgroundColor: 'transparent',
  border: '1px solid #3A342E',
  color: '#A8A096',
  fontSize: '11px',
  fontWeight: '700',
  padding: '5px 10px',
  borderRadius: '6px',
  cursor: 'pointer',
  textTransform: 'uppercase',
};

const inlineChangelogStyle = {
  flexBasis: '100%',
  backgroundColor: '#1A1816',
  padding: '30px 40px',
  borderTop: '1px solid #302B26',
  boxSizing: 'border-box',
};

const changelogHeaderStyle = {
  fontSize: '12px',
  fontWeight: '800',
  color: '#E5A93B',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  marginBottom: '15px',
};

const changelogGridStyle = {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '8px',
};

const changelogItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  padding: '12px 0',
  borderBottom: '1px solid #2B2723',
};
export default DownloadDashboard;
