import React, { useState, useMemo, useEffect } from 'react'
import { Header } from '@/components/Header'
import { HeroBanner } from '@/components/HeroBanner'
import { WelcomeSection } from '@/components/WelcomeSection'
import { CoursesShowcase } from '@/components/CoursesShowcase'
import { AboutAndComplementarySections } from '@/components/AboutAndComplementarySections'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { ActionModals } from '@/components/ActionModals'
import { useSelectedProfile } from '@/hooks/use-selected-profile'
import { useShowcaseCourses } from '@/hooks/use-showcase-courses'
import { COURSES_DATA, type Course } from '@/data/courses'
import type { ProfileFilter } from '@/lib/profile-match'
import { courseInAudience } from '@/lib/profile-match'

const Index: React.FC = () => {
  // Perfil partilhado Home ↔ Catálogo (localStorage), bidirecional na navegação
  const { selectedProfile, setSelectedProfile } = useSelectedProfile()
  const [studentAreaOpen, setStudentAreaOpen] = useState(false)
  const [consultantOpen, setConsultantOpen] = useState(false)
  const [enrollCourse, setEnrollCourse] = useState<Course | null>(null)

  useEffect(() => {
    document.title = 'JV - Academy | Domine a Prática Jurídica com Autoridade'
  }, [])

  const { courses: showcaseCourses } = useShowcaseCourses()

  // Alterna ou define o perfil selecionado (slugs de `audiences`)
  const handleSelectProfile = (profile: ProfileFilter) => {
    if (profile === 'all') {
      setSelectedProfile(null)
      return
    }
    setSelectedProfile(selectedProfile === profile ? null : profile)
  }

  // Cursos filtrados dinamicamente em tempo real (crossfade / re-render limpo)
  const filteredCourses = useMemo(() => {
    if (!selectedProfile) return showcaseCourses
    return showcaseCourses.filter((course) => courseInAudience(course, selectedProfile))
  }, [showcaseCourses, selectedProfile])

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF8F5] text-[#2D3748]">
      {/* 1. Cabeçalho Superior Exato */}
      <Header
        onOpenStudentArea={() => setStudentAreaOpen(true)}
        onOpenEnrollModal={() => setEnrollCourse(COURSES_DATA[0])}
      />

      {/* Conteúdo Principal */}
      <main id="main" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
        {/* 2. Banner Principal (Hero Exato) com textura geométrica dourada e triagem */}
        <HeroBanner
          selectedProfile={selectedProfile}
          onSelectProfile={handleSelectProfile}
          onOpenConsultantModal={() => setConsultantOpen(true)}
        />

        {/* 2.5 Secção de Boas-Vindas (Marfim, player editorial + mensagem da Dra. Jacqueline) */}
        <WelcomeSection />

        {/* 3. Vitrine "Formações em Destaque" com cartões, caixas 3D, estrelas e botão esmeralda */}
        <CoursesShowcase
          courses={filteredCourses}
          selectedProfile={selectedProfile}
          onClearFilter={() => setSelectedProfile(null)}
        />

        {/* 4. Seções Complementares (Sobre a Dra. Jacqueline, Conteúdos Gratuitos, Mentoria) */}
        <AboutAndComplementarySections />
      </main>

      {/* 5. Rodapé - Barra de Confiança Exata */}
      <FooterTrustBar />

      {/* Modais de Ação (Área do Aluno, Falar com Consultor, Matrícula) */}
      <ActionModals
        studentAreaOpen={studentAreaOpen}
        onCloseStudentArea={() => setStudentAreaOpen(false)}
        consultantOpen={consultantOpen}
        onCloseConsultant={() => setConsultantOpen(false)}
        enrollCourse={enrollCourse}
        onCloseEnroll={() => setEnrollCourse(null)}
      />
    </div>
  )
}

export default Index
