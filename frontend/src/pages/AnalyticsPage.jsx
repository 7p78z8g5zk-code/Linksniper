import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link2, MousePointer, Users, Shield, Smartphone, Monitor, Tablet, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = BACKEND_URL + '/api';

const StatCard = ({ icon: Icon, value, label, iconColor }) => (
  <Card className="bg-card border-border">
    <CardContent className="p-6">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </div>
    </CardContent>
  </Card>
);

const DeviceCard = ({ icon: Icon, value, label, iconClass }) => (
  <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/30">
    <Icon className={`w-8 h-8 ${iconClass}`} />
    <div>
      <p className="text-xl font-bold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  </div>
);

const TopLinkItem = ({ link, index }) => (
  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
    <div className="flex items-center gap-3">
      <span className="text-lg font-bold text-primary">#{index + 1}</span>
      <div>
        <p className="font-medium text-foreground">{link.title || link.short_code}</p>
        <p className="text-sm text-muted-foreground font-mono">/go/{link.short_code}</p>
      </div>
    </div>
    <div className="text-right">
      <p className="text-xl font-bold text-foreground">{link.clicks}</p>
      <p className="text-xs text-muted-foreground">clicks</p>
    </div>
  </div>
);

const AnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { getAuthHeaders } = useAuth();

  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(API + '/stats', { headers: getAuthHeaders() });
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  if (!stats) {
    return <div className="text-center py-16 text-muted-foreground">No analytics data</div>;
  }

  const deviceStats = stats.device_stats || {};
  const desktopCount = deviceStats.desktop || 0;
  const mobileCount = deviceStats.mobile || 0;
  const tabletCount = deviceStats.tablet || 0;
  const topLinks = stats.top_links || [];

  return (
    <div className="space-y-6" data-testid="analytics-page">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground">Track your link performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-testid="stat-total-links">
          <StatCard icon={Link2} value={stats.total_links} label="Total Links" iconColor="bg-primary/10 text-primary" />
        </div>
        <div data-testid="stat-total-clicks">
          <StatCard icon={MousePointer} value={stats.total_clicks} label="Total Clicks" iconColor="bg-green-500/10 text-green-500" />
        </div>
        <div data-testid="stat-unique-visitors">
          <StatCard icon={Users} value={stats.unique_visitors} label="Unique Visitors" iconColor="bg-blue-500/10 text-blue-500" />
        </div>
        <div data-testid="stat-bot-clicks">
          <StatCard icon={Shield} value={stats.bot_clicks} label="Bot Clicks" iconColor="bg-red-500/10 text-red-500" />
        </div>
      </div>

      <Card className="bg-card border-border" data-testid="device-stats">
        <CardHeader>
          <CardTitle className="text-lg">Device Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <DeviceCard icon={Monitor} value={desktopCount} label="Desktop" iconClass="text-primary" />
            <DeviceCard icon={Smartphone} value={mobileCount} label="Mobile" iconClass="text-green-500" />
            <DeviceCard icon={Tablet} value={tabletCount} label="Tablet" iconClass="text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border" data-testid="top-links">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Top Links
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topLinks.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No data yet</p>
          ) : (
            <div className="space-y-3">
              {topLinks.map((link, i) => (
                <TopLinkItem key={link.short_code} link={link} index={i} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsPage;
