import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Receipt, 
  BarChart3, 
  Plus, 
  Search, 
  Trash2, 
  ChevronRight, 
  AlertCircle,
  Stethoscope,
  Pill,
  TrendingUp,
  TrendingDown,
  History,
  Settings,
  X,
  CheckCircle2,
  Users,
  Calendar,
  Activity,
  ClipboardList,
  MessageSquare,
  LogIn,
  LogOut,
  User,
  MapPin,
  Phone,
  Mail,
  Heart,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { 
  Section, 
  Item, 
  Sale, 
  Expense, 
  DashboardStats, 
  ReorderSuggestion,
  User as UserType,
  Doctor,
  Appointment,
  Service,
  Demand,
  Inquiry
} from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Card = ({ children, className, ...props }: { children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden", className)} {...props}>
    {children}
  </div>
);

const Button = ({ 
  children, 
  variant = 'primary', 
  className, 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-50'
  };
  
  return (
    <button 
      className={cn(
        "px-4 py-2 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    className={cn(
      "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/50",
      className
    )}
    {...props}
  />
);

// --- Main App ---

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('Hospital');
  const [activeView, setActiveView] = useState<'dashboard' | 'pos' | 'inventory' | 'expenses' | 'reports' | 'doctors' | 'appointments' | 'services' | 'demands' | 'inquiries' | 'public'>('public');
  
  const [user, setUser] = useState<UserType | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ totalSales: 0, totalExpenses: 0, lowStockCount: 0 });
  const [suggestions, setSuggestions] = useState<ReorderSuggestion[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [demands, setDemands] = useState<Demand[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  // POS State
  const [cart, setCart] = useState<{ item: Item; quantity: number }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [globalDiscount, setGlobalDiscount] = useState(0);

  // Modal Logic
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showDemandModal, setShowDemandModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [itemsRes, salesRes, expensesRes, statsRes, suggestionsRes, doctorsRes, appointmentsRes, servicesRes, demandsRes, inquiriesRes] = await Promise.all([
        fetch(`/api/items?section=${activeSection}`).then(r => r.json()),
        fetch(`/api/sales?section=${activeSection}`).then(r => r.json()),
        fetch(`/api/expenses?section=${activeSection}`).then(r => r.json()),
        fetch(`/api/stats?section=${activeSection}`).then(r => r.json()),
        fetch(`/api/inventory/suggestions?section=${activeSection}`).then(r => r.json()),
        fetch('/api/doctors').then(r => r.json()),
        fetch('/api/appointments').then(r => r.json()),
        fetch('/api/services').then(r => r.json()),
        fetch('/api/demands').then(r => r.json()),
        fetch('/api/inquiries').then(r => r.json())
      ]);
      setItems(itemsRes);
      setSales(salesRes);
      setExpenses(expensesRes);
      setStats(statsRes);
      setSuggestions(suggestionsRes);
      setDoctors(doctorsRes);
      setAppointments(appointmentsRes);
      setServices(servicesRes);
      setDemands(demandsRes);
      setInquiries(inquiriesRes);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  async function handleAddItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      price: parseFloat(formData.get('price') as string),
      stock: parseInt(formData.get('stock') as string),
      unit: formData.get('unit'),
      min_stock: parseInt(formData.get('min_stock') as string),
      discount_pct: parseFloat(formData.get('discount_pct') as string) || 0,
      category: activeSection
    };

    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      setShowAddModal(false);
      fetchData();
    }
  }

  async function handleRecordExpense(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      description: formData.get('description'),
      amount: parseFloat(formData.get('amount') as string),
      date: formData.get('date'),
      section: activeSection
    };

    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      setShowExpenseModal(false);
      fetchData();
    }
  }

  async function deleteItem(id: number) {
    if (!confirm("Are you sure you want to delete this item?")) return;
    const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
    if (res.ok) fetchData();
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData))
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data);
      setShowLoginModal(false);
      setActiveView('dashboard');
    } else {
      alert("Invalid credentials");
    }
  }

  async function handleBookAppointment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData))
    });
    if (res.ok) {
      alert("Appointment booked successfully! We will contact you soon.");
      setShowAppointmentModal(false);
      fetchData();
    }
  }

  async function handleUpdateAppointmentStatus(id: number, status: string) {
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) fetchData();
  }

  async function handleUpdateDemandStatus(id: number, status: string) {
    const res = await fetch(`/api/demands/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) fetchData();
  }

  async function handleAddDoctor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch('/api/doctors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData))
    });
    if (res.ok) {
      setShowDoctorModal(false);
      fetchData();
    }
  }

  async function handleRequestDemand(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch('/api/demands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData))
    });
    if (res.ok) {
      setShowDemandModal(false);
      fetchData();
    }
  }

  useEffect(() => {
    fetchData();
  }, [activeSection]);

  const addToCart = (item: Item) => {
    if (item.stock <= 0) return;
    setCart(prev => {
      const existing = prev.find(i => i.item.id === item.id);
      if (existing) {
        return prev.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => prev.filter(i => i.item.id !== itemId));
  };

  const checkout = async () => {
    if (cart.length === 0) return;
    
    const subtotal = cart.reduce((acc, curr) => {
      const discountedPrice = curr.item.price * (1 - (curr.item.discount_pct / 100));
      return acc + (discountedPrice * curr.quantity);
    }, 0);
    
    const total = Math.max(0, subtotal - globalDiscount);
    
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          total,
          discount: globalDiscount,
          section: activeSection,
          items: cart.map(c => ({ 
            id: c.item.id, 
            quantity: c.quantity, 
            price: c.item.price * (1 - (c.item.discount_pct / 100)) 
          }))
        })
      });
      
      if (res.ok) {
        setCart([]);
        setGlobalDiscount(0);
        fetchData();
        alert("Sale completed successfully!");
      }
    } catch (error) {
      alert("Checkout failed");
    }
  };

  const filteredItems = items.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (activeView === 'public') {
    return (
      <>
        <PublicView 
          doctors={doctors} 
          services={services} 
          onBookAppointment={() => setShowAppointmentModal(true)}
          onLoginClick={() => setShowLoginModal(true)}
        />
        
        {showLoginModal && (
          <Modal title="Admin Login" onClose={() => setShowLoginModal(false)}>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Username</label>
                <Input name="username" required placeholder="admin" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                <Input name="password" type="password" required placeholder="••••••••" />
              </div>
              <div className="pt-4">
                <Button type="submit" className="w-full py-3">Login to Dashboard</Button>
              </div>
            </form>
          </Modal>
        )}

        {showAppointmentModal && (
          <Modal title="Book an Appointment" onClose={() => setShowAppointmentModal(false)}>
            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                <Input name="patient_name" required placeholder="John Doe" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                  <Input name="patient_email" type="email" required placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Phone</label>
                  <Input name="patient_phone" required placeholder="+92 300 1234567" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Select Doctor</label>
                <select name="doctor_id" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/50">
                  <option value="">Select a specialist</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Preferred Date</label>
                <Input name="appointment_date" type="datetime-local" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Message (Optional)</label>
                <textarea name="message" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/50 h-24"></textarea>
              </div>
              <div className="pt-4">
                <Button type="submit" className="w-full py-3">Confirm Booking</Button>
              </div>
            </form>
          </Modal>
        )}
      </>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
              <Stethoscope size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Ghulam Mustafa</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Hospital POS</p>
            </div>
          </div>

          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button 
              onClick={() => setActiveSection('Hospital')}
              className={cn(
                "flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2",
                activeSection === 'Hospital' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Stethoscope size={16} />
              Hospital
            </button>
            <button 
              onClick={() => setActiveSection('Pharmacy')}
              className={cn(
                "flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2",
                activeSection === 'Pharmacy' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Pill size={16} />
              Pharmacy
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')} 
          />
          {activeSection === 'Hospital' && (
            <NavItem 
              icon={<Calendar size={20} />} 
              label="Appointments" 
              active={activeView === 'appointments'} 
              onClick={() => setActiveView('appointments')} 
              badge={appointments.filter(a => a.status === 'pending').length || undefined}
            />
          )}
          <NavItem 
            icon={<Users size={20} />} 
            label="Doctors" 
            active={activeView === 'doctors'} 
            onClick={() => setActiveView('doctors')} 
          />
          <NavItem 
            icon={<ShoppingCart size={20} />} 
            label="Point of Sale" 
            active={activeView === 'pos'} 
            onClick={() => setActiveView('pos')} 
          />
          <NavItem 
            icon={<Package size={20} />} 
            label="Inventory" 
            active={activeView === 'inventory'} 
            onClick={() => setActiveView('inventory')} 
            badge={stats.lowStockCount > 0 ? stats.lowStockCount : undefined}
          />
          <NavItem 
            icon={<ClipboardList size={20} />} 
            label="Demands" 
            active={activeView === 'demands'} 
            onClick={() => setActiveView('demands')} 
            badge={demands.filter(d => d.status === 'pending').length || undefined}
          />
          <NavItem 
            icon={<Receipt size={20} />} 
            label="Expenses" 
            active={activeView === 'expenses'} 
            onClick={() => setActiveView('expenses')} 
          />
          <NavItem 
            icon={<MessageSquare size={20} />} 
            label="Inquiries" 
            active={activeView === 'inquiries'} 
            onClick={() => setActiveView('inquiries')} 
          />
          <NavItem 
            icon={<BarChart3 size={20} />} 
            label="Reports" 
            active={activeView === 'reports'} 
            onClick={() => setActiveView('reports')} 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => { setUser(null); setActiveView('public'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <Settings size={16} />
              </div>
              <div className="text-sm">
                <p className="font-semibold">Admin Panel</p>
                <p className="text-xs text-slate-500">System Settings</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900 capitalize">{activeView}</h2>
            <p className="text-sm text-slate-500">{activeSection} Section</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 w-64"
              />
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
              <span className="font-bold text-slate-600 text-sm">GM</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    title="Total Sales" 
                    value={`Rs. ${stats.totalSales.toLocaleString()}`} 
                    icon={<TrendingUp className="text-emerald-600" />} 
                    trend="+12.5%"
                    color="emerald"
                  />
                  <StatCard 
                    title="Total Expenses" 
                    value={`Rs. ${stats.totalExpenses.toLocaleString()}`} 
                    icon={<TrendingDown className="text-red-600" />} 
                    trend="+4.2%"
                    color="red"
                  />
                  <StatCard 
                    title="Low Stock Items" 
                    value={stats.lowStockCount.toString()} 
                    icon={<AlertCircle className="text-amber-600" />} 
                    trend="Requires attention"
                    color="amber"
                  />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-slate-800">Sales Overview</h3>
                      <select className="text-sm bg-slate-50 border-none rounded-lg px-2 py-1">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                      </select>
                    </div>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sales.slice(0, 10).reverse().map(s => ({ name: format(new Date(s.timestamp), 'MMM dd'), value: s.total }))}>
                          <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                          <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-slate-800">Recent Transactions</h3>
                      <Button variant="ghost" className="text-xs" onClick={() => setActiveView('reports')}>View All</Button>
                    </div>
                    <div className="space-y-4">
                      {sales.slice(0, 5).map((sale) => (
                        <div key={sale.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                              <Receipt size={18} />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">Transaction #{sale.id}</p>
                              <p className="text-xs text-slate-500">{format(new Date(sale.timestamp), 'MMM dd, hh:mm a')}</p>
                            </div>
                          </div>
                          <p className="font-bold text-emerald-600 text-sm">Rs. {sale.total}</p>
                        </div>
                      ))}
                      {sales.length === 0 && (
                        <div className="text-center py-8 text-slate-400">
                          <History size={48} className="mx-auto mb-2 opacity-20" />
                          <p>No transactions yet</p>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeView === 'pos' && (
              <motion.div 
                key="pos"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-8 h-full"
              >
                {/* Product Selection */}
                <div className="flex-1 flex flex-col gap-6">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <Input 
                      placeholder="Search items by name or ID..." 
                      className="pl-12 bg-white shadow-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-4">
                    {filteredItems.map((item) => (
                      <button 
                        key={item.id}
                        onClick={() => addToCart(item)}
                        disabled={item.stock <= 0}
                        className="group bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-500 hover:shadow-md transition-all text-left relative overflow-hidden disabled:opacity-60"
                      >
                        {item.stock <= item.min_stock && item.stock > 0 && (
                          <div className="absolute top-2 right-2 px-2 py-0.5 bg-amber-100 text-amber-600 text-[10px] font-bold rounded-full">
                            LOW
                          </div>
                        )}
                        {item.stock <= 0 && (
                          <div className="absolute inset-0 bg-slate-100/80 backdrop-blur-[1px] flex items-center justify-center z-10">
                            <span className="bg-slate-800 text-white text-xs font-bold px-3 py-1 rounded-full">OUT OF STOCK</span>
                          </div>
                        )}
                        <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">{item.unit}</p>
                        <h4 className="font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{item.name}</h4>
                        <div className="flex items-end justify-between">
                          <div>
                            {item.discount_pct > 0 && (
                              <p className="text-[10px] text-slate-400 line-through">Rs. {item.price}</p>
                            )}
                            <p className="font-bold text-lg text-indigo-600">
                              Rs. {item.price * (1 - (item.discount_pct / 100))}
                            </p>
                          </div>
                          <p className="text-xs text-slate-400">Stock: {item.stock}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cart / Checkout */}
                <div className="w-96 flex flex-col gap-6">
                  <Card className="flex-1 flex flex-col">
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <ShoppingCart size={18} className="text-indigo-600" />
                        Current Cart
                      </h3>
                      <span className="bg-indigo-100 text-indigo-600 text-xs font-bold px-2 py-1 rounded-lg">
                        {cart.length} Items
                      </span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {cart.map((item) => {
                        const discountedPrice = item.item.price * (1 - (item.item.discount_pct / 100));
                        return (
                          <div key={item.item.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                            <div className="flex-1">
                              <p className="font-bold text-sm">{item.item.name}</p>
                              <p className="text-xs text-slate-500">
                                Rs. {discountedPrice} x {item.quantity}
                                {item.item.discount_pct > 0 && (
                                  <span className="ml-2 text-emerald-600 font-bold">-{item.item.discount_pct}%</span>
                                )}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <p className="font-bold text-sm">Rs. {discountedPrice * item.quantity}</p>
                              <button 
                                onClick={() => removeFromCart(item.item.id)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {cart.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 py-20">
                          <ShoppingCart size={48} className="mb-4 opacity-20" />
                          <p className="text-sm">Your cart is empty</p>
                        </div>
                      )}
                    </div>

                    <div className="p-6 bg-slate-50/50 border-t border-slate-100 space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm text-slate-500">
                          <span>Subtotal</span>
                          <span>Rs. {cart.reduce((acc, curr) => acc + (curr.item.price * (1 - (curr.item.discount_pct / 100)) * curr.quantity), 0)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-sm text-slate-500 shrink-0">Global Discount (Rs.)</span>
                          <input 
                            type="number" 
                            className="w-24 text-right bg-white border border-slate-200 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-indigo-500/20"
                            value={globalDiscount}
                            onChange={(e) => setGlobalDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                          />
                        </div>
                        <div className="flex justify-between text-lg font-bold text-slate-900 pt-2 border-t border-slate-200">
                          <span>Total</span>
                          <span className="text-indigo-600">
                            Rs. {Math.max(0, cart.reduce((acc, curr) => acc + (curr.item.price * (1 - (curr.item.discount_pct / 100)) * curr.quantity), 0) - globalDiscount)}
                          </span>
                        </div>
                      </div>
                      
                      <Button 
                        className="w-full py-4 text-lg" 
                        disabled={cart.length === 0}
                        onClick={checkout}
                      >
                        Complete Sale
                      </Button>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeView === 'appointments' && (
              <motion.div 
                key="appointments"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Manage Appointments</h3>
                  <Button onClick={() => setShowAppointmentModal(true)}>
                    <Plus size={18} />
                    Book Appointment
                  </Button>
                </div>
                <Card>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Doctor</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appointments.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-800">{app.patient_name}</p>
                            <p className="text-xs text-slate-400">{app.patient_phone}</p>
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-700">{app.doctor_name || 'N/A'}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{format(new Date(app.appointment_date), 'MMM dd, yyyy hh:mm a')}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-1 text-[10px] font-bold rounded-full",
                              app.status === 'pending' ? "bg-amber-100 text-amber-600" : 
                              app.status === 'approved' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                            )}>
                              {app.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {app.status === 'pending' && (
                                <>
                                  <Button variant="ghost" className="p-2 h-auto text-emerald-600" onClick={() => handleUpdateAppointmentStatus(app.id, 'approved')}>
                                    <CheckCircle2 size={18} />
                                  </Button>
                                  <Button variant="ghost" className="p-2 h-auto text-red-600" onClick={() => handleUpdateAppointmentStatus(app.id, 'rejected')}>
                                    <X size={18} />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </motion.div>
            )}

            {activeView === 'doctors' && (
              <motion.div 
                key="doctors"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Hospital Doctors</h3>
                  <Button onClick={() => setShowDoctorModal(true)}>
                    <Plus size={18} />
                    Add Doctor
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {doctors.map((doc) => (
                    <Card key={doc.id} className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <img src={doc.image_url || `https://picsum.photos/seed/${doc.id}/100/100`} className="w-16 h-16 rounded-2xl object-cover" referrerPolicy="no-referrer" />
                        <div>
                          <h4 className="font-bold text-slate-900">{doc.name}</h4>
                          <p className="text-xs text-indigo-600 font-bold">{doc.specialization}</p>
                        </div>
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Experience</span>
                          <span className="font-bold text-slate-700">{doc.experience}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Status</span>
                          <span className={cn("font-bold", doc.status === 'active' ? "text-emerald-600" : "text-red-600")}>{doc.status}</span>
                        </div>
                      </div>
                      <Button variant="secondary" className="w-full text-xs py-2">Edit Profile</Button>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {activeView === 'demands' && (
              <motion.div 
                key="demands"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Demand Module</h3>
                  <Button onClick={() => setShowDemandModal(true)}>
                    <Plus size={18} />
                    Request Item
                  </Button>
                </div>
                <Card>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Item Requested</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quantity</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Requested By</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {demands.map((demand) => (
                        <tr key={demand.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-800">{demand.item_name}</td>
                          <td className="px-6 py-4 font-medium text-slate-600">{demand.quantity}</td>
                          <td className="px-6 py-4 text-sm text-slate-500">{demand.requested_by}</td>
                          <td className="px-6 py-4 text-sm text-slate-500">{format(new Date(demand.date), 'MMM dd, yyyy')}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-1 text-[10px] font-bold rounded-full",
                              demand.status === 'pending' ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"
                            )}>
                              {demand.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {demand.status === 'pending' && (
                              <Button variant="ghost" className="p-2 h-auto text-emerald-600" onClick={() => handleUpdateDemandStatus(demand.id, 'fulfilled')}>
                                <CheckCircle2 size={18} />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </motion.div>
            )}

            {activeView === 'inquiries' && (
              <motion.div 
                key="inquiries"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Patient Inquiries</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {inquiries.map((inq) => (
                    <Card key={inq.id} className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-slate-900">{inq.name}</h4>
                          <p className="text-xs text-slate-400">{inq.email}</p>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{format(new Date(inq.date), 'MMM dd')}</span>
                      </div>
                      <p className="text-xs font-bold text-indigo-600 mb-2">{inq.subject}</p>
                      <p className="text-sm text-slate-600 leading-relaxed">{inq.message}</p>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {activeView === 'inventory' && (
              <motion.div 
                key="inventory"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Low Stock Alerts & Suggestions */}
                {suggestions.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2 p-6 bg-amber-50 border-amber-200">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-amber-900 flex items-center gap-2">
                          <AlertCircle size={20} className="text-amber-600" />
                          Smart Reorder Suggestions
                        </h3>
                        <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded-lg">
                          {suggestions.length} Items Need Attention
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {suggestions.slice(0, 4).map(suggestion => (
                          <div key={suggestion.id} className="bg-white/60 p-3 rounded-xl border border-amber-100 flex items-center justify-between">
                            <div>
                              <p className="font-bold text-sm text-slate-800">{suggestion.name}</p>
                              <p className="text-xs text-slate-500">Stock: {suggestion.stock} {suggestion.unit}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-indigo-600">Order +{suggestion.suggestedQuantity}</p>
                              <span className={cn(
                                "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                                suggestion.priority === 'Urgent' ? "bg-red-100 text-red-600" : 
                                suggestion.priority === 'High' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                              )}>
                                {suggestion.priority}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                    
                    <Card className="p-6 bg-indigo-600 text-white border-none flex flex-col justify-center">
                      <BarChart3 size={32} className="mb-4 opacity-50" />
                      <h4 className="text-lg font-bold mb-2">Inventory Health</h4>
                      <p className="text-indigo-100 text-sm mb-4">
                        {stats.lowStockCount > 0 
                          ? `You have ${stats.lowStockCount} items below minimum stock level. Reordering is recommended to avoid service disruption.`
                          : "All inventory levels are currently healthy. No urgent reorders required."}
                      </p>
                      <Button variant="secondary" className="w-full" onClick={() => setActiveView('reports')}>
                        View Full Analysis
                      </Button>
                    </Card>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="relative w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <Input 
                      placeholder="Search inventory..." 
                      className="pl-10 bg-white"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button onClick={() => setShowAddModal(true)}>
                    <Plus size={18} />
                    Add New Item
                  </Button>
                </div>

                <Card>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Item Name</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Discount</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Unit</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase())).map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-800">{item.name}</p>
                            <p className="text-xs text-slate-400">ID: #{item.id}</p>
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-700">Rs. {item.price}</td>
                          <td className="px-6 py-4">
                            {item.discount_pct > 0 ? (
                              <span className="text-emerald-600 font-bold">{item.discount_pct}%</span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "font-bold",
                              item.stock <= item.min_stock ? "text-amber-600" : "text-slate-700"
                            )}>
                              {item.stock}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500">{item.unit}</td>
                          <td className="px-6 py-4">
                            {item.stock <= 0 ? (
                              <span className="px-2 py-1 bg-red-100 text-red-600 text-[10px] font-bold rounded-full">OUT OF STOCK</span>
                            ) : item.stock <= item.min_stock ? (
                              <span className="px-2 py-1 bg-amber-100 text-amber-600 text-[10px] font-bold rounded-full">LOW STOCK</span>
                            ) : (
                              <span className="px-2 py-1 bg-emerald-100 text-emerald-600 text-[10px] font-bold rounded-full">HEALTHY</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button variant="ghost" className="p-2 h-auto" onClick={() => deleteItem(item.id)}>
                                <Trash2 size={16} className="text-slate-400 hover:text-red-500" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </motion.div>
            )}

            {activeView === 'expenses' && (
              <motion.div 
                key="expenses"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Expense Tracking</h3>
                  <Button onClick={() => setShowExpenseModal(true)}>
                    <Plus size={18} />
                    Record Expense
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <Card>
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {expenses.map((expense) => (
                            <tr key={expense.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-4 text-sm text-slate-500">{format(new Date(expense.date), 'MMM dd, yyyy')}</td>
                              <td className="px-6 py-4 font-medium text-slate-800">{expense.description}</td>
                              <td className="px-6 py-4 text-right font-bold text-red-600">Rs. {expense.amount}</td>
                            </tr>
                          ))}
                          {expenses.length === 0 && (
                            <tr>
                              <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                                No expenses recorded for this section
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </Card>
                  </div>
                  
                  <div className="space-y-6">
                    <Card className="p-6 bg-indigo-600 text-white border-none">
                      <p className="text-indigo-100 text-sm font-medium mb-1">Total Expenses</p>
                      <h4 className="text-3xl font-bold mb-4">Rs. {stats.totalExpenses.toLocaleString()}</h4>
                      <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full bg-white w-2/3"></div>
                      </div>
                    </Card>
                    
                    <Card className="p-6">
                      <h4 className="font-bold text-slate-800 mb-4">Expense Categories</h4>
                      <div className="space-y-4">
                        <CategoryProgress label="Utilities" percent={45} color="bg-blue-500" />
                        <CategoryProgress label="Supplies" percent={30} color="bg-emerald-500" />
                        <CategoryProgress label="Maintenance" percent={15} color="bg-amber-500" />
                        <CategoryProgress label="Others" percent={10} color="bg-slate-400" />
                      </div>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {activeView === 'reports' && (
              <motion.div 
                key="reports"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Sales Reports</h3>
                  <div className="flex gap-2">
                    <Button variant="secondary">Export PDF</Button>
                    <Button variant="secondary">Export Excel</Button>
                  </div>
                </div>

                <Card>
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h4 className="font-bold text-slate-800">Transaction History</h4>
                    <div className="flex gap-4">
                      <Input type="date" className="py-1 px-3 text-sm w-auto" />
                      <Input type="date" className="py-1 px-3 text-sm w-auto" />
                    </div>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Sale ID</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Section</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Total Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-mono text-sm text-slate-500">#{sale.id.toString().padStart(6, '0')}</td>
                          <td className="px-6 py-4 text-sm text-slate-700">{format(new Date(sale.timestamp), 'MMM dd, yyyy hh:mm a')}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-1 text-[10px] font-bold rounded-full",
                              sale.section === 'Hospital' ? "bg-indigo-100 text-indigo-600" : "bg-emerald-100 text-emerald-600"
                            )}>
                              {sale.section.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right font-bold text-slate-900">Rs. {sale.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Modals */}
      {showAddModal && (
        <Modal title="Add New Inventory Item" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Item Name</label>
              <Input name="name" required placeholder="e.g. Paracetamol 500mg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Price (Rs.)</label>
                <Input name="price" type="number" step="0.01" required placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Initial Stock</label>
                <Input name="stock" type="number" required placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Unit</label>
                <Input name="unit" required placeholder="e.g. Tablet, Box, Service" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Discount (%)</label>
                <Input name="discount_pct" type="number" step="0.1" defaultValue="0" placeholder="0.0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Min. Stock Alert</label>
                <Input name="min_stock" type="number" defaultValue="5" />
              </div>
            </div>
            <div className="pt-4">
              <Button type="submit" className="w-full py-3">Add to Inventory</Button>
            </div>
          </form>
        </Modal>
      )}

      {showExpenseModal && (
        <Modal title="Record New Expense" onClose={() => setShowExpenseModal(false)}>
          <form onSubmit={handleRecordExpense} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
              <Input name="description" required placeholder="e.g. Electricity Bill, Cleaning Supplies" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Amount (Rs.)</label>
              <Input name="amount" type="number" step="0.01" required placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
              <Input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="pt-4">
              <Button type="submit" className="w-full py-3">Record Expense</Button>
            </div>
          </form>
        </Modal>
      )}

      {showDoctorModal && (
        <Modal title="Add New Doctor" onClose={() => setShowDoctorModal(false)}>
          <form onSubmit={handleAddDoctor} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Doctor Name</label>
              <Input name="name" required placeholder="Dr. Sarah Johnson" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Specialization</label>
              <Input name="specialization" required placeholder="Cardiology" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Experience</label>
              <Input name="experience" required placeholder="10 Years" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Image URL (Optional)</label>
              <Input name="image_url" placeholder="https://..." />
            </div>
            <div className="pt-4">
              <Button type="submit" className="w-full py-3">Add Doctor</Button>
            </div>
          </form>
        </Modal>
      )}

      {showDemandModal && (
        <Modal title="Request Medical Item" onClose={() => setShowDemandModal(false)}>
          <form onSubmit={handleRequestDemand} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Item Name</label>
              <Input name="item_name" required placeholder="e.g. Surgical Masks" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Quantity</label>
              <Input name="quantity" type="number" required placeholder="100" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Requested By</label>
              <Input name="requested_by" required placeholder="ER Department" />
            </div>
            <div className="pt-4">
              <Button type="submit" className="w-full py-3">Submit Request</Button>
            </div>
          </form>
        </Modal>
      )}

      {showAppointmentModal && (
        <Modal title="Book an Appointment" onClose={() => setShowAppointmentModal(false)}>
          <form onSubmit={handleBookAppointment} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
              <Input name="patient_name" required placeholder="John Doe" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                <Input name="patient_email" type="email" required placeholder="john@example.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Phone</label>
                <Input name="patient_phone" required placeholder="+92 300 1234567" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Select Doctor</label>
              <select name="doctor_id" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/50">
                <option value="">Select a specialist</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Preferred Date</label>
              <Input name="appointment_date" type="datetime-local" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Message (Optional)</label>
              <textarea name="message" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/50 h-24"></textarea>
            </div>
            <div className="pt-4">
              <Button type="submit" className="w-full py-3">Confirm Booking</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// --- Sub-components ---

function NavItem({ icon, label, active, onClick, badge }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, badge?: number }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all",
        active 
          ? "bg-indigo-50 text-indigo-600" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <div className="flex items-center gap-3">
        {icon}
        {label}
      </div>
      {badge !== undefined && (
        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ title, value, icon, trend, color }: { title: string, value: string, icon: React.ReactNode, trend: string, color: 'emerald' | 'red' | 'amber' }) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    amber: "bg-amber-50 text-amber-600"
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", colors[color])}>
          {icon}
        </div>
        <span className={cn("text-xs font-bold px-2 py-1 rounded-lg", colors[color])}>
          {trend}
        </span>
      </div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
    </Card>
  );
}

function CategoryProgress({ label, percent, color }: { label: string, percent: number, color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-semibold">
        <span className="text-slate-600">{label}</span>
        <span className="text-slate-400">{percent}%</span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string, children: React.ReactNode, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-lg text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function PublicView({ 
  doctors, 
  services, 
  onBookAppointment, 
  onLoginClick 
}: { 
  doctors: Doctor[], 
  services: Service[], 
  onBookAppointment: () => void,
  onLoginClick: () => void
}) {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
              <Stethoscope size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Ghulam Mustafa</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Hospital</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Services</a>
            <a href="#doctors" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Doctors</a>
            <a href="#contact" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Contact</a>
            <Button onClick={onBookAppointment}>Book Appointment</Button>
            <Button variant="ghost" onClick={onLoginClick}>Admin Login</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-6 bg-gradient-to-b from-indigo-50/50 to-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <span className="px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full text-sm font-bold">
              Trusted Healthcare in Your City
            </span>
            <h2 className="text-5xl lg:text-6xl font-black text-slate-900 leading-tight">
              Compassionate Care, <br />
              <span className="text-indigo-600">Advanced Medicine.</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed max-w-lg">
              Ghulam Mustafa Hospital provides world-class healthcare services with a team of expert doctors and state-of-the-art facilities.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button className="px-8 py-4 text-lg" onClick={onBookAppointment}>Book Your Visit</Button>
              <div className="flex items-center gap-4 px-6 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Emergency Call</p>
                  <p className="font-bold text-slate-900">+92 300 1234567</p>
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-indigo-600/5 rounded-[40px] blur-2xl"></div>
            <img 
              src="https://picsum.photos/seed/hospital/800/600" 
              alt="Hospital" 
              className="relative rounded-[32px] shadow-2xl border-8 border-white"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center">
                <ShieldCheck size={28} />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900">100%</p>
                <p className="text-xs font-bold text-slate-400 uppercase">Patient Satisfaction</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h3 className="text-3xl font-black text-slate-900">Our Specialized Services</h3>
            <p className="text-slate-500 font-medium">We offer a wide range of medical services to ensure the best health outcomes for our patients.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.length > 0 ? services.map((service) => (
              <Card key={service.id} className="p-8 hover:border-indigo-200 hover:shadow-lg transition-all group">
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Activity size={28} />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{service.name}</h4>
                <p className="text-slate-500 text-sm leading-relaxed">{service.description}</p>
              </Card>
            )) : (
              [1,2,3,4].map(i => (
                <Card key={i} className="p-8">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl mb-6"></div>
                  <div className="h-6 w-3/4 bg-slate-50 rounded-lg mb-3"></div>
                  <div className="h-20 w-full bg-slate-50 rounded-lg"></div>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Doctors Section */}
      <section id="doctors" className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="space-y-4">
              <h3 className="text-3xl font-black text-slate-900">Meet Our Expert Doctors</h3>
              <p className="text-slate-500 font-medium">Our team of highly qualified specialists is here to help you.</p>
            </div>
            <Button variant="secondary" className="px-8">View All Doctors</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {doctors.length > 0 ? doctors.map((doctor) => (
              <Card key={doctor.id} className="group">
                <div className="aspect-[4/5] overflow-hidden">
                  <img 
                    src={doctor.image_url || `https://picsum.photos/seed/${doctor.id}/400/500`} 
                    alt={doctor.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">{doctor.specialization}</p>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">{doctor.name}</h4>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock size={14} />
                      <span className="text-xs font-bold">{doctor.experience} Exp</span>
                    </div>
                    <Button variant="ghost" className="p-2 h-auto rounded-lg" onClick={onBookAppointment}>
                      <Calendar size={18} />
                    </Button>
                  </div>
                </div>
              </Card>
            )) : (
              [1,2,3,4].map(i => (
                <Card key={i} className="h-96 bg-slate-100 animate-pulse"></Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-white py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                <Stethoscope size={24} />
              </div>
              <h1 className="font-bold text-lg leading-tight">Ghulam Mustafa</h1>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Providing exceptional healthcare services with a focus on patient comfort and advanced medical treatments.
            </p>
            <div className="flex gap-4">
              {/* Social Icons */}
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Our Services</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Doctors</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6">Contact Info</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li className="flex items-center gap-3">
                <MapPin size={18} className="text-indigo-500" />
                Ghulam Mustafa Hospital, City Center
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-indigo-500" />
                +92 300 1234567
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-indigo-500" />
                info@gmhospital.com
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6">Newsletter</h4>
            <p className="text-sm text-slate-400 mb-4">Subscribe to get latest health tips and news.</p>
            <div className="flex gap-2">
              <Input placeholder="Email" className="bg-slate-800 border-slate-700 text-white" />
              <Button>Join</Button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-slate-800 text-center text-xs text-slate-500">
          &copy; 2026 Ghulam Mustafa Hospital. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
