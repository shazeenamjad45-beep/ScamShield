import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, Menu, X, LogOut, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { elderMode, setElderMode, user, logout, history } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 inline-flex items-center gap-1.5 ${
      isActive
        ? 'bg-[#F2FBF7] text-[#059669] ring-1 ring-[#059669]/20'
        : 'text-[#1E293B]/75 hover:text-[#059669] hover:bg-[#F2FBF7]/70'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#059669]/12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#059669] group-hover:bg-[#10B981] transition-colors flex items-center justify-center shadow-sm shadow-[#059669]/25">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#1E293B]">
              Scam<span className="text-[#059669]">Shield</span>
            </span>
          </Link>

          {/* Desktop Navigation (Only when signed in) */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/scan" className={navLinkClass}>
                Scanner
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                History
                {history.length > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-[#059669]/12 text-[#059669] font-bold">
                    {history.length}
                  </span>
                )}
              </NavLink>
            </nav>
          )}

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setElderMode(!elderMode)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    elderMode
                      ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                      : 'bg-white text-[#1E293B] border-[#1E293B]/15 hover:border-[#059669] hover:text-[#059669]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Large Text
                </button>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2FBF7] text-xs font-bold text-[#1E293B] border border-[#059669]/15">
                  <User className="w-3.5 h-3.5 text-[#059669]" />
                  <span className="max-w-28 truncate">{user.name}</span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#1E293B]/75 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#1E293B] hover:text-[#059669] hover:bg-[#F2FBF7] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-[#059669] hover:bg-[#10B981] text-white shadow-sm shadow-[#059669]/20 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl text-[#1E293B] hover:bg-[#F2FBF7]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-[#059669]/10 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3.5 py-2 text-xs font-bold text-[#059669] bg-[#F2FBF7] rounded-xl">
                  Signed in as {user.name} ({user.email})
                </div>
                <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Home
                </NavLink>
                <NavLink to="/scan" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Scanner
                </NavLink>
                <NavLink to="/history" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  History ({history.length})
                </NavLink>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setElderMode(!elderMode)}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm font-semibold border ${
                      elderMode
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-white text-[#1E293B] border-[#1E293B]/20'
                    }`}
                  >
                    Large Text {elderMode ? 'ON' : 'OFF'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 px-3.5 py-2.5 rounded-xl text-sm font-bold text-red-600 bg-red-50 border border-red-200 text-left"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-[#1E293B] bg-[#F2FBF7]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-center bg-[#059669] text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
