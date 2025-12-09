'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image'; 
import { Home, User, Briefcase, Github, Mail, Moon, Sun, Menu, X } from 'lucide-react'; // Added Menu and X icons
import { usePathname, useRouter } from 'next/navigation';
import { FaXTwitter } from 'react-icons/fa6';

// ⚠️ IMPORTANT: Replace this with the actual path to your profile image
const PROFILE_IMAGE_SRC = '/himanshuprofile.jpg'; 
const PROFILE_IMAGE_ALT = 'img"'; 

// Define the structure for navigation items
const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home, type: 'nav' },
  { id: 'about', label: 'About', icon: User, type: 'nav' },
  { id: 'projects', label: 'Projects', icon: Briefcase, type: 'nav' },
];

// Define the structure for external links and toggles
const UTILITY_ITEMS = [
  { id: 'twitter', label: 'Twitter', icon: FaXTwitter, type: 'external', url: 'https://x.com/himanshusahu-07' },
  { id: 'github', label: 'GitHub', icon: Github, type: 'external', url: 'https://github.com/himanshusahu-07' },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  // New state for handling mobile menu visibility
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // --- Theme Logic (omitted for brevity, assume it's the same) ---
  const getInitialIsDark = () => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (e) {
      return false;
    }
  };

  const [isDark, setIsDark] = useState(getInitialIsDark);

  const applyTheme = useCallback((dark) => {
    const html = document.documentElement;
    if (dark) {
      html.classList.add('dark');
      try { localStorage.setItem('theme', 'dark'); } catch (e) {}
    } else {
      html.classList.remove('dark');
      try { localStorage.setItem('theme', 'light'); } catch (e) {}
    }
    setIsDark(dark);
  }, []);

  useEffect(() => {
    applyTheme(isDark);
    let mql = null;
    try {
      if (window.matchMedia) {
        mql = window.matchMedia('(prefers-color-scheme: dark)');
        const sysPrefChangeHandler = (e) => {
          try {
            const saved = localStorage.getItem('theme');
            if (saved === null) {
              applyTheme(e.matches);
            }
          } catch (err) {
            applyTheme(e.matches);
          }
        };

        if (mql.addEventListener) { mql.addEventListener('change', sysPrefChangeHandler); } 
        else if (mql.addListener) { mql.addListener(sysPrefChangeHandler); }
      }
    } catch (e) { /* ignore */ }

    const storageHandler = (ev) => {
      if (ev.key === 'theme') {
        if (ev.newValue === 'dark') applyTheme(true);
        else if (ev.newValue === 'light') applyTheme(false);
      }
    };
    window.addEventListener('storage', storageHandler);

    return () => {
      if (mql) {
        try {
          if (mql.removeEventListener) mql.removeEventListener('change', () => {});
          else if (mql.removeListener) mql.removeListener(() => {});
        } catch (e) {}
      }
      window.removeEventListener('storage', storageHandler);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    const currentlyDark = html.classList.contains('dark');
    applyTheme(!currentlyDark);
  };

  // --- Navigation Handlers ---
  const handleScroll = (id) => {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (isMenuOpen) setIsMenuOpen(false); // Close menu after click
  };

  const handleNavClick = (id) => {
    if (id === 'home') {
      if (pathname === '/') {
        handleScroll('home');
      } else {
        router.push('/');
      }
    } else {
      handleScroll(id);
    }
  };

  const openExternalLink = (url) => {
    if (url && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // --- Rendered Component ---
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full 
        bg-transparent dark:bg-transparent backdrop-blur-lg
        backdrop-blur-md shadow-inner text-shadow-lg transition-colors
        p-4"
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center h-full">
        {/* Left Side: Profile Image and Mobile Menu Button */}
        <div className="flex items-center space-x-4">
            {/* Profile Image (Always visible) */}
        

            {/* Mobile Menu Button (Visible on small screens) */}
            <button 
                className="md:hidden text-gray-700 dark:text-gray-300"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle navigation menu"
            >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
        </div>

        {/* Center: Desktop Navigation Links (Hidden on small screens) */}
        <div className="hidden md:flex items-center space-x-6">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="flex items-center space-x-2 text-lg font-medium 
                         text-gray-700 hover:text-indigo-600 
                         dark:text-gray-300 dark:hover:text-indigo-400 
                         transition-colors"
              aria-label={item.label}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span> 
            </button>
          ))}
        </div>

        {/* Right Side: Utility Icons (Icons Only, Always Visible) */}
        <div className="flex items-center space-x-6">
          {UTILITY_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => openExternalLink(item.url)}
              className="text-gray-700 hover:text-indigo-600 
                         dark:text-gray-300 dark:hover:text-indigo-400 transition-colors"
              aria-label={item.label}
              title={item.label}
            >
              <item.icon className="w-6 h-6" />
            </button>
          ))}

          {/* Separator */}
          <span className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2" aria-hidden />

          {/* Theme Toggle (Icon Only) */}
          <button
            onClick={toggleTheme}
            className="text-gray-700 hover:text-indigo-600 
                       dark:text-gray-300 dark:hover:text-indigo-400 transition-colors"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title="Toggle Theme"
          >
            {isDark ? (
              <Sun className="w-6 h-6" />
            ) : (
              <Moon className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>
      
      {/* Mobile Menu Dropdown (Conditionally rendered) */}
      <div className={`md:hidden ${isMenuOpen ? 'block' : 'hidden'} mt-4`}>
        <div className="flex flex-col space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={`mobile-${item.id}`}
              onClick={() => handleNavClick(item.id)}
              className="flex items-center space-x-3 p-2 text-base font-medium 
                         text-gray-700 hover:bg-gray-100 
                         dark:text-gray-300 dark:hover:bg-gray-800 
                         rounded-md transition-colors"
              aria-label={item.label}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span> 
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}