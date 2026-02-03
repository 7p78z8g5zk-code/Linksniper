import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link2, Shield, AlertCircle, ExternalLink } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Banner Ad Container - Each instance gets unique ID
const BannerAdContainer = ({ adId }) => {
  const adRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  
  useEffect(() => {
    if (adRef.current && !loaded) {
      setLoaded(true);
      const script1 = document.createElement('script');
      script1.innerHTML = `
        atOptions = {
          'key' : '46995a2c6bdfe37dbbd30739753e6067',
          'format' : 'iframe',
          'height' : 90,
          'width' : 728,
          'params' : {}
        };
      `;
      adRef.current.appendChild(script1);
      
      const script2 = document.createElement('script');
      script2.src = 'https://www.highperformanceformat.com/46995a2c6bdfe37dbbd30739753e6067/invoke.js';
      script2.async = true;
      adRef.current.appendChild(script2);
    }
  }, [loaded]);

  return (
    <div className="ad-container w-full max-w-[728px] min-h-[90px] mx-auto bg-gradient-to-r from-muted/30 via-muted/50 to-muted/30 rounded-lg border border-border/50" data-testid={`banner-ad-${adId}`}>
      <div ref={adRef} className="flex items-center justify-center min-h-[90px]">
        {!loaded && (
          <div className="text-xs text-muted-foreground animate-pulse">Loading Ad...</div>
        )}
      </div>
    </div>
  );
};

// Native Ad Container
const NativeAdContainer = ({ adId }) => {
  const adRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const containerId = `container-native-${adId}`;
  
  useEffect(() => {
    if (adRef.current && !loaded) {
      setLoaded(true);
      
      const container = document.createElement('div');
      container.id = 'container-de33dc9e764c5b7be38e429df6054568';
      adRef.current.appendChild(container);
      
      const script = document.createElement('script');
      script.src = 'https://pl28598294.effectivegatecpm.com/de33dc9e764c5b7be38e429df6054568/invoke.js';
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      adRef.current.appendChild(script);
    }
  }, [loaded, containerId]);

  return (
    <div className="ad-native w-full" data-testid={`native-ad-${adId}`}>
      <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Sponsored</p>
      <div ref={adRef} className="min-h-[200px] bg-gradient-to-br from-muted/20 to-muted/40 rounded-lg border border-border/30 flex items-center justify-center">
        {!loaded && (
          <div className="text-sm text-muted-foreground animate-pulse">Loading Sponsored Content...</div>
        )}
      </div>
    </div>
  );
};

// Popunder Ad Injector - triggers on user interaction after 5 seconds
const injectPopunderAd = () => {
  // Only inject once
  if (document.getElementById('adsterra-popunder')) return;
  
  const script = document.createElement('script');
  script.id = 'adsterra-popunder';
  script.src = 'https://pl28621835.effectivegatecpm.com/b6/3e/45/b63e45dc0123b370f274a67855e4402d.js';
  script.async = true;
  document.body.appendChild(script);
  
  console.log('Popunder ad script injected');
};

// Force trigger popunder with simulated click
const triggerPopunder = () => {
  // Inject script first
  injectPopunderAd();
  
  // Create and trigger a click event to activate popunder
  setTimeout(() => {
    const clickEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window
    });
    document.body.dispatchEvent(clickEvent);
  }, 100);
};

const CountdownPage = () => {
  const { shortCode } = useParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(23);
  const [linkInfo, setLinkInfo] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBannerAds, setShowBannerAds] = useState(true);
  const [popunderTriggered, setPopunderTriggered] = useState(false);
  const [showPopunderNotice, setShowPopunderNotice] = useState(false);
  const [showInterstitialAd, setShowInterstitialAd] = useState(false);
  const [interstitialCountdown, setInterstitialCountdown] = useState(15);
  const clickRecorded = useRef(false);

  // Fetch link info
  useEffect(() => {
    const fetchLinkInfo = async () => {
      try {
        const response = await axios.get(`${API}/r/${shortCode}`);
        setLinkInfo(response.data);
        
        // Record the click
        if (!clickRecorded.current) {
          clickRecorded.current = true;
          await axios.post(`${API}/r/${shortCode}/click`);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Link not found');
        } else if (err.response?.status === 410) {
          setError('This link is no longer active');
        } else {
          setError('Failed to load link');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLinkInfo();
  }, [shortCode]);

  // Countdown timer
  useEffect(() => {
    if (!linkInfo || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        const newValue = prev - 1;
        
        // After 5 seconds (countdown = 18), show notice
        if (newValue === 18 && !popunderTriggered) {
          setPopunderTriggered(true);
          setShowPopunderNotice(true);
          triggerPopunder();
          
          // After 3 seconds notice, show interstitial ad for 15 seconds
          setTimeout(() => {
            setShowPopunderNotice(false);
            setShowInterstitialAd(true);
          }, 3000);
        }
        
        if (newValue <= 0) {
          // Redirect to original URL
          window.location.href = linkInfo.original_url;
        }
        
        return newValue;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [linkInfo, popunderTriggered]);

  // Interstitial ad countdown (7 seconds)
  useEffect(() => {
    if (!showInterstitialAd || interstitialCountdown <= 0) return;

    const timer = setInterval(() => {
      setInterstitialCountdown((prev) => {
        if (prev <= 1) {
          setShowInterstitialAd(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showInterstitialAd, interstitialCountdown]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full bg-card border-border">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">{error}</h1>
            <p className="text-muted-foreground mb-6">
              The link you're trying to access is not available.
            </p>
            <Button onClick={() => navigate('/')} className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="go-home-btn">
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Popunder Notice Popup - Shows for 3 seconds */}
      {showPopunderNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" data-testid="popunder-notice">
          <div className="bg-card border border-primary/50 rounded-xl p-8 max-w-md mx-4 text-center neon-glow animate-pulse">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
              <ExternalLink className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">Ad Loading...</h2>
            <p className="text-muted-foreground">
              Please wait while we load sponsored content.
            </p>
          </div>
        </div>
      )}

      {/* Interstitial Ad Overlay - Shows for 7 seconds after notice */}
      {showInterstitialAd && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95" data-testid="interstitial-ad">
          {/* Top bar with countdown */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black to-transparent">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <Link2 className="w-4 h-4 text-primary" />
              </div>
              <span className="font-bold text-foreground">ShortNWait</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Ad closes in</span>
              <div className="w-10 h-10 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center neon-glow">
                <span className="text-lg font-bold text-primary">{interstitialCountdown}</span>
              </div>
            </div>
          </div>

          {/* Main Ad Content Area */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-auto">
            <div className="w-full max-w-4xl space-y-4">
              {/* Top Banner Ad */}
              <div className="bg-muted/20 rounded-lg p-2">
                <BannerAdContainer adId="interstitial-top" />
              </div>

              {/* Sponsored Content Label */}
              <div className="text-center">
                <span className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  ⭐ Sponsored Content
                </span>
              </div>

              {/* Native Ad - Main Content */}
              <div className="bg-card/50 border border-border rounded-xl p-4">
                <NativeAdContainer adId="interstitial-native" />
              </div>

              {/* Middle Banner Ad */}
              <div className="bg-muted/20 rounded-lg p-2">
                <BannerAdContainer adId="interstitial-middle" />
              </div>

              {/* Second Native Ad */}
              <div className="bg-card/50 border border-border rounded-xl p-4">
                <NativeAdContainer adId="interstitial-native-2" />
              </div>

              {/* Bottom Banner Ad */}
              <div className="bg-muted/20 rounded-lg p-2">
                <BannerAdContainer adId="interstitial-bottom" />
              </div>
            </div>
          </div>

          {/* Bottom info */}
          <div className="p-4 text-center border-t border-border/30">
            <p className="text-sm text-muted-foreground">
              You will be redirected to your destination after viewing this ad
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="glass py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Link2 className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground">ShortNWait</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>Secure Redirect</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full space-y-8">
          {/* Banner Ad (first 5 seconds) */}
          {showBannerAds && countdown > 18 && (
            <BannerAdContainer adId="main-top" />
          )}

          {/* Countdown Box with Tracing Beam Effect */}
          <Card className="relative bg-card border-border overflow-hidden" data-testid="countdown-container">
            {/* Tracing beam border animation */}
            <div className="absolute inset-0 p-[1px] rounded-xl overflow-hidden">
              <div className="absolute inset-0 tracing-beam opacity-50" />
            </div>
            
            <CardContent className="relative p-8 sm:p-12 text-center bg-card m-[1px] rounded-xl">
              <p className="text-sm text-muted-foreground uppercase tracking-wide mb-4">
                You will be redirected in
              </p>
              
              {/* Countdown Number */}
              <div className="relative mb-6">
                <div className="countdown-number pulse-glow inline-block" data-testid="countdown-number">
                  {countdown}
                </div>
                <p className="text-lg text-muted-foreground mt-2">seconds</p>
              </div>

              {/* Destination Info */}
              <div className="bg-muted/30 rounded-lg p-4 mb-6">
                <p className="text-sm text-muted-foreground mb-1">Destination:</p>
                <p className="text-foreground font-medium truncate" data-testid="destination-url">
                  {linkInfo?.title || linkInfo?.original_url}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-1000 ease-linear"
                  style={{ width: `${((23 - countdown) / 23) * 100}%` }}
                  data-testid="countdown-progress"
                />
              </div>

              {/* Skip Button (appears in last 5 seconds) */}
              {countdown <= 5 && (
                <Button
                  onClick={() => window.location.href = linkInfo?.original_url}
                  className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground neon-glow"
                  data-testid="skip-btn"
                >
                  <span className="flex items-center gap-2">
                    Continue to Site <ExternalLink className="w-4 h-4" />
                  </span>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Native Ads (always visible in first phase) */}
          <NativeAdContainer adId="main-native" />

          {/* Additional Banner Ad */}
          {countdown <= 20 && countdown > 18 && (
            <BannerAdContainer adId="main-bottom" />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 border-t border-border text-center">
        <p className="text-xs text-muted-foreground">
          Powered by ShortNWait - Secure Link Monetization
        </p>
      </footer>
    </div>
  );
};

export default CountdownPage;
