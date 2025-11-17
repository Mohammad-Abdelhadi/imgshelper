import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0d1f5b] text-slate-300 p-4 flex justify-center items-center flex-shrink-0 border-t border-slate-700">
      <div className="flex items-center gap-3 text-sm font-medium">

        <p className="text-slate-400">
          Created by Mohammad Abdelhadi &bull; &copy; {new Date().getFullYear()} Imgs Helper
        </p>
      </div>
    </footer>
  );
};

export default Footer;