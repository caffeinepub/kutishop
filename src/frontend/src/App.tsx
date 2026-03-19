import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  Building2,
  ChevronRight,
  Cpu,
  Laptop,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Plus,
  Search,
  Send,
  Shield,
  ShoppingCart,
  Star,
  Trash2,
  User,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Badge, BlogPost, Category, Product } from "./backend.d";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useActor } from "./hooks/useActor";
import { useGetAllBlogPosts, useGetAllProducts } from "./hooks/useQueries";

// ─── Fallback sample data ──────────────────────────────────────────────────────
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1n,
    name: "MagSafe Pro Wireless Charger",
    description:
      "Ultra-fast 15W wireless charging with magnetic alignment. Compatible with all Qi-enabled devices.",
    imageUrl: "/assets/generated/product-phone-accessories.dim_600x400.jpg",
    category: "phoneAccessories" as unknown as Category,
    badge: "new_" as unknown as Badge,
    price: 7999n,
  },
  {
    id: 2n,
    name: "UltraBook Pro 16",
    description:
      "Next-gen performance laptop with OLED display, 32GB RAM and all-day battery life.",
    imageUrl: "/assets/generated/product-laptop.dim_600x400.jpg",
    category: "laptops" as unknown as Category,
    badge: "popular" as unknown as Badge,
    price: 149999n,
  },
  {
    id: 3n,
    name: "NovaBuds X Pro",
    description:
      "Spatial audio earbuds with ANC, 36-hour battery. Designed for audiophiles.",
    imageUrl: "/assets/generated/product-gadgets.dim_600x400.jpg",
    category: "gadgets" as unknown as Category,
    badge: "sale" as unknown as Badge,
    price: 24999n,
  },
];

const SAMPLE_POSTS: BlogPost[] = [
  {
    id: 1n,
    title: "The Future of Wireless Technology in 2026",
    content:
      "Wireless technology is evolving faster than ever. From Wi-Fi 7 to next-gen Bluetooth 6.0, the connectivity landscape is being transformed by innovations that promise speeds and reliability we once only dreamed of. Explore how these technologies will reshape how we interact with gadgets.",
    date: BigInt(Date.now() - 2 * 24 * 60 * 60 * 1000) * 1000000n,
    tags: ["wireless", "technology", "future"],
    author: "Alex Rivera",
    imageUrl: "/assets/generated/blog-tech-future.dim_600x400.jpg",
    category: "gadgets" as unknown as Category,
  },
  {
    id: 2n,
    title: "Top 5 Smartphone Accessories You Need Right Now",
    content:
      "Elevate your smartphone experience with these must-have accessories. From MagSafe cases to portable projectors, we've curated the definitive list of accessories that every tech enthusiast should own in 2026. Don't miss out on these game-changers.",
    date: BigInt(Date.now() - 5 * 24 * 60 * 60 * 1000) * 1000000n,
    tags: ["smartphone", "accessories", "review"],
    author: "Jordan Kim",
    imageUrl: "/assets/generated/blog-smartphone-review.dim_600x400.jpg",
    category: "phoneAccessories" as unknown as Category,
  },
  {
    id: 3n,
    title: "Best Laptop Setups for Creative Professionals",
    content:
      "Your workspace is an extension of your creativity. We dive deep into the most productive and aesthetically stunning laptop setups for designers, video editors, and developers. Discover the peripherals, monitors, and accessories that make the difference.",
    date: BigInt(Date.now() - 9 * 24 * 60 * 60 * 1000) * 1000000n,
    tags: ["laptop", "setup", "productivity"],
    author: "Sam Chen",
    imageUrl: "/assets/generated/blog-laptop-setup.dim_600x400.jpg",
    category: "laptops" as unknown as Category,
  },
];

// ─── Utility helpers ───────────────────────────────────────────────────────────
function formatPrice(cents: bigint): string {
  const amount = Number(cents) / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(ts: bigint): string {
  const ms = Number(ts / 1000000n);
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getCategoryLabel(cat: Category | string): string {
  if (cat === "phoneAccessories") return "Phone Accessories";
  if (cat === "laptops") return "Laptops";
  return "Gadgets";
}

function getBadgeClass(badge: Badge | string): string {
  if (badge === "new_" || badge === "new") return "badge-new";
  if (badge === "sale") return "badge-sale";
  return "badge-popular";
}

function getBadgeLabel(badge: Badge | string): string {
  if (badge === "new_" || badge === "new") return "NEW";
  if (badge === "sale") return "SALE";
  return "POPULAR";
}

// ─── Glass overlay wrapper ─────────────────────────────────────────────────────
function FullScreenOverlay({
  onClose,
  children,
  zIndex = 100,
}: {
  onClose: () => void;
  children: React.ReactNode;
  zIndex?: number;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{
        zIndex,
        background: "oklch(0.05 0.01 240 / 0.85)",
        backdropFilter: "blur(12px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {children}
    </motion.div>
  );
}

// ─── Sign Up Page ──────────────────────────────────────────────────────────────
function SignUpPage({
  onClose,
  onGoSignIn,
}: { onClose: () => void; onGoSignIn: () => void }) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Full name is required.");
    if (!/\S+@\S+\.\S+/.test(email)) return setError("Enter a valid email.");
    if (password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setLoading(true);
    const result = await register(name.trim(), email.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || "Registration failed.");
    } else {
      toast.success("Account created! Welcome to KUTISHOP! 🎉");
      onClose();
    }
  }

  return (
    <FullScreenOverlay onClose={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="glass-card w-full max-w-md p-8 relative"
        data-ocid="signup.modal"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          data-ocid="signup.close_button"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.85 0.15 200 / 0.2), oklch(0.6 0.2 290 / 0.2))",
              border: "1px solid oklch(0.85 0.15 200 / 0.3)",
            }}
          >
            <UserPlus size={28} style={{ color: "oklch(0.85 0.15 200)" }} />
          </div>
          <h2
            className="text-2xl font-black uppercase tracking-widest"
            style={{ color: "oklch(0.97 0.008 240)" }}
          >
            CREATE ACCOUNT
          </h2>
          <p className="text-sm mt-1" style={{ color: "oklch(0.72 0.02 240)" }}>
            Join KUTISHOP today
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="signup-name"
              className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "oklch(0.12 0.018 240)",
                border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                color: "oklch(0.97 0.008 240)",
              }}
              data-ocid="signup.input"
              autoComplete="name"
            />
          </div>
          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "oklch(0.12 0.018 240)",
                border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                color: "oklch(0.97 0.008 240)",
              }}
              data-ocid="signup.input"
              autoComplete="email"
            />
          </div>
          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "oklch(0.12 0.018 240)",
                border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                color: "oklch(0.97 0.008 240)",
              }}
              data-ocid="signup.input"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Confirm Password
            </label>
            <input
              type="password"
              id="signup-confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "oklch(0.12 0.018 240)",
                border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                color: "oklch(0.97 0.008 240)",
              }}
              data-ocid="signup.input"
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p
              className="text-sm"
              style={{ color: "oklch(0.65 0.22 25)" }}
              data-ocid="signup.error_state"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-neon w-full flex items-center justify-center gap-2 mt-2"
            disabled={loading}
            data-ocid="signup.submit_button"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <UserPlus size={16} />
            )}
            {loading ? "CREATING ACCOUNT..." : "SIGN UP"}
          </button>
        </form>

        <p
          className="text-center text-sm mt-6"
          style={{ color: "oklch(0.72 0.02 240)" }}
        >
          Already have an account?{" "}
          <button
            type="button"
            onClick={onGoSignIn}
            className="font-bold neon-text-cyan hover:underline"
            data-ocid="signup.link"
          >
            Sign In
          </button>
        </p>
      </motion.div>
    </FullScreenOverlay>
  );
}

// ─── Sign In Page ──────────────────────────────────────────────────────────────
function SignInPage({
  onClose,
  onGoSignUp,
}: { onClose: () => void; onGoSignUp: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError("Please fill in all fields.");
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || "Login failed.");
    } else {
      onClose();
    }
  }

  return (
    <FullScreenOverlay onClose={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="glass-card w-full max-w-md p-8 relative"
        data-ocid="signin.modal"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          data-ocid="signin.close_button"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.85 0.15 200 / 0.2), oklch(0.6 0.2 290 / 0.2))",
              border: "1px solid oklch(0.85 0.15 200 / 0.3)",
            }}
          >
            <LogIn size={28} style={{ color: "oklch(0.85 0.15 200)" }} />
          </div>
          <h2
            className="text-2xl font-black uppercase tracking-widest"
            style={{ color: "oklch(0.97 0.008 240)" }}
          >
            SIGN IN
          </h2>
          <p className="text-sm mt-1" style={{ color: "oklch(0.72 0.02 240)" }}>
            Welcome back to KUTISHOP
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="signin-email"
              className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "oklch(0.12 0.018 240)",
                border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                color: "oklch(0.97 0.008 240)",
              }}
              data-ocid="signin.input"
              autoComplete="email"
            />
          </div>
          <div>
            <label
              htmlFor="signin-password"
              className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Password
            </label>
            <input
              id="signin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "oklch(0.12 0.018 240)",
                border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                color: "oklch(0.97 0.008 240)",
              }}
              data-ocid="signin.input"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p
              className="text-sm"
              style={{ color: "oklch(0.65 0.22 25)" }}
              data-ocid="signin.error_state"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-neon w-full flex items-center justify-center gap-2 mt-2"
            disabled={loading}
            data-ocid="signin.submit_button"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogIn size={16} />
            )}
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>

        <p
          className="text-center text-sm mt-6"
          style={{ color: "oklch(0.72 0.02 240)" }}
        >
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onGoSignUp}
            className="font-bold neon-text-cyan hover:underline"
            data-ocid="signin.link"
          >
            Sign Up
          </button>
        </p>
      </motion.div>
    </FullScreenOverlay>
  );
}

// ─── Admin Panel ───────────────────────────────────────────────────────────────
function AdminPanel({ onClose }: { onClose: () => void }) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { data: products } = useGetAllProducts();
  const { data: posts } = useGetAllBlogPosts();

  const displayProducts =
    products && products.length > 0 ? products : SAMPLE_PRODUCTS;
  const displayPosts = posts && posts.length > 0 ? posts : SAMPLE_POSTS;

  // Blog Post form
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    author: "",
    category: "gadgets",
    imageUrl: "",
    tags: "",
  });
  const [postLoading, setPostLoading] = useState(false);

  // Product form
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "gadgets",
    imageUrl: "",
    badge: "new_",
  });
  const [productLoading, setProductLoading] = useState(false);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) return toast.error("Not connected to backend");
    setPostLoading(true);
    try {
      const tags = newPost.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await actor.createBlogPost(
        newPost.title,
        newPost.content,
        newPost.author,
        newPost.category as unknown as import("./backend.d").Category,
        newPost.imageUrl,
        tags,
      );
      await queryClient.invalidateQueries({ queryKey: ["blogPosts"] });
      setNewPost({
        title: "",
        content: "",
        author: "",
        category: "gadgets",
        imageUrl: "",
        tags: "",
      });
      toast.success("Blog post created!");
    } catch (err) {
      toast.error(String(err));
    }
    setPostLoading(false);
  }

  async function handleDeletePost(id: bigint) {
    if (!actor) return;
    try {
      await actor.deleteBlogPost(id);
      await queryClient.invalidateQueries({ queryKey: ["blogPosts"] });
      toast.success("Post deleted");
    } catch (err) {
      toast.error(String(err));
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) return toast.error("Not connected to backend");
    setProductLoading(true);
    try {
      const price = BigInt(
        Math.round(Number.parseFloat(newProduct.price) * 100),
      );
      await actor.createProduct(
        newProduct.name,
        newProduct.description,
        price,
        newProduct.category as unknown as import("./backend.d").Category,
        newProduct.imageUrl,
        newProduct.badge as unknown as import("./backend.d").Badge,
      );
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      setNewProduct({
        name: "",
        description: "",
        price: "",
        category: "gadgets",
        imageUrl: "",
        badge: "new_",
      });
      toast.success("Product created!");
    } catch (err) {
      toast.error(String(err));
    }
    setProductLoading(false);
  }

  async function handleDeleteProduct(id: bigint) {
    if (!actor) return;
    try {
      await actor.deleteProduct(id);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted");
    } catch (err) {
      toast.error(String(err));
    }
  }

  const inputStyle = {
    background: "oklch(0.12 0.018 240)",
    border: "1px solid oklch(0.85 0.15 200 / 0.2)",
    color: "oklch(0.97 0.008 240)",
  };
  const labelStyle = { color: "oklch(0.72 0.02 240)" };

  return (
    <FullScreenOverlay onClose={onClose} zIndex={110}>
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 30 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="glass-card w-full max-w-4xl relative flex flex-col"
        style={{ maxHeight: "90vh" }}
        data-ocid="admin.modal"
      >
        <div
          className="flex items-center justify-between p-6 border-b"
          style={{ borderColor: "oklch(0.85 0.15 200 / 0.15)" }}
        >
          <div className="flex items-center gap-3">
            <Shield size={24} style={{ color: "oklch(0.85 0.15 200)" }} />
            <h2
              className="text-xl font-black uppercase tracking-widest"
              style={{ color: "oklch(0.97 0.008 240)" }}
            >
              Admin Panel
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="admin.close_button"
          >
            <X size={20} />
          </button>
        </div>

        <ScrollArea className="flex-1 p-6">
          <Tabs defaultValue="posts">
            <TabsList
              className="mb-6"
              style={{ background: "oklch(0.12 0.018 240)" }}
            >
              <TabsTrigger value="posts" data-ocid="admin.tab">
                Blog Posts
              </TabsTrigger>
              <TabsTrigger value="products" data-ocid="admin.tab">
                Products
              </TabsTrigger>
            </TabsList>

            {/* Blog Posts Tab */}
            <TabsContent value="posts" className="space-y-6">
              <form
                onSubmit={handleCreatePost}
                className="glass-card p-5 space-y-3"
              >
                <h3
                  className="font-black uppercase tracking-wide text-sm"
                  style={{ color: "oklch(0.85 0.15 200)" }}
                >
                  Create New Post
                </h3>
                <input
                  className="w-full px-4 py-2 rounded-lg text-sm outline-none"
                  style={inputStyle}
                  placeholder="Title"
                  value={newPost.title}
                  onChange={(e) =>
                    setNewPost((p) => ({ ...p, title: e.target.value }))
                  }
                  data-ocid="admin.input"
                  required
                />
                <textarea
                  className="w-full px-4 py-2 rounded-lg text-sm outline-none resize-none"
                  style={inputStyle}
                  placeholder="Content"
                  rows={3}
                  value={newPost.content}
                  onChange={(e) =>
                    setNewPost((p) => ({ ...p, content: e.target.value }))
                  }
                  data-ocid="admin.textarea"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    placeholder="Author"
                    value={newPost.author}
                    onChange={(e) =>
                      setNewPost((p) => ({ ...p, author: e.target.value }))
                    }
                    data-ocid="admin.input"
                    required
                  />
                  <select
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    value={newPost.category}
                    onChange={(e) =>
                      setNewPost((p) => ({ ...p, category: e.target.value }))
                    }
                    data-ocid="admin.select"
                  >
                    <option value="gadgets">Gadgets</option>
                    <option value="laptops">Laptops</option>
                    <option value="phoneAccessories">Phone Accessories</option>
                  </select>
                  <input
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    placeholder="Image URL"
                    value={newPost.imageUrl}
                    onChange={(e) =>
                      setNewPost((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    data-ocid="admin.input"
                  />
                  <input
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    placeholder="Tags (comma-separated)"
                    value={newPost.tags}
                    onChange={(e) =>
                      setNewPost((p) => ({ ...p, tags: e.target.value }))
                    }
                    data-ocid="admin.input"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-neon flex items-center gap-2"
                  disabled={postLoading}
                  data-ocid="admin.submit_button"
                >
                  {postLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Plus size={14} />
                  )}{" "}
                  CREATE POST
                </button>
              </form>

              <div className="space-y-3">
                <h3
                  className="font-black uppercase tracking-wide text-sm"
                  style={{ ...labelStyle }}
                >
                  Existing Posts ({displayPosts.length})
                </h3>
                {displayPosts.map((post, i) => (
                  <div
                    key={String(post.id)}
                    className="flex items-center justify-between p-4 rounded-xl"
                    style={{
                      background: "oklch(0.12 0.018 240)",
                      border: "1px solid oklch(0.85 0.15 200 / 0.12)",
                    }}
                    data-ocid={`admin.item.${i + 1}`}
                  >
                    <div>
                      <p
                        className="font-bold text-sm"
                        style={{ color: "oklch(0.97 0.008 240)" }}
                      >
                        {post.title}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "oklch(0.72 0.02 240)" }}
                      >
                        by {post.author} ·{" "}
                        {getCategoryLabel(post.category as string)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 rounded-lg transition-colors hover:bg-red-500/20"
                      style={{ color: "oklch(0.65 0.22 25)" }}
                      data-ocid={`admin.delete_button.${i + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-6">
              <form
                onSubmit={handleCreateProduct}
                className="glass-card p-5 space-y-3"
              >
                <h3
                  className="font-black uppercase tracking-wide text-sm"
                  style={{ color: "oklch(0.85 0.15 200)" }}
                >
                  Create New Product
                </h3>
                <input
                  className="w-full px-4 py-2 rounded-lg text-sm outline-none"
                  style={inputStyle}
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct((p) => ({ ...p, name: e.target.value }))
                  }
                  data-ocid="admin.input"
                  required
                />
                <textarea
                  className="w-full px-4 py-2 rounded-lg text-sm outline-none resize-none"
                  style={inputStyle}
                  placeholder="Description"
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  data-ocid="admin.textarea"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    placeholder="Price (USD)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, price: e.target.value }))
                    }
                    data-ocid="admin.input"
                    required
                  />
                  <select
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    value={newProduct.category}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, category: e.target.value }))
                    }
                    data-ocid="admin.select"
                  >
                    <option value="gadgets">Gadgets</option>
                    <option value="laptops">Laptops</option>
                    <option value="phoneAccessories">Phone Accessories</option>
                  </select>
                  <input
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    placeholder="Image URL"
                    value={newProduct.imageUrl}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    data-ocid="admin.input"
                  />
                  <select
                    className="px-4 py-2 rounded-lg text-sm outline-none"
                    style={inputStyle}
                    value={newProduct.badge}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, badge: e.target.value }))
                    }
                    data-ocid="admin.select"
                  >
                    <option value="new_">New</option>
                    <option value="sale">Sale</option>
                    <option value="popular">Popular</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn-neon flex items-center gap-2"
                  disabled={productLoading}
                  data-ocid="admin.submit_button"
                >
                  {productLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Plus size={14} />
                  )}{" "}
                  CREATE PRODUCT
                </button>
              </form>

              <div className="space-y-3">
                <h3
                  className="font-black uppercase tracking-wide text-sm"
                  style={{ ...labelStyle }}
                >
                  Existing Products ({displayProducts.length})
                </h3>
                {displayProducts.map((product, i) => (
                  <div
                    key={String(product.id)}
                    className="flex items-center justify-between p-4 rounded-xl"
                    style={{
                      background: "oklch(0.12 0.018 240)",
                      border: "1px solid oklch(0.85 0.15 200 / 0.12)",
                    }}
                    data-ocid={`admin.item.${i + 1}`}
                  >
                    <div>
                      <p
                        className="font-bold text-sm"
                        style={{ color: "oklch(0.97 0.008 240)" }}
                      >
                        {product.name}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "oklch(0.72 0.02 240)" }}
                      >
                        {getCategoryLabel(product.category as string)} ·{" "}
                        {formatPrice(product.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 rounded-lg transition-colors hover:bg-red-500/20"
                      style={{ color: "oklch(0.65 0.22 25)" }}
                      data-ocid={`admin.delete_button.${i + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </motion.div>
    </FullScreenOverlay>
  );
}

// ─── NavBar ────────────────────────────────────────────────────────────────────
function NavBar({
  onOpenSignIn,
  onOpenSignUp,
  onOpenAdmin,
}: {
  onOpenSignIn: () => void;
  onOpenSignUp: () => void;
  onOpenAdmin: () => void;
}) {
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navLinks = ["Home", "Gadgets", "Phones", "Laptops", "Blog"];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: "oklch(0.09 0.015 240 / 0.85)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid oklch(0.85 0.15 200 / 0.15)",
        boxShadow: "0 4px 30px oklch(0 0 0 / 0.4)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#home"
          className="flex items-center gap-3"
          data-ocid="nav.link"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.85 0.15 200), oklch(0.6 0.2 290))",
              color: "oklch(0.07 0.012 240)",
              boxShadow: "0 0 20px oklch(0.85 0.15 200 / 0.5)",
            }}
          >
            K
          </div>
          <span
            className="text-xl font-black tracking-widest uppercase"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.97 0.008 240), oklch(0.85 0.15 200))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            KUTISHOP
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link, i) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className={`nav-link ${i === 0 ? "active" : ""}`}
              data-ocid="nav.link"
            >
              {link}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="text-muted-foreground hover:text-primary transition-colors p-2"
            data-ocid="nav.search_input"
          >
            <Search size={18} />
          </button>

          {isLoggedIn ? (
            <>
              <span
                className="hidden md:inline text-sm font-bold"
                style={{ color: "oklch(0.85 0.15 200)" }}
              >
                Welcome back, {user?.username}!
              </span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all"
                  style={{
                    border: "1px solid oklch(0.6 0.2 290 / 0.6)",
                    color: "oklch(0.6 0.2 290)",
                    background: "oklch(0.6 0.2 290 / 0.08)",
                  }}
                  data-ocid="nav.button"
                >
                  <Shield size={14} /> Admin
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all"
                style={{
                  border: "1px solid oklch(0.65 0.22 25 / 0.5)",
                  color: "oklch(0.65 0.22 25)",
                  background: "oklch(0.65 0.22 25 / 0.06)",
                }}
                data-ocid="nav.button"
              >
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all"
                style={{
                  border: "1px solid oklch(0.85 0.15 200 / 0.4)",
                  color: "oklch(0.85 0.15 200)",
                  background: "oklch(0.85 0.15 200 / 0.06)",
                }}
                data-ocid="nav.button"
              >
                <LogIn size={14} /> Sign In
              </button>
              <button
                type="button"
                onClick={onOpenSignUp}
                className="btn-neon !py-2 !px-5 text-xs flex items-center gap-1"
                data-ocid="nav.primary_button"
              >
                <UserPlus size={14} /> Sign Up
              </button>
            </>
          )}

          <button
            type="button"
            className="relative text-muted-foreground hover:text-primary transition-colors p-2"
            data-ocid="nav.button"
          >
            <ShoppingCart size={18} />
            <span
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold"
              style={{
                background: "oklch(0.85 0.15 200)",
                color: "oklch(0.07 0.012 240)",
              }}
            >
              3
            </span>
          </button>

          <button
            type="button"
            className="md:hidden text-muted-foreground hover:text-primary p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            data-ocid="nav.toggle"
          >
            <div className="space-y-1.5">
              <span className="block w-6 h-0.5 bg-current" />
              <span className="block w-6 h-0.5 bg-current" />
              <span className="block w-6 h-0.5 bg-current" />
            </div>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden px-6 pb-4 flex flex-col gap-4"
          >
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
                data-ocid="nav.link"
              >
                {link}
              </a>
            ))}
            {isLoggedIn ? (
              <button
                type="button"
                onClick={logout}
                className="nav-link text-left"
                data-ocid="nav.button"
              >
                Logout
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSignIn();
                  }}
                  className="nav-link text-left"
                  data-ocid="nav.button"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSignUp();
                  }}
                  className="nav-link text-left"
                  data-ocid="nav.button"
                >
                  Sign Up
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── Hero Section ──────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.85 0.15 200 / 0.04) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.85 0.15 200 / 0.04) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.6 0.2 290 / 0.12) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.85 0.15 200 / 0.10) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-8"
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase"
            style={{
              background: "oklch(0.85 0.15 200 / 0.1)",
              border: "1px solid oklch(0.85 0.15 200 / 0.3)",
              color: "oklch(0.85 0.15 200)",
            }}
          >
            <Zap size={12} /> Next-Gen Tech Store
          </div>

          <h1
            className="text-5xl md:text-6xl xl:text-7xl font-black uppercase leading-tight tracking-tight"
            style={{ color: "oklch(0.97 0.008 240)" }}
          >
            DISCOVER
            <br />
            <span className="gradient-text">THE FUTURE</span>
            <br />
            OF TECH
          </h1>

          <p
            className="text-lg md:text-xl max-w-md"
            style={{ color: "oklch(0.72 0.02 240)", lineHeight: 1.7 }}
          >
            Premium phone accessories, cutting-edge laptops & next-gen gadgets.
            Elevate your digital lifestyle with KUTISHOP.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="btn-neon"
              data-ocid="hero.primary_button"
            >
              EXPLORE NOW <ChevronRight size={16} className="inline ml-1" />
            </button>
            <button
              type="button"
              className="px-8 py-3 rounded-full font-bold text-sm tracking-widest uppercase transition-all hover:border-primary"
              style={{
                border: "1px solid oklch(0.85 0.15 200 / 0.35)",
                color: "oklch(0.85 0.15 200)",
                background: "transparent",
              }}
              data-ocid="hero.secondary_button"
            >
              VIEW BLOG
            </button>
          </div>

          <div className="flex gap-8 pt-4">
            {[
              { label: "Products", value: "500+" },
              { label: "Brands", value: "50+" },
              { label: "Reviews", value: "10K+" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black neon-text-cyan">
                  {s.value}
                </div>
                <div
                  className="text-xs uppercase tracking-widest"
                  style={{ color: "oklch(0.72 0.02 240)" }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="relative flex justify-center"
        >
          <div className="relative">
            <div className="hero-glow-ring" />
            <img
              src="/assets/generated/hero-gadgets.dim_800x600.png"
              alt="Latest gadgets showcase"
              className="float-animation relative z-10 max-w-full"
              style={{
                width: "min(500px, 100%)",
                filter:
                  "drop-shadow(0 0 40px oklch(0.85 0.15 200 / 0.4)) drop-shadow(0 0 80px oklch(0.6 0.2 290 / 0.25))",
              }}
            />
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{
                duration: 3,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="absolute top-8 -left-4 glass-card px-4 py-3 flex items-center gap-2 text-sm"
              style={{ borderRadius: "12px" }}
            >
              <Star size={14} style={{ color: "oklch(0.85 0.15 200)" }} />
              <span
                className="font-bold"
                style={{ color: "oklch(0.97 0.008 240)" }}
              >
                Top Rated
              </span>
            </motion.div>
            <motion.div
              animate={{ y: [4, -4, 4] }}
              transition={{
                duration: 3.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="absolute bottom-16 -right-4 glass-card px-4 py-3 flex items-center gap-2 text-sm"
              style={{ borderRadius: "12px" }}
            >
              <Cpu size={14} style={{ color: "oklch(0.6 0.2 290)" }} />
              <span
                className="font-bold"
                style={{ color: "oklch(0.97 0.008 240)" }}
              >
                Next-Gen Tech
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Product & Blog cards (unchanged) ─────────────────────────────────────────
function ProductCardSkeleton() {
  return (
    <div className="glass-card overflow-hidden">
      <Skeleton
        className="w-full h-52"
        style={{ background: "oklch(0.15 0.015 240)" }}
      />
      <div className="p-5 space-y-3">
        <Skeleton
          className="h-5 w-3/4"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
        <Skeleton
          className="h-3 w-full"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
        <Skeleton
          className="h-3 w-2/3"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
        <Skeleton
          className="h-8 w-24"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
      </div>
    </div>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const img =
    product.imageUrl || "/assets/generated/product-gadgets.dim_600x400.jpg";
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass-card overflow-hidden flex flex-col"
      data-ocid={`products.item.${index + 1}`}
    >
      <div className="relative overflow-hidden" style={{ height: "220px" }}>
        <img
          src={img}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "/assets/generated/product-gadgets.dim_600x400.jpg";
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, oklch(0.09 0.015 240 / 0.7) 0%, transparent 60%)",
          }}
        />
        <span
          className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${getBadgeClass(product.badge as string)}`}
        >
          {getBadgeLabel(product.badge as string)}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div
          className="text-xs font-bold uppercase tracking-widest mb-2"
          style={{ color: "oklch(0.6 0.2 290)" }}
        >
          {getCategoryLabel(product.category as string)}
        </div>
        <h3
          className="text-base font-black uppercase tracking-wide mb-2"
          style={{ color: "oklch(0.97 0.008 240)" }}
        >
          {product.name}
        </h3>
        <p
          className="text-sm mb-4 flex-1"
          style={{ color: "oklch(0.72 0.02 240)", lineHeight: 1.6 }}
        >
          {product.description.length > 100
            ? `${product.description.slice(0, 100)}…`
            : product.description}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-black neon-text-cyan">
            {formatPrice(product.price)}
          </span>
          <button
            type="button"
            className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all"
            style={{
              border: "1px solid oklch(0.85 0.15 200 / 0.4)",
              color: "oklch(0.85 0.15 200)",
              background: "oklch(0.85 0.15 200 / 0.05)",
            }}
            data-ocid={`products.button.${index + 1}`}
          >
            View Details
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function BlogCardSkeleton() {
  return (
    <div className="glass-card overflow-hidden">
      <Skeleton
        className="w-full h-48"
        style={{ background: "oklch(0.15 0.015 240)" }}
      />
      <div className="p-5 space-y-3">
        <Skeleton
          className="h-4 w-full"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
        <Skeleton
          className="h-3 w-5/6"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
        <Skeleton
          className="h-3 w-2/3"
          style={{ background: "oklch(0.15 0.015 240)" }}
        />
      </div>
    </div>
  );
}

// ─── AdSense Placeholder Slots ─────────────────────────────────────────────────
// TODO: Replace with real AdSense code:
// <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
type AdSlotVariant = "leaderboard" | "rectangle" | "banner";

function AdSlot({ variant = "leaderboard" }: { variant?: AdSlotVariant }) {
  const dims: Record<AdSlotVariant, { w: string; h: string; label: string }> = {
    leaderboard: { w: "100%", h: "90px", label: "728×90 Leaderboard" },
    rectangle: { w: "300px", h: "250px", label: "300×250 Rectangle" },
    banner: { w: "100%", h: "100px", label: "320×100 Banner" },
  };
  const { h, label } = dims[variant];
  return (
    <div
      className="ad-slot-wrapper"
      style={{
        width: variant === "rectangle" ? "300px" : "100%",
        maxWidth: "100%",
      }}
    >
      <p
        className="text-center text-xs uppercase tracking-widest mb-1"
        style={{ color: "oklch(0.55 0.05 240)", letterSpacing: "0.15em" }}
      >
        Advertisement
      </p>
      {/* TODO: Replace with real AdSense code: <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script> */}
      <div
        className="ad-slot-shimmer relative overflow-hidden flex items-center justify-center rounded-xl"
        style={{
          height: h,
          background: "oklch(0.1 0.018 240 / 0.7)",
          border: "1px solid oklch(0.85 0.15 200 / 0.25)",
          boxShadow:
            "0 0 18px oklch(0.85 0.15 200 / 0.08), inset 0 0 30px oklch(0 0 0 / 0.3)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          className="ad-shimmer-bar absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, oklch(0.85 0.15 200 / 0.05) 40%, oklch(0.85 0.15 200 / 0.12) 50%, oklch(0.85 0.15 200 / 0.05) 60%, transparent 100%)",
            animation: "adShimmer 3s ease-in-out infinite",
          }}
        />
        <div className="text-center px-4 relative z-10">
          <p
            className="font-mono text-xs font-medium mb-1"
            style={{ color: "oklch(0.85 0.15 200 / 0.6)" }}
          >
            Google AdSense Ad — Replace with your publisher code
          </p>
          <p
            className="font-mono text-xs"
            style={{ color: "oklch(0.55 0.08 200 / 0.7)" }}
          >
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}

function BlogCard({ post, index }: { post: BlogPost; index: number }) {
  const img =
    post.imageUrl || "/assets/generated/blog-tech-future.dim_600x400.jpg";
  const excerpt =
    post.content.length > 120 ? `${post.content.slice(0, 120)}…` : post.content;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass-card overflow-hidden flex flex-col"
      data-ocid={`blog.item.${index + 1}`}
    >
      <div className="relative overflow-hidden" style={{ height: "200px" }}>
        <img
          src={img}
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "/assets/generated/blog-tech-future.dim_600x400.jpg";
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, oklch(0.09 0.015 240 / 0.7) 0%, transparent 50%)",
          }}
        />
        <span
          className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
          style={{
            background: "oklch(0.6 0.2 290 / 0.85)",
            color: "oklch(0.97 0.008 240)",
            backdropFilter: "blur(8px)",
          }}
        >
          {getCategoryLabel(post.category as string)}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3
          className="text-base font-black uppercase tracking-wide mb-2 leading-snug"
          style={{ color: "oklch(0.97 0.008 240)" }}
        >
          {post.title}
        </h3>
        <p
          className="text-sm mb-4 flex-1"
          style={{ color: "oklch(0.72 0.02 240)", lineHeight: 1.6 }}
        >
          {excerpt}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <div>
            <div
              className="text-xs font-bold"
              style={{ color: "oklch(0.97 0.008 240)" }}
            >
              {post.author}
            </div>
            <div className="text-xs" style={{ color: "oklch(0.55 0.018 240)" }}>
              {formatDate(post.date)}
            </div>
          </div>
          <button
            type="button"
            className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest transition-all hover:gap-2"
            style={{ color: "oklch(0.85 0.15 200)" }}
            data-ocid={`blog.link.${index + 1}`}
          >
            Read More <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeader({
  title,
  subtitle,
}: { title: string; subtitle?: string }) {
  return (
    <div className="text-center mb-12">
      <h2 className="section-title">{title}</h2>
      {subtitle && (
        <p
          className="text-sm uppercase tracking-widest mt-1"
          style={{ color: "oklch(0.72 0.02 240)" }}
        >
          {subtitle}
        </p>
      )}
      <div className="section-divider mt-4">
        <div className="divider-line" />
        <div className="divider-dot" />
        <div className="divider-line right" />
      </div>
    </div>
  );
}

function FeaturedProductsSection() {
  const { data, isLoading } = useGetAllProducts();
  const products = (data && data.length > 0 ? data : SAMPLE_PRODUCTS).slice(
    0,
    3,
  );
  return (
    <section id="gadgets" className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          title="FEATURED GADGETS"
          subtitle="Handpicked for the tech enthusiast"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <ProductCardSkeleton
                  key={["skel-p-0", "skel-p-1", "skel-p-2"][i]}
                />
              ))
            : products.map((p, i) => (
                <ProductCard key={String(p.id)} product={p} index={i} />
              ))}
        </div>
        <div className="text-center mt-12">
          <button
            type="button"
            className="btn-neon"
            data-ocid="products.primary_button"
          >
            VIEW ALL PRODUCTS
          </button>
        </div>
      </div>
    </section>
  );
}

function BlogSection() {
  const { data, isLoading } = useGetAllBlogPosts();
  const posts = (data && data.length > 0 ? data : SAMPLE_POSTS).slice(0, 3);
  return (
    <section id="blog" className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          title="LATEST FROM THE BLOG"
          subtitle="Stay ahead with our expert insights"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <BlogCardSkeleton
                  key={["skel-b-0", "skel-b-1", "skel-b-2"][i]}
                />
              ))
            : posts.map((p, i) => (
                <BlogCard key={String(p.id)} post={p} index={i} />
              ))}
        </div>
        {/* AdSense In-Content Rectangle */}
        <div className="flex justify-center mt-10 mb-2">
          <AdSlot variant="rectangle" />
        </div>
        <div className="text-center mt-12">
          <button
            type="button"
            className="px-8 py-3 rounded-full font-bold text-sm tracking-widest uppercase transition-all"
            style={{
              border: "1px solid oklch(0.85 0.15 200 / 0.4)",
              color: "oklch(0.85 0.15 200)",
              background: "oklch(0.85 0.15 200 / 0.06)",
            }}
            data-ocid="blog.secondary_button"
          >
            ALL ARTICLES
          </button>
        </div>
      </div>
    </section>
  );
}

function CategoryBanner() {
  const cats = [
    {
      icon: Phone,
      label: "Phone Accessories",
      count: "200+ Products",
      glow: "oklch(0.85 0.15 200)",
    },
    {
      icon: Laptop,
      label: "Laptops",
      count: "150+ Products",
      glow: "oklch(0.6 0.2 290)",
    },
    {
      icon: Cpu,
      label: "Gadgets",
      count: "300+ Products",
      glow: "oklch(0.85 0.15 200)",
    },
  ];
  return (
    <section id="phones" className="py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cats.map((cat, i) => (
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="glass-card p-8 flex flex-col items-center text-center cursor-pointer group"
              data-ocid={`categories.item.${i + 1}`}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{
                  background: `oklch(from ${cat.glow} l c h / 0.1)`,
                  border: `1px solid ${cat.glow}33`,
                  boxShadow: `0 0 20px ${cat.glow}22`,
                }}
              >
                <cat.icon size={28} style={{ color: cat.glow }} />
              </div>
              <h3
                className="font-black uppercase tracking-wide text-base mb-1"
                style={{ color: "oklch(0.97 0.008 240)" }}
              >
                {cat.label}
              </h3>
              <p
                className="text-xs uppercase tracking-widest"
                style={{ color: "oklch(0.72 0.02 240)" }}
              >
                {cat.count}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Bank Transfer Section ─────────────────────────────────────────────────────
const BANK_DETAILS = [
  {
    flag: "🇺🇸",
    country: "United States",
    bank: "Chase Bank",
    details: ["Routing: 021000021", "Account: 4532xxxxxxxx"],
  },
  {
    flag: "🇬🇧",
    country: "United Kingdom",
    bank: "Barclays Bank",
    details: ["Sort Code: 20-00-00", "Account: 12345678"],
  },
  {
    flag: "🇪🇺",
    country: "European Union",
    bank: "Deutsche Bank",
    details: ["IBAN: DE89 3704 0044", "0532 0130 00"],
  },
  {
    flag: "🇳🇬",
    country: "Nigeria",
    bank: "GTBank",
    details: ["Account: 0123456789", "Bank Code: 058"],
  },
  {
    flag: "🇰🇪",
    country: "Kenya",
    bank: "Equity Bank",
    details: ["Account: 0100123456789", "M-Pesa: 0712345678"],
  },
  {
    flag: "🇿🇦",
    country: "South Africa",
    bank: "FNB",
    details: ["Account: 62012345678", "Branch: 250655"],
  },
  {
    flag: "🇮🇳",
    country: "India",
    bank: "HDFC Bank",
    details: ["IFSC: HDFC0001234", "Account: 50100012345"],
  },
  {
    flag: "🇦🇪",
    country: "UAE",
    bank: "Emirates NBD",
    details: ["IBAN: AE070331234", "567890123456"],
  },
  {
    flag: "🇦🇺",
    country: "Australia",
    bank: "Commonwealth Bank",
    details: ["BSB: 062-000", "Account: 12345678"],
  },
];

function BankTransferSection() {
  return (
    <section id="bank-transfer" className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          title="LOCAL BANK TRANSFER"
          subtitle="Pay securely using your local bank"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {BANK_DETAILS.map((b, i) => (
            <motion.div
              key={b.country}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="glass-card p-6"
              data-ocid={`bank.item.${i + 1}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{b.flag}</span>
                <div>
                  <h3
                    className="font-black text-sm uppercase tracking-wide"
                    style={{ color: "oklch(0.97 0.008 240)" }}
                  >
                    {b.country}
                  </h3>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.85 0.15 200)" }}
                  >
                    {b.bank}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5">
                {b.details.map((d) => (
                  <div
                    key={d}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono"
                    style={{
                      background: "oklch(0.12 0.018 240)",
                      color: "oklch(0.72 0.02 240)",
                      border: "1px solid oklch(0.85 0.15 200 / 0.1)",
                    }}
                  >
                    <Building2
                      size={12}
                      style={{ color: "oklch(0.85 0.15 200)", flexShrink: 0 }}
                    />
                    {d}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div
          className="text-center p-5 rounded-2xl"
          style={{
            background: "oklch(0.12 0.018 240 / 0.6)",
            border: "1px solid oklch(0.85 0.15 200 / 0.2)",
          }}
        >
          <p className="text-sm" style={{ color: "oklch(0.72 0.02 240)" }}>
            📧 Contact support to initiate a transfer:{" "}
            <span className="neon-text-cyan font-bold">
              support@kutishop.com
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── AI Chatbot ────────────────────────────────────────────────────────────────
interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
}

function getBotResponse(input: string): string {
  const msg = input.toLowerCase();
  if (msg.includes("laptop"))
    return "We carry premium laptops starting from $1,499. Check out our Laptops section!";
  if (
    msg.includes("phone") ||
    msg.includes("accessory") ||
    msg.includes("accessories")
  )
    return "We have 200+ phone accessories! MagSafe chargers, cases, earbuds and more.";
  if (msg.includes("shipping") || msg.includes("deliver"))
    return "We ship worldwide! Standard delivery 5-7 days, express 2-3 days.";
  if (
    msg.includes("payment") ||
    msg.includes("bank") ||
    msg.includes("transfer")
  )
    return "We accept local bank transfers from 9+ countries. Scroll to our Bank Transfer section!";
  if (msg.includes("price") || msg.includes("cost"))
    return "Our prices are competitive! Check individual product pages for current pricing.";
  if (msg.includes("return") || msg.includes("refund"))
    return "We have a 30-day return policy on all items.";
  if (msg.includes("contact") || msg.includes("support"))
    return "Reach us at support@kutishop.com or use this chat for quick help!";
  return "Thanks for your message! For detailed help, please check our blog or contact our support team.";
}

function KutiBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "bot",
      text: "Hi! I'm KUTI-BOT, your tech assistant. Ask me anything about our products, shipping, or tech tips!",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function sendMessage() {
    const text = input.trim();
    if (!text) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "bot",
        text: getBotResponse(text),
      };
      setMessages((prev) => [...prev, botMsg]);
      setTyping(false);
    }, 1000);
  }

  return (
    <>
      {/* Floating Button */}
      <motion.button
        type="button"
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer bot-pulse"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.85 0.15 200), oklch(0.6 0.2 290))",
          boxShadow:
            "0 0 25px oklch(0.85 0.15 200 / 0.6), 0 0 50px oklch(0.6 0.2 290 / 0.3)",
          border: "none",
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        data-ocid="chatbot.button"
        aria-label="Open KUTI-BOT chat"
      >
        {open ? (
          <X size={22} style={{ color: "oklch(0.07 0.012 240)" }} />
        ) : (
          <Bot size={22} style={{ color: "oklch(0.07 0.012 240)" }} />
        )}
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-6 z-50 w-80 flex flex-col"
            style={{
              height: "420px",
              background:
                "linear-gradient(135deg, oklch(0.11 0.016 240 / 0.97), oklch(0.09 0.014 240 / 0.97))",
              border: "1px solid oklch(0.85 0.15 200 / 0.3)",
              borderRadius: "20px",
              boxShadow:
                "0 0 40px oklch(0.85 0.15 200 / 0.2), 0 20px 60px oklch(0 0 0 / 0.5)",
              backdropFilter: "blur(20px)",
            }}
            data-ocid="chatbot.panel"
          >
            {/* Header */}
            <div
              className="flex items-center gap-3 p-4 border-b"
              style={{ borderColor: "oklch(0.85 0.15 200 / 0.15)" }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.85 0.15 200), oklch(0.6 0.2 290))",
                }}
              >
                <Bot size={18} style={{ color: "oklch(0.07 0.012 240)" }} />
              </div>
              <div>
                <p className="font-black text-sm uppercase tracking-widest neon-text-cyan">
                  KUTI-BOT
                </p>
                <p
                  className="text-xs"
                  style={{ color: "oklch(0.72 0.02 240)" }}
                >
                  Your tech assistant
                </p>
              </div>
              <div className="ml-auto flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span
                  className="text-xs"
                  style={{ color: "oklch(0.72 0.02 240)" }}
                >
                  Online
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className="max-w-[80%] px-3 py-2 rounded-2xl text-sm"
                    style={
                      msg.role === "bot"
                        ? {
                            background: "oklch(0.85 0.15 200 / 0.12)",
                            border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                            color: "oklch(0.85 0.15 200)",
                            borderRadius: "16px 16px 16px 4px",
                          }
                        : {
                            background: "oklch(0.97 0.008 240 / 0.12)",
                            border: "1px solid oklch(0.97 0.008 240 / 0.2)",
                            color: "oklch(0.97 0.008 240)",
                            borderRadius: "16px 16px 4px 16px",
                          }
                    }
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div
                    className="px-4 py-3 rounded-2xl flex items-center gap-1"
                    style={{
                      background: "oklch(0.85 0.15 200 / 0.12)",
                      border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                      borderRadius: "16px 16px 16px 4px",
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div
              className="p-3 border-t flex gap-2"
              style={{ borderColor: "oklch(0.85 0.15 200 / 0.15)" }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Ask KUTI-BOT..."
                className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
                style={{
                  background: "oklch(0.12 0.018 240)",
                  border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                  color: "oklch(0.97 0.008 240)",
                }}
                data-ocid="chatbot.input"
              />
              <button
                type="button"
                onClick={sendMessage}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.85 0.15 200), oklch(0.6 0.2 290))",
                  flexShrink: 0,
                }}
                data-ocid="chatbot.button"
              >
                <Send size={14} style={{ color: "oklch(0.07 0.012 240)" }} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  const [email, setEmail] = useState("");
  const currentYear = new Date().getFullYear();
  const hostname = window.location.hostname;

  return (
    <footer
      className="pt-16 pb-8 px-6 mt-16"
      style={{
        background: "oklch(0.07 0.012 240)",
        borderTop: "1px solid oklch(0.85 0.15 200 / 0.1)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.85 0.15 200), oklch(0.6 0.2 290))",
                  color: "oklch(0.07 0.012 240)",
                }}
              >
                K
              </div>
              <span className="text-xl font-black tracking-widest uppercase gradient-text">
                KUTISHOP
              </span>
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Your premium destination for phone accessories, laptops &
              cutting-edge gadgets. Experience the future of technology today.
            </p>
            <div className="flex gap-3">
              {["T", "F", "I", "Y"].map((s) => (
                <button
                  type="button"
                  key={s}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                  style={{
                    border: "1px solid oklch(0.85 0.15 200 / 0.25)",
                    color: "oklch(0.85 0.15 200)",
                    background: "oklch(0.85 0.15 200 / 0.05)",
                  }}
                  data-ocid="footer.button"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4
              className="font-black uppercase tracking-widest text-sm mb-5"
              style={{ color: "oklch(0.97 0.008 240)" }}
            >
              Quick Links
            </h4>
            <ul className="space-y-3">
              {[
                "Home",
                "Products",
                "Blog",
                "About Us",
                "Contact",
                "Privacy Policy",
              ].map((link) => (
                <li key={link}>
                  <a
                    href="#home"
                    className="text-sm transition-colors hover:text-primary flex items-center gap-1"
                    style={{ color: "oklch(0.72 0.02 240)" }}
                    data-ocid="footer.link"
                  >
                    <ChevronRight size={12} /> {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4
              className="font-black uppercase tracking-widest text-sm mb-5"
              style={{ color: "oklch(0.97 0.008 240)" }}
            >
              Categories
            </h4>
            <ul className="space-y-3">
              {[
                "Phone Cases",
                "Chargers & Cables",
                "Earbuds & Headphones",
                "Laptops",
                "Smart Gadgets",
                "Accessories",
              ].map((cat) => (
                <li key={cat}>
                  <a
                    href="#home"
                    className="text-sm transition-colors hover:text-primary flex items-center gap-1"
                    style={{ color: "oklch(0.72 0.02 240)" }}
                    data-ocid="footer.link"
                  >
                    <ChevronRight size={12} /> {cat}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4
              className="font-black uppercase tracking-widest text-sm mb-5"
              style={{ color: "oklch(0.97 0.008 240)" }}
            >
              Newsletter
            </h4>
            <p
              className="text-sm mb-4"
              style={{ color: "oklch(0.72 0.02 240)" }}
            >
              Get the latest tech news and exclusive deals delivered to your
              inbox.
            </p>
            <div className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: "oklch(0.12 0.018 240)",
                  border: "1px solid oklch(0.85 0.15 200 / 0.2)",
                  color: "oklch(0.97 0.008 240)",
                }}
                data-ocid="newsletter.input"
              />
              <button
                type="button"
                className="btn-neon w-full flex items-center justify-center gap-2"
                onClick={() => setEmail("")}
                data-ocid="newsletter.submit_button"
              >
                <Mail size={14} /> SUBSCRIBE
              </button>
            </div>
          </div>
        </div>

        <div
          className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs"
          style={{
            borderTop: "1px solid oklch(0.85 0.15 200 / 0.08)",
            color: "oklch(0.55 0.018 240)",
          }}
        >
          <span>© {currentYear} KUTISHOP. All Rights Reserved.</span>
          <span>
            Built with ❤ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="neon-text-cyan hover:underline"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

// ─── App Shell ─────────────────────────────────────────────────────────────────
type ModalView = "none" | "signin" | "signup" | "admin";

function AppShell() {
  const [modal, setModal] = useState<ModalView>("none");
  const { isLoggedIn, user } = useAuth();

  // Show welcome toast when newly logged in
  const prevLoggedIn = useRef(false);
  const prevUser = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (isLoggedIn && !prevLoggedIn.current) {
      toast.success(`Welcome back, ${user?.username}! 👋`);
    }
    prevLoggedIn.current = isLoggedIn;
    prevUser.current = user?.username;
  }, [isLoggedIn, user]);

  return (
    <div className="min-h-screen">
      <NavBar
        onOpenSignIn={() => setModal("signin")}
        onOpenSignUp={() => setModal("signup")}
        onOpenAdmin={() => setModal("admin")}
      />
      <main>
        <HeroSection />
        {/* AdSense Leaderboard - Below hero */}
        <div className="max-w-7xl mx-auto px-6 pt-4 pb-2">
          <AdSlot variant="leaderboard" />
        </div>
        <CategoryBanner />
        <FeaturedProductsSection />
        <BlogSection />
        <BankTransferSection />
      </main>
      {/* AdSense Footer Banner */}
      <div className="max-w-7xl mx-auto px-6 pb-4">
        <AdSlot variant="banner" />
      </div>
      <Footer />
      <KutiBot />

      <AnimatePresence>
        {modal === "signup" && (
          <SignUpPage
            key="signup"
            onClose={() => setModal("none")}
            onGoSignIn={() => setModal("signin")}
          />
        )}
        {modal === "signin" && (
          <SignInPage
            key="signin"
            onClose={() => setModal("none")}
            onGoSignUp={() => setModal("signup")}
          />
        )}
        {modal === "admin" && (
          <AdminPanel key="admin" onClose={() => setModal("none")} />
        )}
      </AnimatePresence>

      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.13 0.018 240)",
            border: "1px solid oklch(0.85 0.15 200 / 0.3)",
            color: "oklch(0.97 0.008 240)",
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
