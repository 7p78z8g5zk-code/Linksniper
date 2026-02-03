import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link2, Shield, BarChart3, Zap, ChevronRight } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center neon-border">
              <Link2 className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground">ShortNWait</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" data-testid="login-nav-btn">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button className="btn-skewed bg-primary hover:bg-primary/90 text-primary-foreground neon-glow" data-testid="signup-nav-btn">
                <span>Get Started</span>
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1762279389042-9439bfb6c155?crop=entropy&cs=srgb&fm=jpg&q=85)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary">Monetize Every Click</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-foreground mb-6 leading-tight">
            Shorten Links.
            <br />
            <span className="text-primary">Maximize Revenue.</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
            Transform your links into revenue streams with our secure link shortener. 
            Advanced anti-fraud protection and seamless ad integration built-in.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register">
              <Button 
                size="lg" 
                className="btn-skewed bg-primary hover:bg-primary/90 text-primary-foreground neon-glow px-8 py-6 text-lg"
                data-testid="hero-cta-btn"
              >
                <span className="flex items-center gap-2">
                  Start Free <ChevronRight className="w-5 h-5" />
                </span>
              </Button>
            </Link>
            <Link to="/login">
              <Button 
                variant="outline" 
                size="lg"
                className="btn-skewed border-primary/30 hover:bg-primary/10 px-8 py-6 text-lg"
                data-testid="hero-login-btn"
              >
                <span>Admin Login</span>
              </Button>
            </Link>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-20 max-w-xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">99.9%</div>
              <div className="text-sm text-muted-foreground">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">&lt;1s</div>
              <div className="text-sm text-muted-foreground">Redirect Speed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">100%</div>
              <div className="text-sm text-muted-foreground">Bot Protection</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Everything You Need
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Built for performance and revenue optimization
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card className="bg-card border-border hover:border-primary/30 group" data-testid="feature-card-shortening">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:neon-glow">
                  <Link2 className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">Smart Shortening</h3>
                <p className="text-muted-foreground">
                  Create custom short codes or let us generate unique ones. Track every click with detailed analytics.
                </p>
              </CardContent>
            </Card>
            
            {/* Feature 2 */}
            <Card className="bg-card border-border hover:border-primary/30 group" data-testid="feature-card-security">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:neon-glow">
                  <Shield className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">Anti-Fraud Protection</h3>
                <p className="text-muted-foreground">
                  Advanced bot detection and rate limiting. Protect your revenue from fraudulent clicks.
                </p>
              </CardContent>
            </Card>
            
            {/* Feature 3 */}
            <Card className="bg-card border-border hover:border-primary/30 group" data-testid="feature-card-analytics">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:neon-glow">
                  <BarChart3 className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">Real-Time Analytics</h3>
                <p className="text-muted-foreground">
                  Track clicks, unique visitors, device types, and bot attempts in real-time dashboard.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 bg-muted/20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
          </div>
          
          <div className="space-y-8">
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0 neon-glow">
                <span className="text-primary-foreground font-bold">1</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Create Short Link</h3>
                <p className="text-muted-foreground">Paste your long URL and get a short, monetized link instantly.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0 neon-glow">
                <span className="text-primary-foreground font-bold">2</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Share Your Link</h3>
                <p className="text-muted-foreground">Share across social media, blogs, or anywhere you want.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0 neon-glow">
                <span className="text-primary-foreground font-bold">3</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Earn From Ads</h3>
                <p className="text-muted-foreground">Visitors see a 15-second countdown with ads before redirect. You earn from every view.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">
            Ready to Monetize Your Links?
          </h2>
          <p className="text-muted-foreground mb-10 max-w-xl mx-auto">
            Join thousands of creators earning from their content. Start free today.
          </p>
          <Link to="/register">
            <Button 
              size="lg" 
              className="btn-skewed bg-primary hover:bg-primary/90 text-primary-foreground neon-glow px-10 py-6 text-lg"
              data-testid="cta-signup-btn"
            >
              <span className="flex items-center gap-2">
                Create Account <ChevronRight className="w-5 h-5" />
              </span>
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-primary" />
            <span className="font-bold text-foreground">ShortNWait</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {new Date().getFullYear()} ShortNWait. Secure Link Monetization.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
