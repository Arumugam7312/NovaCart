import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, LogOut, LayoutDashboard, Heart, Wallet, Settings, Package, ChevronRight, Star, Filter, ArrowRight, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { useAuthStore, useCartStore, useWishlistStore } from './store';
import { cn, formatPrice } from './lib/utils';
import { OrderTracker } from './components/OrderTracker';
import { DeveloperDashboard } from './components/DeveloperDashboard';
import { io } from 'socket.io-client';

// --- Components ---

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const { items } = useCartStore();
  const navigate = useNavigate();
  const [search, setSearch] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Package className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">NovaCart</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </form>

          <div className="flex items-center gap-4">
            <Link to="/products" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors">Shop</Link>
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {items.length > 0 && (
                <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {items.length}
                </span>
              )}
            </Link>
            {user ? (
              <div className="flex items-center gap-3">
                <Link 
                  to={user.role === 'ADMIN' ? '/admin' : user.role === 'DEVELOPER' ? '/developer' : '/dashboard'} 
                  className="p-2 text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  <User className="w-6 h-6" />
                </Link>
                <button onClick={() => { logout(); navigate('/'); }} className="p-2 text-gray-600 hover:text-red-600 transition-colors">
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-indigo-700 transition-all shadow-sm">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Shop</h3>
          <ul className="space-y-2">
            <li><Link to="/products" className="text-gray-500 hover:text-indigo-600 text-sm">All Products</Link></li>
            <li><Link to="/products?category=electronics" className="text-gray-500 hover:text-indigo-600 text-sm">Electronics</Link></li>
            <li><Link to="/products?category=fashion" className="text-gray-500 hover:text-indigo-600 text-sm">Fashion</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Support</h3>
          <ul className="space-y-2">
            <li><a href="#" className="text-gray-500 hover:text-indigo-600 text-sm">Shipping Policy</a></li>
            <li><a href="#" className="text-gray-500 hover:text-indigo-600 text-sm">Returns & Refunds</a></li>
            <li><a href="#" className="text-gray-500 hover:text-indigo-600 text-sm">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Company</h3>
          <ul className="space-y-2">
            <li><a href="#" className="text-gray-500 hover:text-indigo-600 text-sm">About Us</a></li>
            <li><a href="#" className="text-gray-500 hover:text-indigo-600 text-sm">Contact</a></li>
            <li><a href="#" className="text-gray-500 hover:text-indigo-600 text-sm">Careers</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Newsletter</h3>
          <p className="text-sm text-gray-500 mb-4">Get the latest updates on new products and upcoming sales.</p>
          <div className="flex gap-2">
            <input type="email" placeholder="Email address" className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-all">Join</button>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-sm text-gray-400">© 2026 NovaCart. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="text-gray-400 hover:text-indigo-600"><X className="w-5 h-5" /></a>
          <a href="#" className="text-gray-400 hover:text-indigo-600"><Package className="w-5 h-5" /></a>
        </div>
      </div>
    </div>
  </footer>
);

// --- Pages ---

const HomePage = () => {
  const [products, setProducts] = React.useState<any[]>([]);

  React.useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(setProducts);

    const socket = io();
    socket.on('product-updated', (updatedProduct: any) => {
      setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    });
    socket.on('product-deleted', (productId: string) => {
      setProducts(prev => prev.filter(p => p.id !== productId));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center overflow-hidden bg-gray-900">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/seed/ecommerce/1920/1080?blur=2"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-widest text-indigo-400 uppercase bg-indigo-400/10 rounded-full">
              New Collection 2026
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
              Elevate Your <span className="text-indigo-400">Lifestyle</span> with NovaCart.
            </h1>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
              Discover a curated selection of premium electronics and fashion designed for the modern individual.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="bg-indigo-600 text-white px-8 py-4 rounded-full font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2">
                Shop Now <ArrowRight className="w-5 h-5" />
              </Link>
              <a href="#featured" className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-full font-bold hover:bg-white/20 transition-all">
                View Deals
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="featured" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
            <p className="text-gray-500">Handpicked items just for you.</p>
          </div>
          <Link to="/products" className="text-indigo-600 font-bold flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Link to="/products?category=electronics" className="group relative h-80 rounded-3xl overflow-hidden shadow-xl">
              <img src="https://picsum.photos/seed/tech/800/600" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                <h3 className="text-2xl font-bold text-white mb-2">Electronics</h3>
                <p className="text-gray-300 text-sm">Cutting-edge gadgets and accessories.</p>
              </div>
            </Link>
            <Link to="/products?category=fashion" className="group relative h-80 rounded-3xl overflow-hidden shadow-xl">
              <img src="https://picsum.photos/seed/fashion/800/600" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                <h3 className="text-2xl font-bold text-white mb-2">Fashion</h3>
                <p className="text-gray-300 text-sm">Trend-setting apparel and footwear.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const ProductCard = ({ product }: { product: any }) => {
  const { token } = useAuthStore();
  const { items: wishlist, toggleItem } = useWishlistStore();
  const { setItems: setCartItems } = useCartStore();
  const navigate = useNavigate();
  const images = JSON.parse(product.images);
  const isWishlisted = wishlist.some(i => i.id === product.id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!token) return navigate('/login');
    const res = await fetch('/api/wishlist/toggle', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.ok) {
      toggleItem(product);
    }
  };

  const addToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!token) return navigate('/login');
    const res = await fetch('/api/cart/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });
    if (res.ok) {
      const cartRes = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const cartData = await cartRes.json();
      setCartItems(cartData.items);
      alert('Added to cart!');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-2xl hover:shadow-indigo-600/5 transition-all duration-300"
    >
      <Link to={`/products/${product.id}`} className="block relative aspect-[4/5] overflow-hidden">
        <img
          src={images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4">
          <button 
            onClick={handleWishlist}
            className={cn(
              "p-2 backdrop-blur-md rounded-full transition-colors shadow-sm",
              isWishlisted ? "bg-red-500 text-white" : "bg-white/80 text-gray-400 hover:text-red-500"
            )}
          >
            <Heart className={cn("w-5 h-5", isWishlisted && "fill-current")} />
          </button>
        </div>
      </Link>
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <Link to={`/products/${product.id}`} className="text-lg font-bold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1">
            {product.name}
          </Link>
          <div className="flex items-center gap-1 text-amber-400">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-xs font-bold text-gray-600">{product.rating}</span>
          </div>
        </div>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{product.description}</p>
        <div className="flex justify-between items-center">
          <span className="text-xl font-extrabold text-indigo-600">{formatPrice(product.price)}</span>
          <button 
            onClick={addToCart}
            className="bg-gray-900 text-white p-2.5 rounded-xl hover:bg-indigo-600 transition-all shadow-lg shadow-gray-900/10"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const LoginPage = () => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.token) {
      setAuth(data.user, data.token);
      navigate('/');
    } else {
      alert(data.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-indigo-600/5 border border-gray-100"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-600/20">
            <Package className="text-white w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
          <p className="text-gray-500 mt-2">Sign in to your NovaCart account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
            Sign In
          </button>
        </form>
        <p className="text-center mt-8 text-sm text-gray-500">
          Don't have an account? <Link to="/register" className="text-indigo-600 font-bold hover:underline">Create one</Link>
        </p>
      </motion.div>
    </div>
  );
};

const CartPage = () => {
  const { token } = useAuthStore();
  const { items, setItems } = useCartStore();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!token) return;
    fetch('/api/cart', {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => res.json()).then(data => setItems(data.items));
  }, [token]);

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async () => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ paymentMethod: 'CARD' }),
    });
    if (res.ok) {
      alert('Order placed successfully!');
      setItems([]);
      navigate('/dashboard');
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingCart className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-all">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-10">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => {
            const images = JSON.parse(item.product.images);
            return (
              <div key={item.id} className="flex gap-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0">
                  <img src={images[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{item.product.name}</h3>
                  <p className="text-sm text-gray-500 mb-2">Quantity: {item.quantity}</p>
                  <p className="text-indigo-600 font-bold">{formatPrice(item.product.price)}</p>
                </div>
                <button className="text-gray-400 hover:text-red-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl h-fit">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h3>
          <div className="space-y-4 mb-8">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="border-t border-gray-100 pt-4 flex justify-between text-lg font-bold text-gray-900">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user, token } = useAuthStore();
  const { items: wishlist, setItems: setWishlist } = useWishlistStore();
  const [orders, setOrders] = React.useState<any[]>([]);
  const [activeTab, setActiveTab] = React.useState('overview');

  React.useEffect(() => {
    if (!token) return;
    fetch('/api/orders', {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => res.json()).then(setOrders);
    fetch('/api/wishlist', {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => res.json()).then(setWishlist);
  }, [token]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 space-y-2">
          <div className="p-6 bg-indigo-600 rounded-3xl text-white mb-8">
            <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">Welcome back,</p>
            <h2 className="text-xl font-bold">{user?.name}</h2>
          </div>
          <nav className="space-y-1">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
              { id: 'orders', icon: Package, label: 'My Orders' },
              { id: 'wishlist', icon: Heart, label: 'Wishlist' },
              { id: 'wallet', icon: Wallet, label: 'Wallet' },
              { id: 'settings', icon: Settings, label: 'Settings' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold",
                  activeTab === tab.id ? "bg-gray-50 text-indigo-600" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <tab.icon className="w-5 h-5" /> {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 space-y-12">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Total Orders</p>
                  <h3 className="text-3xl font-bold text-gray-900">{orders.length}</h3>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Wallet Balance</p>
                  <h3 className="text-3xl font-bold text-gray-900">{formatPrice(user?.walletBalance || 0)}</h3>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Wishlist Items</p>
                  <h3 className="text-3xl font-bold text-gray-900">{wishlist.length}</h3>
                </div>
              </div>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Orders</h2>
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                        <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                        <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total</th>
                        <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-8 py-6 font-mono text-sm text-gray-600">#{order.id.slice(0, 8)}</td>
                          <td className="px-8 py-6 text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td className="px-8 py-6">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                              order.status === 'PENDING' ? "bg-amber-100 text-amber-700" :
                              order.status === 'SHIPPED' ? "bg-blue-100 text-blue-700" :
                              order.status === 'DELIVERED' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                            )}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-8 py-6 font-bold text-gray-900">{formatPrice(order.finalAmount)}</td>
                          <td className="px-8 py-6">
                            <Link 
                              to={`/orders/${order.id}/track`}
                              className="inline-flex items-center gap-1 text-indigo-600 font-bold hover:underline"
                            >
                              Track <ChevronRight className="w-4 h-4" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-8 py-12 text-center text-gray-400 italic">No orders found yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'orders' && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order History</h2>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-6 font-mono text-sm text-gray-600">#{order.id.slice(0, 8)}</td>
                        <td className="px-8 py-6 text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td className="px-8 py-6">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            order.status === 'PENDING' ? "bg-amber-100 text-amber-700" :
                            order.status === 'SHIPPED' ? "bg-blue-100 text-blue-700" :
                            order.status === 'DELIVERED' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                          )}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-8 py-6 font-bold text-gray-900">{formatPrice(order.finalAmount)}</td>
                        <td className="px-8 py-6">
                          <Link 
                            to={`/orders/${order.id}/track`}
                            className="inline-flex items-center gap-1 text-indigo-600 font-bold hover:underline"
                          >
                            Track <ChevronRight className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'wishlist' && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Wishlist</h2>
              {wishlist.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {wishlist.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
                  <Heart className="w-12 h-12 text-gray-200 mx-auto mb-6" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Wishlist is empty</h3>
                  <p className="text-gray-500 mb-8">Save items you like for later.</p>
                  <Link to="/products" className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-all">
                    Browse Products
                  </Link>
                </div>
              )}
            </section>
          )}

          {(activeTab === 'wallet' || activeTab === 'settings') && (
            <div className="bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
              <Settings className="w-12 h-12 text-gray-200 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Coming Soon</h3>
              <p className="text-gray-500">We are working on this feature.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (data.token) {
      setAuth(data.user, data.token);
      navigate('/');
    } else {
      alert(data.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-indigo-600/5 border border-gray-100"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-600/20">
            <Package className="text-white w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
          <p className="text-gray-500 mt-2">Join NovaCart today</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="John Doe"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
            Sign Up
          </button>
        </form>
        <p className="text-center mt-8 text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

const ProductListingPage = () => {
  const [products, setProducts] = React.useState<any[]>([]);
  const [categories, setCategories] = React.useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState('');
  const location = useLocation();

  React.useEffect(() => {
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const category = params.get('category');
    const search = params.get('search');
    
    if (category) setSelectedCategory(category);
    
    let url = '/api/products?';
    if (selectedCategory) url += `category=${selectedCategory}&`;
    if (search) url += `search=${search}&`;
    
    fetch(url).then(res => res.json()).then(setProducts);
  }, [selectedCategory, location.search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Filter className="w-5 h-5" /> Categories
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={cn(
                  "w-full text-left px-4 py-2 rounded-xl text-sm transition-all",
                  selectedCategory === '' ? "bg-indigo-600 text-white font-bold" : "text-gray-500 hover:bg-gray-50"
                )}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "w-full text-left px-4 py-2 rounded-xl text-sm transition-all",
                    selectedCategory === cat.id ? "bg-indigo-600 text-white font-bold" : "text-gray-500 hover:bg-gray-50"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'All Products'}
              <span className="ml-2 text-sm font-normal text-gray-400">({products.length} items)</span>
            </h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

const ProductDetailsPage = () => {
  const { id } = useParams();
  const [product, setProduct] = React.useState<any>(null);
  const { token } = useAuthStore();
  const { setItems } = useCartStore();
  const navigate = useNavigate();

  React.useEffect(() => {
    fetch(`/api/products/${id}`).then(res => res.json()).then(setProduct);
  }, [id]);

  const addToCart = async () => {
    if (!token) return navigate('/login');
    const res = await fetch('/api/cart/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });
    if (res.ok) {
      const cartRes = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const cartData = await cartRes.json();
      setItems(cartData.items);
      alert('Added to cart!');
    }
  };

  if (!product) return <div className="p-20 text-center">Loading...</div>;

  const images = JSON.parse(product.images);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        <div className="space-y-4">
          <div className="aspect-square rounded-[3rem] overflow-hidden bg-gray-50 border border-gray-100 shadow-xl">
            <img src={images[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
        </div>
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-full">
                {product.category.name}
              </span>
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-bold text-gray-900">{product.rating}</span>
                <span className="text-sm text-gray-400 font-normal">(120 reviews)</span>
              </div>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{product.name}</h1>
            <p className="text-3xl font-extrabold text-indigo-600">{formatPrice(product.price)}</p>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-gray-900">Description</h3>
            <p className="text-gray-500 leading-relaxed">{product.description}</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={addToCart}
              className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" /> Add to Cart
            </button>
            <button className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-red-500 transition-all">
              <Heart className="w-6 h-6" />
            </button>
          </div>

          <div className="border-t border-gray-100 pt-8 grid grid-cols-2 gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <Package className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Availability</p>
                <p className="text-sm font-bold text-gray-900">{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Warranty</p>
                <p className="text-sm font-bold text-gray-900">1 Year NovaCare</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { token } = useAuthStore();
  const [stats, setStats] = React.useState<any>(null);
  const [orders, setOrders] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [categories, setCategories] = React.useState<any[]>([]);
  const [coupons, setCoupons] = React.useState<any[]>([]);
  const [activeTab, setActiveTab] = React.useState('overview');
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [showCouponModal, setShowCouponModal] = React.useState(false);
  const [newProduct, setNewProduct] = React.useState({
    name: '', description: '', price: '', stock: '', categoryId: '', images: ['https://picsum.photos/seed/new/800/600']
  });
  const [newCoupon, setNewCoupon] = React.useState({
    code: '', discount: '', type: 'PERCENTAGE', expiryDate: ''
  });

  React.useEffect(() => {
    if (!token) return;
    fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()).then(setStats);
    fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()).then(setOrders);
    fetch('/api/admin/coupons', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()).then(setCoupons);
    fetch('/api/products').then(res => res.json()).then(setProducts);
    fetch('/api/categories').then(res => res.json()).then(setCategories);

    const socket = io();
    socket.on('stats-updated', (newStats: any) => {
      setStats(newStats);
    });
    socket.on('product-updated', (updatedProduct: any) => {
      setProducts(prev => {
        const exists = prev.find(p => p.id === updatedProduct.id);
        if (exists) return prev.map(p => p.id === updatedProduct.id ? updatedProduct : p);
        return [...prev, updatedProduct];
      });
    });
    socket.on('product-deleted', (productId: string) => {
      setProducts(prev => prev.filter(p => p.id !== productId));
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newProduct),
    });
    if (res.ok) {
      const p = await res.json();
      setProducts([...products, p]);
      setShowAddModal(false);
      setNewProduct({ name: '', description: '', price: '', stock: '', categoryId: '', images: ['https://picsum.photos/seed/new/800/600'] });
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm('Are you sure?')) return;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setProducts(products.filter(p => p.id !== productId));
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newCoupon),
    });
    if (res.ok) {
      const c = await res.json();
      setCoupons([...coupons, c]);
      setShowCouponModal(false);
      setNewCoupon({ code: '', discount: '', type: 'PERCENTAGE', expiryDate: '' });
    }
  };

  const deleteCoupon = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    const res = await fetch(`/api/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setCoupons(coupons.filter(c => c.id !== id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 space-y-2">
          <div className="p-6 bg-gray-900 rounded-3xl text-white mb-8">
            <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">Admin Panel</p>
            <h2 className="text-xl font-bold">NovaCart Control</h2>
          </div>
          <nav className="space-y-1">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
              { id: 'products', icon: Package, label: 'Products' },
              { id: 'orders', icon: ShoppingCart, label: 'Orders' },
              { id: 'coupons', icon: Star, label: 'Coupons' },
              { id: 'settings', icon: Settings, label: 'Settings' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold",
                  activeTab === tab.id ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <tab.icon className="w-5 h-5" /> {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 space-y-12">
          {activeTab === 'overview' && stats && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                {[
                  { label: 'Revenue', value: formatPrice(stats.revenue), color: 'text-indigo-600' },
                  { label: 'Orders', value: stats.orders, color: 'text-gray-900' },
                  { label: 'Users', value: stats.users, color: 'text-gray-900' },
                  { label: 'Products', value: stats.products, color: 'text-gray-900' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{stat.label}</p>
                    <h3 className={cn("text-3xl font-bold", stat.color)}>{stat.value}</h3>
                  </div>
                ))}
              </div>
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
                <div className="bg-white p-12 rounded-3xl border border-gray-100 shadow-sm text-center">
                  <p className="text-gray-400 italic">Analytics visualization coming soon.</p>
                </div>
              </section>
            </>
          )}

          {activeTab === 'products' && (
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
                >
                  Add Product
                </button>
              </div>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Product</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Price</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Stock</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50">
                              <img src={JSON.parse(p.images)[0]} className="w-full h-full object-cover" />
                            </div>
                            <span className="font-bold text-gray-900">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-gray-600">{formatPrice(p.price)}</td>
                        <td className="px-8 py-6 text-gray-600">{p.stock}</td>
                        <td className="px-8 py-6">
                          <div className="flex gap-2">
                            <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"><Settings className="w-5 h-5" /></button>
                            <button onClick={() => deleteProduct(p.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><X className="w-5 h-5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'orders' && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Management</h2>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Customer</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-6 font-mono text-sm text-gray-600">#{o.id.slice(0, 8)}</td>
                        <td className="px-8 py-6">
                          <div className="text-sm">
                            <p className="font-bold text-gray-900">{o.user.name}</p>
                            <p className="text-gray-400">{o.user.email}</p>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            o.status === 'PENDING' ? "bg-amber-100 text-amber-700" :
                            o.status === 'SHIPPED' ? "bg-blue-100 text-blue-700" :
                            o.status === 'DELIVERED' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                          )}>
                            {o.status}
                          </span>
                        </td>
                        <td className="px-8 py-6 font-bold text-gray-900">{formatPrice(o.finalAmount)}</td>
                        <td className="px-8 py-6">
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="text-sm bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'coupons' && (
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Coupon Management</h2>
                <button
                  onClick={() => setShowCouponModal(true)}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
                >
                  Create Coupon
                </button>
              </div>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Code</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Discount</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Expiry</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {coupons.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-6 font-bold text-indigo-600">{c.code}</td>
                        <td className="px-8 py-6 text-gray-600">{c.discount}{c.type === 'PERCENTAGE' ? '%' : '$'}</td>
                        <td className="px-8 py-6 text-gray-600">{new Date(c.expiryDate).toLocaleDateString()}</td>
                        <td className="px-8 py-6">
                          <button onClick={() => deleteCoupon(c.id)} className="text-red-500 hover:underline font-bold">Delete</button>
                        </td>
                      </tr>
                    ))}
                    {coupons.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-8 py-12 text-center text-gray-400 italic">No coupons found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
              <Settings className="w-12 h-12 text-gray-200 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Admin Settings</h3>
              <p className="text-gray-500">Configure global application parameters.</p>
            </div>
          )}
        </main>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative"
            >
              <button onClick={() => setShowAddModal(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900">
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Add New Product</h2>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Price"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  />
                </div>
                <select
                  value={newProduct.categoryId}
                  onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all">
                  Create Product
                </button>
              </form>
            </motion.div>
          </div>
        )}
        {showCouponModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative"
            >
              <button onClick={() => setShowCouponModal(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900">
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Create New Coupon</h2>
              <form onSubmit={handleAddCoupon} className="space-y-4">
                <input
                  type="text"
                  placeholder="Coupon Code (e.g. SAVE20)"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Discount Value"
                    value={newCoupon.discount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discount: e.target.value })}
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  />
                  <select
                    value={newCoupon.type}
                    onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount ($)</option>
                  </select>
                </div>
                <input
                  type="date"
                  value={newCoupon.expiryDate}
                  onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all">
                  Create Coupon
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OrderTrackingPage = () => {
  const { id } = useParams();
  const { token } = useAuthStore();
  const [order, setOrder] = React.useState<any>(null);

  React.useEffect(() => {
    if (!token || !id) return;
    fetch('/api/orders', {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => res.json()).then(orders => {
      const found = orders.find((o: any) => o.id === id);
      setOrder(found);
    });
  }, [id, token]);

  if (!order) return <div className="p-20 text-center">Loading order details...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Track Your Order</h1>
          <p className="text-gray-500">Stay updated with real-time status changes.</p>
        </div>

        <OrderTracker orderId={order.id} initialStatus={order.status} />

        <div className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100">
          <h4 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-600" /> Order Summary
          </h4>
          <div className="space-y-4">
            {order.items.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-gray-100">
                    <img src={JSON.parse(item.product.images)[0]} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-gray-600">{item.product.name} x {item.quantity}</span>
                </div>
                <span className="font-bold text-gray-900">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
              <span className="font-bold text-gray-900">Total Amount</span>
              <span className="text-xl font-extrabold text-indigo-600">{formatPrice(order.finalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link to="/dashboard" className="text-sm font-bold text-indigo-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/developer" element={<DeveloperDashboard />} />
            <Route path="/orders/:id/track" element={<OrderTrackingPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/products" element={<ProductListingPage />} />
            <Route path="/products/:id" element={<ProductDetailsPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
