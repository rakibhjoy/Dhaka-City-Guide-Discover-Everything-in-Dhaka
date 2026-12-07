import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  GitCompare,
  Heart,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCompare } from "../context/CompareContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items: compareItems } = useCompare();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: "/explore", label: "Explore" },
    { to: "/areas", label: "Areas" },
    { to: "/categories", label: "Categories" },
    { to: "/markets", label: "Directory" },
  ];

  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
      isActive ? "text-[#FF5A5F]" : "text-slate-600 hover:text-[#FF5A5F]"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo — matches reference coral pin + clean lowercase/bold mark */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-full bg-[#FF5A5F]/10 text-[#FF5A5F] flex items-center justify-center group-hover:bg-[#FF5A5F] group-hover:text-white transition-colors">
              <MapPin className="w-4 h-4 stroke-[2.5]" />
            </span>
            <span className="font-display font-extrabold text-xl text-navy-900 tracking-tight">
              dhaka<span className="font-light text-slate-600">guide</span>
            </span>
          </Link>

          {/* Right Navigation & Actions */}
          <div className="hidden md:flex items-center gap-5">
            <nav className="flex items-center gap-1">
              {navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={linkClass}>
                  {link.label}
                </NavLink>
              ))}
              <NavLink to="/compare" className={linkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <span>Compare</span>
                  {compareItems.length > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FF5A5F] text-white rounded-full leading-none">
                      {compareItems.length}
                    </span>
                  )}
                </span>
              </NavLink>
            </nav>

            <div className="h-4 w-px bg-slate-200" />

            <div className="flex items-center gap-3">
              {user ? (
                <>
                  {user.is_staff && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-600 hover:text-amber-700"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Admin</span>
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-900 hover:text-[#FF5A5F] transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#FF5A5F]" />
                    <span>{user.username}</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#FF5A5F] transition-colors"
                    title="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-700 hover:text-[#FF5A5F] transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </Link>
              )}

              <Link
                to="/submit"
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-md bg-[#FF5A5F] hover:bg-[#E8484D] text-white text-[11px] font-bold uppercase tracking-[0.12em] transition-all shadow-sm hover:shadow-md"
              >
                <span>Add Listing</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-5 space-y-2 shadow-lg">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-slate-700 hover:bg-coral-50 hover:text-[#FF5A5F]"
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/compare"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-slate-700 hover:bg-coral-50"
          >
            <span className="inline-flex items-center gap-2">
              <GitCompare className="w-4 h-4" /> Compare
            </span>
            {compareItems.length > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-[#FF5A5F] text-white rounded-full">
                {compareItems.length}
              </span>
            )}
          </Link>
          <Link
            to="/submit"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-1 px-4 py-2.5 rounded-md bg-[#FF5A5F] text-white text-xs font-bold uppercase tracking-wider"
          >
            <span>Add Listing</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
          {user ? (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              {user.is_staff && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50"
                >
                  Admin Dashboard
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-navy-900 hover:bg-slate-50"
              >
                My Profile ({user.username})
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                  navigate("/");
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-[#FF5A5F]"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              onClick={() => setMobileOpen(false)}
              className="block text-center px-4 py-2.5 rounded-md border border-slate-200 text-xs font-semibold uppercase tracking-wider text-navy-900"
            >
              Log In / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
