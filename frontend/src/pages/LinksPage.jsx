import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Link2, Plus, Copy, Trash2, ExternalLink, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LinksPage = () => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [creating, setCreating] = useState(false);
  const { getAuthHeaders } = useAuth();

  const fetchLinks = async () => {
    try {
      const response = await axios.get(`${API}/links`, {
        headers: getAuthHeaders()
      });
      setLinks(response.data);
    } catch (error) {
      toast.error('Failed to fetch links');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      await axios.post(`${API}/links`, {
        original_url: newUrl,
        title: newTitle || undefined,
        custom_code: customCode || undefined
      }, { headers: getAuthHeaders() });
      
      toast.success('Link created successfully!');
      setCreateOpen(false);
      setNewUrl('');
      setNewTitle('');
      setCustomCode('');
      fetchLinks();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create link');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (linkId) => {
    if (!window.confirm('Delete this link?')) return;
    try {
      await axios.delete(`${API}/links/${linkId}`, { headers: getAuthHeaders() });
      toast.success('Link deleted');
      fetchLinks();
    } catch (error) {
      toast.error('Failed to delete link');
    }
  };

  const handleToggle = async (linkId) => {
    try {
      await axios.patch(`${API}/links/${linkId}/toggle`, {}, { headers: getAuthHeaders() });
      fetchLinks();
    } catch (error) {
      toast.error('Failed to toggle link');
    }
  };

  const copyLink = (shortCode) => {
    navigator.clipboard.writeText(`${window.location.origin}/go/${shortCode}`);
    toast.success('Link copied!');
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-primary">Loading...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Links</h1>
          <p className="text-muted-foreground">Manage your shortened links</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow" data-testid="create-link-btn">
              <Plus className="w-4 h-4 mr-2" />Create Link
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle>Create New Link</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="url">Destination URL *</Label>
                <Input id="url" type="url" placeholder="https://example.com" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} required className="bg-background" data-testid="create-url-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title (optional)</Label>
                <Input id="title" type="text" placeholder="My link" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="bg-background" data-testid="create-title-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Custom Code (optional)</Label>
                <Input id="code" type="text" placeholder="my-link" value={customCode} onChange={(e) => setCustomCode(e.target.value)} className="bg-background" data-testid="create-code-input" />
              </div>
              <Button type="submit" disabled={creating} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="create-submit-btn">
                {creating ? 'Creating...' : 'Create Link'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {links.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Link2 className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No links yet</h3>
            <p className="text-muted-foreground mb-4">Create your first short link</p>
            <Button onClick={() => setCreateOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="create-first-link-btn">
              <Plus className="w-4 h-4 mr-2" />Create First Link
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {links.map((link) => (
            <Card key={link.id} className="bg-card border-border hover:border-primary/30" data-testid={`link-card-${link.short_code}`}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-foreground truncate">{link.title}</h3>
                      <Badge variant={link.is_active ? "default" : "secondary"} className={link.is_active ? "bg-green-500/20 text-green-500" : ""}>
                        {link.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-primary mb-1">
                      <span className="font-mono">{window.location.origin}/go/{link.short_code}</span>
                      <button onClick={() => copyLink(link.short_code)} className="hover:text-primary/80" data-testid={`copy-link-${link.short_code}`}>
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{link.original_url}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-foreground">{link.clicks}</p>
                      <p className="text-xs text-muted-foreground">Clicks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{link.unique_clicks}</p>
                      <p className="text-xs text-muted-foreground">Unique</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleToggle(link.id)} data-testid={`toggle-link-${link.short_code}`}>
                      {link.is_active ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5 text-muted-foreground" />}
                    </Button>
                    <a href={`/go/${link.short_code}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" data-testid={`preview-link-${link.short_code}`}><ExternalLink className="w-5 h-5" /></Button>
                    </a>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(link.id)} className="text-destructive hover:text-destructive" data-testid={`delete-link-${link.short_code}`}>
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LinksPage;
