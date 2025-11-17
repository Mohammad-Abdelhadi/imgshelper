import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-[#0d1f5b] text-white p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-center flex-shrink-0 border-b border-slate-700">
      <div className="text-center sm:text-left mb-4 sm:mb-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Imgs Helper
        </h1>
        <p className="text-sm sm:text-base text-slate-300">
          Image Compression & Conversion Tool
        </p>
      </div>
   
    </header>
  );
};

export default Header;