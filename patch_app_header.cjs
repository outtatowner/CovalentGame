const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf8');

const targetHeader = `<header className="h-16 border-b border-[#3C424A] bg-[#1D2024] flex items-center justify-between px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.3)] z-50">`;
const replaceHeader = `<header className="h-12 sm:h-16 border-b border-[#3C424A] bg-[#1D2024] flex items-center justify-between px-2 sm:px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.3)] z-50">`;
file = file.replace(targetHeader, replaceHeader);

const targetLogo = `<div className="w-10 h-10 rounded-lg bg-[#141618] border border-[#00F0FF]/30 flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,240,255,0.08)]">`;
const replaceLogo = `<div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#141618] border border-[#00F0FF]/30 flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,240,255,0.08)]">`;
file = file.replace(targetLogo, replaceLogo);

const targetSparkles = `<Sparkles className="w-5 h-5 text-[#00F0FF] animate-pulse" />`;
const replaceSparkles = `<Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#00F0FF] animate-pulse" />`;
file = file.replace(targetSparkles, replaceSparkles);

const targetTitle = `<h1 className="text-sm font-black tracking-widest text-[#E0E0E0] uppercase flex items-center gap-1.5">`;
const replaceTitle = `<h1 className="text-xs sm:text-sm font-black tracking-widest text-[#E0E0E0] uppercase flex items-center gap-1.5">`;
file = file.replace(targetTitle, replaceTitle);

const targetSubtitle = `<p className="text-[9px] text-[#9CA3AF] uppercase font-mono tracking-tight">4D Projection Manifold & Cohomeostasis Suite</p>`;
const replaceSubtitle = `<p className="text-[7px] sm:text-[9px] text-[#9CA3AF] uppercase font-mono tracking-tight hidden xs:block">4D Projection Manifold & Cohomeostasis Suite</p>`;
file = file.replace(targetSubtitle, replaceSubtitle);

const targetStats = `{/* Global Stats */}
        <div className="flex items-center space-x-6 font-mono text-[10px] bg-[#141618] px-4 py-2 rounded-lg border border-[#3C424A]">`;
const replaceStats = `{/* Global Stats */}
        <div className="hidden lg:flex items-center space-x-6 font-mono text-[10px] bg-[#141618] px-4 py-2 rounded-lg border border-[#3C424A]">`;
file = file.replace(targetStats, replaceStats);

const targetFooter = `<footer className="h-8 border-t border-[#3C424A] bg-[#141618] flex items-center justify-between px-6 text-[9.5px] text-[#666] font-mono shrink-0">`;
const replaceFooter = `<footer className="h-6 sm:h-8 border-t border-[#3C424A] bg-[#141618] flex items-center justify-between px-2 sm:px-6 text-[8px] sm:text-[9.5px] text-[#666] font-mono shrink-0">`;
file = file.replace(targetFooter, replaceFooter);

fs.writeFileSync('src/App.tsx', file);
console.log("App.tsx header updated");
