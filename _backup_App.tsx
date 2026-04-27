import {
  Bell,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Settings,
  ShieldAlert,
  User,
  Video,
} from 'lucide-react';
import React from 'react';

export default function App() {
  return (
    <div className="h-[100dvh] w-full bg-[#f8fafc] flex flex-col font-sans relative overflow-hidden sm:max-w-md sm:mx-auto sm:border-x sm:border-slate-200 sm:shadow-2xl">
        
        {/* Header */}
        <header className="bg-[#032B5B] text-white px-5 pt-12 pb-4 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-10 bg-[#FFB800] rounded-b-full rounded-t-sm flex justify-center items-center relative overflow-hidden">
               <ShieldAlert size={18} className="text-[#032B5B] mb-2" />
               <div className="absolute bottom-0 w-full h-1/3 border-t-2 border-[#032B5B] border-dashed opacity-30"></div>
            </div>
            <div className="leading-tight">
              <div className="font-semibold text-sm">Simulación</div>
              <div className="font-bold text-base">UPCH</div>
            </div>
          </div>

        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto pb-24 hide-scrollbar">
          <div className="px-5 pt-6 pb-4">
            
            {/* Section Header */}
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-slate-800">Mis Simulaciones</h1>
              <button className="text-slate-500 hover:text-slate-700 transition-colors">
                <Settings size={22} />
              </button>
            </div>

            {/* Hero Card - Próxima Sesión */}
            <div className="bg-[#032B5B] rounded-2xl p-5 shadow-lg mb-8 text-white relative overflow-hidden">
               {/* Decorative background element */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-8"></div>
              
              <h2 className="text-sm font-medium text-slate-300 mb-1">Próxima Sesión</h2>
              <h3 className="text-xl font-bold mb-4 leading-tight">CÓDIGO AZUL PEDIÁTRICO</h3>
              
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-slate-200">
                  <Calendar size={16} className="shrink-0" />
                  <span>Miércoles, 15 Nov 15, 09:00 AM</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-200">
                  <MapPin size={16} className="shrink-0" />
                  <span>Aula 104 - Maniquí Adulto</span>
                </div>
              </div>

              <button className="w-full bg-[#FFB800] hover:bg-[#e6a600] text-[#032B5B] font-bold py-3 px-4 rounded-xl transition-colors text-sm shadow-md flex items-center justify-center gap-2">
                Iniciar Grabación con Cámara
              </button>
            </div>

            {/* List Header */}
            <h2 className="text-base font-bold text-slate-800 mb-3">Simulaciones Pendientes</h2>

            {/* List Items */}
            <div className="space-y-3">
              {/* Item 1 */}
              <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="bg-[#D32F2F] text-white rounded-lg flex flex-col items-center justify-center w-14 h-14 shrink-0 shadow-sm relative overflow-hidden">
                   <div className="bg-[#b71c1c] w-full text-center text-[10px] font-bold py-0.5 uppercase tracking-wider h-1/3 flex items-center justify-center">Nov</div>
                   <div className="font-bold text-lg leading-none mt-0.5">16</div>
                   <div className="text-[9px] font-medium mt-0.5 opacity-90">14:00</div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-800 text-sm truncate mb-0.5">Evaluación Vía Aérea</h4>
                  <div className="flex items-center text-xs text-slate-500 gap-1 opacity-80">
                     <Clock size={12} />
                     <span>Moderación</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                   <div className="w-8 h-8 rounded-full bg-[#FFB800] flex items-center justify-center shadow-sm">
                      <Video size={16} className="text-[#032B5B]" />
                   </div>
                   <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-0.5 bg-slate-100 rounded border border-slate-200">Reserva</span>
                </div>
              </div>

              {/* Item 2 */}
              <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="bg-[#D32F2F] text-white rounded-lg flex flex-col items-center justify-center w-14 h-14 shrink-0 shadow-sm relative overflow-hidden">
                   <div className="bg-[#b71c1c] w-full text-center text-[10px] font-bold py-0.5 uppercase tracking-wider h-1/3 flex items-center justify-center">Nov</div>
                   <div className="font-bold text-lg leading-none mt-0.5">17</div>
                   <div className="text-[9px] font-medium mt-0.5 opacity-90">10:00</div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-800 text-sm truncate mb-0.5">Simulación Paro Cardíaco</h4>
                  <div className="flex items-center text-xs text-slate-500 gap-1 opacity-80">
                     <Clock size={12} />
                     <span>Moderación</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                   <div className="w-8 h-8 rounded-full bg-[#FFB800] flex items-center justify-center shadow-sm">
                      <Video size={16} className="text-[#032B5B]" />
                   </div>
                   <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-0.5 bg-slate-100 rounded border border-slate-200">Reserva</span>
                </div>
              </div>

              {/* Notification Banner */}
              <button className="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3 text-left hover:bg-slate-50 transition-colors mt-2">
                <div className="w-8 h-8 rounded-full bg-[#FFF4D9] flex items-center justify-center shrink-0">
                   <Bell size={16} className="text-[#FFB800]" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 text-sm">Notificaciones</h4>
                  <p className="text-xs text-slate-500">Nueva Simulación programada</p>
                </div>
                <ChevronRight size={18} className="text-slate-400 shrink-0" />
              </button>
            </div>

          </div>
        </main>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-white border-t border-slate-200 px-2 pb-6 pt-3 flex justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-20">
          <button className="flex flex-col items-center gap-1 text-[#032B5B] min-w-[70px]">
            <Video size={22} className="stroke-[2.5px]" />
            <span className="text-[10px] font-bold">Simulación</span>
          </button>
          
          <button className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 transition-colors min-w-[70px]">
            <Calendar size={22} className="stroke-2" />
            <span className="text-[10px] font-medium">Mis Reservas</span>
          </button>
          
          <button className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 transition-colors min-w-[70px]">
            <Clock size={22} className="stroke-2" />
            <span className="text-[10px] font-medium">Historial</span>
          </button>
          
          <button className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 transition-colors min-w-[70px]">
            <User size={22} className="stroke-2" />
            <span className="text-[10px] font-medium">Perfil</span>
          </button>
        </nav>

        <style>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </div>
  );
}
