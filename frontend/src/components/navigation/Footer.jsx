import { Link } from 'react-router-dom';
import {
  Magnet,
  Phone,
  Mail,
  MapPin,
  Linkedin,
  Instagram,
  Youtube,
  MessageCircle,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#101D35] text-slate-300 mt-auto">
      <div className="container-industrial py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand & Social */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#174A78] flex items-center justify-center text-[#F28C28]">
                <Magnet className="w-5 h-5" />
              </div>
              <div>
                <span className="block font-bold text-white text-base">ELECTRO FLUX</span>
                <span className="block text-[10px] uppercase tracking-widest text-slate-400">
                  Equipments Pvt. Ltd.
                </span>
              </div>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-slate-400 leading-relaxed">
              ISO 9001:2015 certified manufacturer &amp; exporter of industrial lifting electromagnets,
              magnetic separators, and vibrating equipment since 2005.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://www.linkedin.com/company/electro-flux-equipments-pvt-ltd/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2 rounded-lg bg-white/5 hover:bg-[#174A78] text-slate-300 hover:text-white transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/electrofluxpvtltd/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="p-2 rounded-lg bg-white/5 hover:bg-[#174A78] text-slate-300 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.youtube.com/@TechElectroflux"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="p-2 rounded-lg bg-white/5 hover:bg-[#174A78] text-slate-300 hover:text-white transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="https://api.whatsapp.com/send?phone=919944989245&text=Hello%20Electroflux,%20I%20have%20something%20to%20ask..."
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="p-2 rounded-lg bg-white/5 hover:bg-emerald-600 text-slate-300 hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Navigation</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/our-story" className="hover:text-white transition-colors">Our Story</Link></li>
              <li><Link to="/equipments" className="hover:text-white transition-colors">Equipments</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link to="/service-and-repair-work" className="hover:text-white transition-colors">Service &amp; Repair</Link></li>
              <li><Link to="/clients" className="hover:text-white transition-colors">Clients</Link></li>
              <li><Link to="/careers" className="hover:text-white transition-colors">Careers</Link></li>
              <li><Link to="/blogs" className="hover:text-white transition-colors">Blogs</Link></li>
              <li><Link to="/contact-us" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Products</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/products/lifting-electromagnets" className="hover:text-white transition-colors">Lifting Electromagnets</Link></li>
              <li><Link to="/products/excavator-electromagnets" className="hover:text-white transition-colors">Excavator Electromagnets</Link></li>
              <li><Link to="/products/conveyor-magnets" className="hover:text-white transition-colors">Conveyor Magnets</Link></li>
              <li><Link to="/products/magnetic-separators" className="hover:text-white transition-colors">Magnetic Separators</Link></li>
              <li><Link to="/products/plate-magnets" className="hover:text-white transition-colors">Plate &amp; Hump Magnets</Link></li>
              <li><Link to="/products/vibrating-equipments" className="hover:text-white transition-colors">Vibrating Equipments</Link></li>
            </ul>
          </div>

          {/* Industries */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Industries</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/industry/steel" className="hover:text-white transition-colors">Steel Industries</Link></li>
              <li><Link to="/industry/foundry" className="hover:text-white transition-colors">Foundries</Link></li>
              <li><Link to="/industry/scrap" className="hover:text-white transition-colors">Scrap Industries</Link></li>
              <li><Link to="/industry/captive-power-plants" className="hover:text-white transition-colors">Captive Power Plants</Link></li>
              <li><Link to="/industry/coal" className="hover:text-white transition-colors">Coal &amp; Mining</Link></li>
              <li><Link to="/industry/cement" className="hover:text-white transition-colors">Cement &amp; Sugar</Link></li>
              <li><Link to="/industry/recycling" className="hover:text-white transition-colors">Recycling &amp; Plastic</Link></li>
              <li><Link to="/industry/food-processing" className="hover:text-white transition-colors">Food Processing</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-xs sm:text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-200 block">Corporate Office:</strong>
                  No. 76A (NP), 11th Street, SIDCO Industrial Estate, Ambattur, Chennai – 600 098.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-200 block">Factory:</strong>
                  No. 31A/22, 4th Cross Main Road, North Sector, SIDCO Industrial Estate, Ambattur, Chennai – 600 098.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <a href="tel:+914429570945" className="block hover:text-white transition-colors">+91 44 2957 0945 / 0946</a>
                  <a href="tel:04442189128" className="block hover:text-white transition-colors">044 4218 9128 / 29</a>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <a href="mailto:sales@electrofluxpvtltd.com" className="block hover:text-white transition-colors">sales@electrofluxpvtltd.com</a>
                  <a href="mailto:marketing@electrofluxpvtltd.com" className="block hover:text-white transition-colors">marketing@electrofluxpvtltd.com</a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-industrial py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Electro Flux Equipments Pvt. Ltd. All rights reserved.</p>
          <p>ISO 9001:2015 Certified | Chennai, India</p>
        </div>
      </div>
    </footer>
  );
}
