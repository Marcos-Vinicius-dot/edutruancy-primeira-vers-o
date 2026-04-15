'use client';

import Link from 'next/link';
import { GraduationCap, Users, BookOpen } from 'lucide-react';

export default function LoginSelectPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 px-4">
      <div className="w-full max-w-lg">
        {/* Logo/Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-2xl mb-4 shadow-lg">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">EduTruancy</h1>
          <p className="text-lg text-gray-600">Plataforma de prevenção à evasão escolar</p>
        </div>

        {/* Selection Cards */}
        <div className="grid gap-5">
          <Link href="/login/aluno" className="block">
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-transparent hover:border-blue-400 hover:shadow-xl transition-all cursor-pointer group">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors flex-shrink-0">
                  <BookOpen className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">Sou Aluno</h2>
                  <p className="text-sm text-gray-600">
                    Acesse para compartilhar suas preocupações e acompanhar respostas
                  </p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/login/gestor" className="block">
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-transparent hover:border-green-400 hover:shadow-xl transition-all cursor-pointer group">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-500 transition-colors flex-shrink-0">
                  <Users className="w-8 h-8 text-green-600 group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">Sou Gestor</h2>
                  <p className="text-sm text-gray-600">
                    Acesse para gerenciar mensagens, analisar dados e responder alunos
                  </p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Plataforma de prevenção à evasão escolar
        </p>
      </div>
    </div>
  );
}
