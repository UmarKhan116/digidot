import React from "react";
import "./style.css";

const navLinks = [
  { name: "AI Departments", icon: (
<img 
      src="/Assets/Group.svg" 
      alt="Dashboard" 
      className="w-5 h-5"
    />  ) },
];

export const Sidebar = () => {
  return (
    <aside className="h-screen w-64 bg-white border-r flex flex-col justify-between shadow-sm">
      {/* Logo Area */}
      <div className="px-6 py-6 flex items-center gap-2 border-b">
      <img style={{width: 111.64, height: 66, left: 66.18, top: 0, position: 'absolute'}}
          src="/Assets/logo.png" 
          alt="Logo" 
        />      </div>
      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {navLinks.map((link) => (
            <li key={link.name}>
              <a
                href="#"
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
              >
                {link.icon}
                <span className="font-medium">{link.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {/* Footer */}
      <div className="px-6 py-4 border-t text-xs text-gray-400">
        &copy; {new Date().getFullYear()} DigiDot
      </div>
    </aside>
  );
};

export default Sidebar;
