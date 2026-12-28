import React from 'react'
import { Scale, Users, FileText, ShieldCheck, Briefcase, Heart } from 'lucide-react'
import type { Course } from '@/data/courses'

interface Course3DBoxProps {
  course: Course
  className?: string
}

export const Course3DBox: React.FC<Course3DBoxProps> = ({ course, className = '' }) => {
  const { boxTheme } = course

  const renderIcon = () => {
    switch (boxTheme.iconType) {
      case 'scales':
        return <Scale className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
      case 'family':
        return <Users className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
      case 'passport':
        return <FileText className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
      case 'shield':
        return <ShieldCheck className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
      case 'briefcase':
        return <Briefcase className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
      case 'baby':
        return <Heart className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
      default:
        return <Scale className="w-6 h-6 text-[#D4933B]" strokeWidth={1.5} />
    }
  }

  return (
    <div
      className={`relative flex items-center justify-center py-4 select-none ${className}`}
      aria-hidden="true"
    >
      {/* Perspective Container */}
      <div
        className="relative transition-transform duration-300 ease-out group-hover:scale-[1.03] group-hover:-rotate-1"
        style={{ perspective: '900px' }}
      >
        {/* Soft realistic cast shadow on ground */}
        <div
          className="absolute -bottom-3 left-3 right-3 h-5 rounded-full blur-md opacity-35"
          style={{ background: 'radial-gradient(ellipse, #452C26 0%, transparent 70%)' }}
        />

        {/* 3D Box Assembly */}
        <div
          className="relative flex items-stretch transform"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateY(-14deg) rotateX(4deg) rotateZ(1deg)',
          }}
        >
          {/* Left Spine (Thick book/software box side) */}
          <div
            className="w-7 sm:w-8 rounded-l-[4px] relative overflow-hidden flex flex-col justify-between py-3 px-1 border-r border-black/30 shadow-[-4px_6px_14px_rgba(0,0,0,0.28)]"
            style={{
              backgroundColor: boxTheme.spineColor,
              background: `linear-gradient(90deg, ${boxTheme.spineColor} 0%, rgba(0,0,0,0.4) 100%)`,
            }}
          >
            {/* Top gold seal on spine */}
            <div className="w-2 h-2 mx-auto rounded-full bg-[#D4933B] shadow-sm" />

            {/* Rotated spine text */}
            <div className="flex-1 flex items-center justify-center overflow-hidden py-1">
              <span
                className="text-[9px] font-semibold tracking-wider text-[#FAF8F5]/80 uppercase whitespace-nowrap -rotate-90 transform font-sans"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
              >
                JV ACADEMY
              </span>
            </div>

            {/* Bottom insignia */}
            <div className="text-[7px] text-center font-serif text-[#D4933B] font-bold">jv</div>
          </div>

          {/* Front Cover */}
          <div
            className="w-40 sm:w-44 h-52 sm:h-56 rounded-r-[5px] relative overflow-hidden flex flex-col justify-between p-3.5 shadow-[6px_10px_24px_rgba(69,44,38,0.32)] border-t border-r border-b border-[#FAF8F5]/15"
            style={{
              background: `linear-gradient(145deg, ${boxTheme.frontGradient[0]} 0%, ${boxTheme.frontGradient[1]} 100%)`,
            }}
          >
            {/* Glossy lighting overlay diagonal */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.2) 100%)',
              }}
            />

            {/* Subtle gold line border inside box */}
            <div className="absolute inset-1.5 border border-[#D4933B]/25 rounded-[3px] pointer-events-none" />

            {/* Top row of box */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[8px] tracking-[0.16em] text-[#D4933B] font-semibold uppercase font-sans">
                JV • ACADEMY
              </span>
              <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-[#D4933B]/20 text-[#FAF8F5] border border-[#D4933B]/40 font-medium tracking-wider uppercase font-sans">
                {boxTheme.badgeText}
              </span>
            </div>

            {/* Middle artwork: icon + course title excerpt */}
            <div className="relative z-10 my-auto flex flex-col items-center text-center px-1">
              <div className="w-11 h-11 rounded-full bg-black/35 border border-[#D4933B]/40 flex items-center justify-center mb-2 shadow-inner">
                {renderIcon()}
              </div>

              <div className="text-[12px] sm:text-[13px] font-serif font-bold text-[#FAF8F5] leading-tight line-clamp-3">
                {course.title}
              </div>

              <div className="w-8 h-[1px] bg-[#D4933B] my-1.5 opacity-80" />

              <span className="text-[8.5px] text-[#FAF8F5]/80 font-sans tracking-wide">
                Dra. Jacqueline Jabour Vilalba
              </span>
            </div>

            {/* Bottom badge */}
            <div className="relative z-10 flex items-center justify-between pt-1 border-t border-white/10 text-[8px] text-[#FAF8F5]/70 font-sans">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4933B]" />
                {course.hours}h Certificada
              </span>
              <span className="font-semibold text-[#D4933B]">Edição 2025</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
