import React from "react";
import { Link } from "react-router-dom";
import { Globe, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#F8FAFC] border-t border-slate-200/80 text-slate-600 mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#FF5A5F]/10 text-[#FF5A5F] flex items-center justify-center">
                <MapPin className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="font-display font-extrabold text-xl text-navy-900 tracking-tight">
                dhaka<span className="font-light text-slate-500">guide</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed">
              Organizing Dhaka&apos;s local knowledge into one clean, searchable, map-based city
              directory — built to scale across Bangladesh.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-bold text-navy-900 uppercase tracking-[0.12em] mb-4">
              Explore Dhaka
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li><Link to="/explore" className="hover:text-[#FF5A5F] transition-colors">Interactive Map</Link></li>
              <li><Link to="/areas" className="hover:text-[#FF5A5F] transition-colors">All 20 Dhaka Areas</Link></li>
              <li><Link to="/categories" className="hover:text-[#FF5A5F] transition-colors">20 Categories</Link></li>
              <li><Link to="/markets" className="hover:text-[#FF5A5F] transition-colors">Market Directory</Link></li>
              <li><Link to="/compare" className="hover:text-[#FF5A5F] transition-colors">Compare Locations</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold text-navy-900 uppercase tracking-[0.12em] mb-4">
              Popular Hubs
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li><Link to="/areas/old-dhaka" className="hover:text-[#FF5A5F] transition-colors">Old Dhaka Wholesale</Link></li>
              <li><Link to="/areas/elephant-road" className="hover:text-[#FF5A5F] transition-colors">Elephant Road IT &amp; Shoes</Link></li>
              <li><Link to="/areas/mirpur" className="hover:text-[#FF5A5F] transition-colors">Mirpur Furniture &amp; Sarees</Link></li>
              <li><Link to="/areas/dhanmondi" className="hover:text-[#FF5A5F] transition-colors">Dhanmondi Hospitals &amp; Food</Link></li>
              <li><Link to="/areas/gulshan" className="hover:text-[#FF5A5F] transition-colors">Gulshan &amp; Banani</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold text-navy-900 uppercase tracking-[0.12em] mb-4">
              Contribute
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li><Link to="/submit" className="hover:text-[#FF5A5F] transition-colors">Add a Listing</Link></li>
              <li><Link to="/auth" className="hover:text-[#FF5A5F] transition-colors">Create Free Account</Link></li>
              <li className="flex items-center gap-2 pt-2 text-slate-400">
                <Mail className="w-4 h-4 text-[#FF5A5F]" />
                <span>hello@dhakacityguide.bd</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Globe className="w-4 h-4 text-[#FF5A5F]" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Dhaka City Guide. Verified local directory powered by community &amp; admin curation.</p>
          <p>Only verified addresses, hours, and contact numbers are published.</p>
        </div>
      </div>
    </footer>
  );
}
