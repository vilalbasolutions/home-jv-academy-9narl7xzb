import React from 'react'

export const FooterTrustBar: React.FC = () => {
  return (
    <footer className="w-full bg-[#FAF8F5] border-t border-[#D4933B]/20 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Barra de confiança exata da especificação */}
        <div className="flex items-center justify-center text-center">
          <p className="text-sm sm:text-base text-[#2D3748] font-medium leading-relaxed max-w-4xl">
            <span className="text-[#D4933B] font-bold">★</span>{' '}
            <span className="font-semibold text-[#452C26]">4.9/5</span> Avaliação Geral dos Alunos{' '}
            <span className="text-[#D4933B] mx-2 font-bold">•</span> Material de apoio e modelos
            inclusos <span className="text-[#D4933B] mx-2 font-bold">•</span> Garantia incondicional
            de 7 dias
          </p>
        </div>

        {/* Linha discreta de rodapé com créditos e coordenação */}
        <div className="mt-6 pt-6 border-t border-[#452C26]/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#2D3748]/75 gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-[#452C26]">JV - Academy</span>
            <span>— Coordenação: Dra. Jacqueline Jabour Vilalba</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Ambiente Seguro &amp; Certificado</span>
            <span>© {new Date().getFullYear()} Todos os direitos reservados.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
