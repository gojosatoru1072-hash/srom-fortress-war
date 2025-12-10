import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full p-4 border-b border-slate-700 bg-slate-950/95 backdrop-blur-md sticky top-0 z-50 shadow-2xl shadow-black">
      <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
        
        {/* Left Logo */}
        <div className="flex-shrink-0">
            <img 
                src="https://i.ibb.co/5tm1LX2/image-1.png" 
                alt="SR Mobile Logo" 
                className="h-20 md:h-28 object-contain ml-2 drop-shadow-[0_0_10px_rgba(245,158,11,0.8)] transition-transform hover:scale-110 duration-300"

            />
        </div>

        {/* Center Title */}
        <div className="flex flex-col items-center justify-center text-center">
            <span className="text-amber-500 font-bold tracking-[0.5em] text-xs md:text-sm uppercase mb-1 drop-shadow-md">
                SROM Mobile
            </span>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-fantasy font-black tracking-wide leading-none text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-500 to-red-700 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] filter">
                CROSS-SERVER<br/>FORTRESS WAR
            </h1>
            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent mt-2 opacity-70"></div>
        </div>

        {/* Right Logo */}
        <div className="flex-shrink-0">
             <img 
                src="https://i.ibb.co/0jFbXcvX/image-2.png" 
                alt="Huyen Thoai Lu Khach Logo" 
                className="h-20 md:h-28 object-contain mr-2 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)] transition-transform hover:scale-110 duration-300"
            />
        </div>
      </div>
    </header>
  );
};