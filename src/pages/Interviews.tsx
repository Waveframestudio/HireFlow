import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Mail,
  Plus,
  Star,
  Video,
  X,
} from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { useToast } from '../context/ToastContext';
import { Application, Candidate, Interview, InterviewType, Job } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';
import { CompleteInterviewModal } from '../components/CompleteInterviewModal';
import { EmailModal } from '../components/EmailModal';
import { EmailTemplateContext, EmailTemplateKey } from '../lib/emailTemplates';
import { downloadIcsFile, generateGoogleCalendarUrl } from '../lib/calendar';
import { ROLE_LABELS, useAuth } from '../context/AuthContext';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { useDropdownAnimation } from '../hooks/useDropdownAnimation';

const TYPE_LABELS: Record<InterviewType, string> = {
  screening: 'Screening Telefónico',
  technical: 'Entrevista Técnica',
  hr: 'Entrevista RRHH',
  final: 'Entrevista Final',
};

const INTERVIEW_TYPE_CONFIG: Record<
  InterviewType,
  { label: string; desc: string; dot: string }
> = {
  screening: {
    label: 'Screening Telefónico',
    desc: 'Filtro preliminar y expectativas',
    dot: 'bg-blue-500',
  },
  hr: {
    label: 'Entrevista RRHH',
    desc: 'Fit cultural y competencias',
    dot: 'bg-indigo-500',
  },
  technical: {
    label: 'Entrevista Técnica',
    desc: 'Evaluación técnica y código',
    dot: 'bg-purple-500',
  },
  final: {
    label: 'Entrevista Final',
    desc: 'Definición directiva y propuesta',
    dot: 'bg-emerald-500',
  },
};

interface InterviewTypeDropdownProps {
  value: InterviewType;
  onChange: (val: InterviewType) => void;
}

const InterviewTypeDropdown: React.FC<InterviewTypeDropdownProps> = ({
  value,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { shouldRender, dropdownClass } = useDropdownAnimation(isOpen);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const current = INTERVIEW_TYPE_CONFIG[value] || INTERVIEW_TYPE_CONFIG.screening;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between border rounded-lg px-2.5 py-2 text-xs font-medium outline-none transition-all cursor-pointer h-[38px] ${
          isOpen
            ? 'border-[#EC623E] ring-1 ring-[#EC623E] bg-white'
            : 'border-[#EFE3D3] bg-[#FAF4EC]/40 hover:bg-white focus:border-[#EC623E]'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <span className={`w-2 h-2 rounded-full ${current.dot} shrink-0`} />
          <span className="text-[#11314E] font-semibold truncate">{current.label}</span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#EC623E]' : ''
          }`}
        />
      </button>

      {shouldRender && (
        <div className={`absolute left-0 right-0 top-full mt-1 bg-white border border-[#EFE3D3] rounded-xl shadow-xl py-1 z-50 overflow-hidden ${dropdownClass}`}>
          {(['screening', 'hr', 'technical', 'final'] as InterviewType[]).map((t) => {
            const config = INTERVIEW_TYPE_CONFIG[t];
            const isSelected = value === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  onChange(t);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer border-b last:border-b-0 border-[#EFE3D3]/40 ${
                  isSelected
                    ? 'bg-[#FAF4EC] text-[#EC623E] font-bold'
                    : 'text-[#11314E] hover:bg-[#FAF4EC]/70 hover:text-[#EC623E]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                    <span className="font-semibold text-xs">{config.label}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-normal pl-4 mt-0.5">
                    {config.desc}
                  </p>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#EC623E] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface InterviewApplicationDropdownProps {
  applications: Application[];
  candidates: Candidate[];
  jobs: Job[];
  value: string;
  onChange: (appId: string) => void;
}

const InterviewApplicationDropdown: React.FC<InterviewApplicationDropdownProps> = ({
  applications,
  candidates,
  jobs,
  value,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { shouldRender, dropdownClass } = useDropdownAnimation(isOpen);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const selectedApp = applications.find((a) => a.id === value);
  const selectedCandidate = selectedApp
    ? candidates.find((c) => c.id === selectedApp.candidate_id)
    : null;
  const selectedJob = selectedApp
    ? jobs.find((j) => j.id === selectedApp.job_id)
    : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between border rounded-lg px-3 py-2 text-xs font-medium outline-none transition-all cursor-pointer h-[38px] ${
          isOpen
            ? 'border-[#EC623E] ring-1 ring-[#EC623E] bg-white'
            : 'border-[#EFE3D3] bg-[#FAF4EC]/40 hover:bg-white focus:border-[#EC623E]'
        }`}
      >
        <span className={`truncate ${value ? 'text-[#11314E] font-semibold' : 'text-slate-400'}`}>
          {selectedCandidate && selectedJob
            ? `${selectedCandidate.full_name} — ${selectedJob.title}`
            : 'Seleccionar postulación...'}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#EC623E]' : ''
          }`}
        />
      </button>

      {shouldRender && (
        <div className={`absolute left-0 right-0 top-full mt-1 bg-white border border-[#EFE3D3] rounded-xl shadow-xl py-1 z-50 max-h-56 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${dropdownClass}`}>
          {applications.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-400 italic">No hay postulaciones registradas</p>
          ) : (
            applications.map((a) => {
              const c = candidates.find((x) => x.id === a.candidate_id);
              const j = jobs.find((x) => x.id === a.job_id);
              const isSelected = value === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onChange(a.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer border-b last:border-b-0 border-[#EFE3D3]/40 ${
                    isSelected
                      ? 'bg-[#FAF4EC] text-[#EC623E] font-bold'
                      : 'text-[#11314E] hover:bg-[#FAF4EC]/70 hover:text-[#EC623E]'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold truncate">{c?.full_name}</p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {j?.title} · {j?.department}
                    </p>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#EC623E] shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

interface InterviewDateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const TIME_SLOTS = [
  '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00',
];

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEKDAY_NAMES = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

const InterviewDateTimePicker: React.FC<InterviewDateTimePickerProps> = ({
  value,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { shouldRender, dropdownClass } = useDropdownAnimation(isOpen);
  const ref = useRef<HTMLDivElement>(null);

  const parsedDate = value ? new Date(value) : null;
  const initialYear = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate.getFullYear() : new Date().getFullYear();
  const initialMonth = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate.getMonth() : new Date().getMonth();

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);

  const selectedDay = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate.getDate() : null;
  const selectedYear = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate.getFullYear() : null;
  const selectedMonth = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate.getMonth() : null;

  const currentSelectedTime = parsedDate && !isNaN(parsedDate.getTime())
    ? `${String(parsedDate.getHours()).padStart(2, '0')}:${String(parsedDate.getMinutes()).padStart(2, '0')}`
    : '10:00';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    const timeToUse = currentSelectedTime || '10:00';
    const monthStr = String(viewMonth + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    onChange(`${viewYear}-${monthStr}-${dayStr}T${timeToUse}`);
  };

  const handleSelectTime = (timeStr: string) => {
    const y = selectedYear ?? viewYear;
    const m = selectedMonth ?? viewMonth;
    const d = selectedDay ?? new Date().getDate();
    const monthStr = String(m + 1).padStart(2, '0');
    const dayStr = String(d).padStart(2, '0');
    onChange(`${y}-${monthStr}-${dayStr}T${timeStr}`);
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const formatDisplay = () => {
    if (!value) return 'Seleccionar fecha y hora...';
    const d = new Date(value);
    if (isNaN(d.getTime())) return 'Seleccionar fecha y hora...';
    return (
      d.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }) +
      ' · ' +
      d.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
      }) +
      ' hs'
    );
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between border rounded-lg px-2.5 py-2 text-xs font-medium outline-none transition-all cursor-pointer h-[38px] ${
          isOpen
            ? 'border-[#EC623E] ring-1 ring-[#EC623E] bg-white'
            : 'border-[#EFE3D3] bg-[#FAF4EC]/40 hover:bg-white focus:border-[#EC623E]'
        }`}
      >
        <span
          className={`truncate ${
            value ? 'text-[#11314E] font-semibold' : 'text-slate-400'
          }`}
        >
          {formatDisplay()}
        </span>
        <CalendarClock
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-colors ${
            isOpen ? 'text-[#EC623E]' : ''
          }`}
        />
      </button>

      {shouldRender && (
        <div className={`absolute right-0 top-full mt-1.5 w-[360px] bg-white border border-[#EFE3D3] rounded-2xl shadow-2xl p-3 z-50 ${dropdownClass}`}>
          <div className="flex divide-x divide-[#EFE3D3]/60">
            {/* Lado Izquierdo: Calendario */}
            <div className="pr-3 w-[220px] shrink-0">
              {/* Header de mes y navegación */}
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#EFE3D3]/60">
                <span className="font-bold text-xs text-[#11314E]">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1 rounded-md text-slate-400 hover:text-[#11314E] hover:bg-[#FAF4EC] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1 rounded-md text-slate-400 hover:text-[#11314E] hover:bg-[#FAF4EC] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Días de la semana */}
              <div className="grid grid-cols-7 gap-1 text-center mb-1">
                {WEEKDAY_NAMES.map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 uppercase">
                    {d}
                  </span>
                ))}
              </div>

              {/* Días del mes */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-6 w-6" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const isSelected =
                    selectedDay === day &&
                    selectedMonth === viewMonth &&
                    selectedYear === viewYear;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={`h-6 w-6 mx-auto rounded-md text-[11px] font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EC623E] text-white shadow-xs font-bold'
                          : 'text-[#11314E] hover:bg-[#FAF4EC] hover:text-[#EC623E]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lado Derecho: Horarios a la par */}
            <div className="pl-3 w-[125px] flex flex-col justify-between shrink-0">
              <div>
                <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#EFE3D3]/60">
                  <span className="text-[10px] font-bold text-[#11314E]/70 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#EC623E]" />
                    Hora
                  </span>
                  <span className="text-[10px] font-bold text-[#EC623E] bg-[#FAF4EC] px-1 py-0.5 rounded border border-[#EFE3D3]">
                    {currentSelectedTime} hs
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 max-h-[165px] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = currentSelectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleSelectTime(slot)}
                        className={`py-1 text-[10px] font-semibold rounded transition-all cursor-pointer text-center ${
                          isSelected
                            ? 'bg-[#EC623E] text-white shadow-xs font-bold'
                            : 'bg-[#FAF4EC]/60 hover:bg-[#FAF4EC] hover:text-[#EC623E] text-slate-700 border border-[#EFE3D3]/60'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Botón Listo */}
              <div className="pt-2 border-t border-[#EFE3D3]/60 mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-1 text-[11px] font-bold bg-[#11314E] hover:bg-[#1A446C] text-white rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Interviews: React.FC = () => {
  const { interviews, applications, candidates, jobs, addInterview, updateInterview } =
    useHireFlow();
  const { user } = useAuth();
  const toast = useToast();
  const [showModal, setShowModal] = useState(false);
  const {
    shouldRender: shouldRenderScheduleModal,
    backdropClass: scheduleBackdrop,
    contentClass: scheduleContent,
  } = useModalAnimation(showModal);

  const [applicationId, setApplicationId] = useState('');
  const [type, setType] = useState<InterviewType>('screening');
  const [scheduledAt, setScheduledAt] = useState('');
  const [interviewer, setInterviewer] = useState(
    user ? `${user.name} (${ROLE_LABELS[user.role]})` : 'Sofía Lilén Seal (RRHH)'
  );
  const [locationOrLink, setLocationOrLink] = useState('');

  // Estado para el modal de calificación y feedback
  const [completingInterview, setCompletingInterview] = useState<Interview | null>(null);

  // Estado para el modal de plantillas de email
  const [emailModalData, setEmailModalData] = useState<{
    isOpen: boolean;
    template: EmailTemplateKey;
    context: EmailTemplateContext;
  } | null>(null);

  const handleOpenGoogleCalendar = (
    int: Interview,
    candidate: { full_name: string; email: string; phone?: string },
    job: { title: string }
  ) => {
    const url = generateGoogleCalendarUrl({
      title: `Entrevista ${TYPE_LABELS[int.type]} - ${candidate.full_name} (${job.title})`,
      description: `Entrevista de selección para ${job.title}.\nCandidato: ${candidate.full_name} (${candidate.email}, ${candidate.phone || 's/n'}).\nEntrevistador: ${int.interviewer}.\nModalidad / Enlace: ${int.location_or_link}`,
      location: int.location_or_link,
      startDate: int.scheduled_at,
      durationMinutes: 45,
    });
    window.open(url, '_blank');
    toast.info('Google Calendar', 'Se abrió la pestaña para sincronizar la cita.');
  };

  const handleDownloadIcs = (
    int: Interview,
    candidate: { full_name: string },
    job: { title: string }
  ) => {
    downloadIcsFile(
      {
        title: `Entrevista ${TYPE_LABELS[int.type]} - ${candidate.full_name}`,
        description: `Entrevista para la posición ${job.title} en HireFlow ATS.\nEntrevistador: ${int.interviewer}\nLugar / Enlace: ${int.location_or_link}`,
        location: int.location_or_link,
        startDate: int.scheduled_at,
        durationMinutes: 45,
      },
      `Entrevista_${candidate.full_name.replace(/\s+/g, '_')}.ics`
    );
    toast.success(
      'Archivo .ics descargado',
      'Listo para importar en Outlook, Apple Calendar o tu gestor local.'
    );
  };

  const handleOpenEmailModal = (
    int: Interview,
    candidate: { full_name: string; email: string },
    job: { title: string },
    template: EmailTemplateKey = 'interview_invitation'
  ) => {
    setEmailModalData({
      isOpen: true,
      template,
      context: {
        candidateName: candidate.full_name,
        candidateEmail: candidate.email,
        jobTitle: job.title,
        interviewType: TYPE_LABELS[int.type],
        scheduledDate: new Date(int.scheduled_at).toLocaleString('es-AR', {
          dateStyle: 'full',
          timeStyle: 'short',
        }),
        locationOrLink: int.location_or_link,
        interviewer: int.interviewer,
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicationId) {
      toast.error('Campo obligatorio', 'Debes seleccionar una postulación para agendar la entrevista.');
      return;
    }
    if (!scheduledAt) {
      toast.error('Campo obligatorio', 'Debes seleccionar la fecha y hora de la citación.');
      return;
    }
    if (!interviewer.trim()) {
      toast.error('Campo obligatorio', 'Debes indicar el entrevistador asignado.');
      return;
    }

    await addInterview({
      application_id: applicationId,
      type,
      scheduled_at: new Date(scheduledAt).toISOString(),
      interviewer: interviewer.trim(),
      location_or_link: locationOrLink.trim() || 'Por confirmar',
      status: 'scheduled',
    });

    const app = applications.find((a) => a.id === applicationId);
    const candidate = candidates.find((c) => c.id === app?.candidate_id);

    toast.success(
      'Citación agendada con éxito',
      `Se coordinó la instancia con ${candidate?.full_name || 'el candidato'}.`
    );

    setApplicationId('');
    setScheduledAt('');
    setLocationOrLink('');
    setShowModal(false);
  };

  const handleConfirmComplete = async (feedback: string, rating: number) => {
    if (!completingInterview) return;

    await updateInterview(completingInterview.id, {
      status: 'completed',
      feedback,
      rating,
    });

    const app = applications.find((a) => a.id === completingInterview.application_id);
    const candidate = candidates.find((c) => c.id === app?.candidate_id);

    toast.success(
      'Entrevista completada y calificada',
      `${candidate?.full_name || 'El candidato'} recibió una valoración de ${rating}/5 estrellas.`
    );
  };

  // Datos del candidato que se está calificando
  const completingApp = completingInterview
    ? applications.find((a) => a.id === completingInterview.application_id)
    : null;
  const completingCandidate = completingApp
    ? candidates.find((c) => c.id === completingApp.candidate_id)
    : null;
  const completingJob = completingApp
    ? jobs.find((j) => j.id === completingApp.job_id)
    : null;

  return (
    <div className="space-y-6">
      <ScrollReveal direction="down" duration={0.6}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#11314E]">Screening, Entrevistas y Citaciones</h2>
            <p className="text-sm text-slate-600 mt-1">
              Coordiná entrevistas con candidatos y registrá devoluciones de cada instancia.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-[#EC623E] hover:bg-[#D95330] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
            Agendar Citación
          </button>
        </div>
      </ScrollReveal>

      <ScrollReveal staggerChildren className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {interviews.map((int) => {
          const app = applications.find((a) => a.id === int.application_id);
          const candidate = candidates.find((c) => c.id === app?.candidate_id);
          const job = jobs.find((j) => j.id === app?.job_id);
          if (!candidate || !job) return null;

          return (
            <div
              key={int.id}
              className="bg-white rounded-xl border border-[#EFE3D3] p-5 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md hover:border-[#E2D1BD] transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#11314E] bg-[#FAF4EC] border border-[#EFE3D3] px-2.5 py-0.5 rounded-md">
                      {TYPE_LABELS[int.type]}
                    </span>
                    <h3 className="font-semibold text-base text-[#11314E] mt-2">
                      {candidate.full_name}
                    </h3>
                    <p className="text-xs text-slate-500">{job.title}</p>
                  </div>

                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                      int.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : int.status === 'cancelled'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-[#FDEEE9] text-[#EC623E] border-[#FCD5CA]'
                    }`}
                  >
                    {int.status === 'completed'
                      ? 'Completada'
                      : int.status === 'cancelled'
                      ? 'Cancelada'
                      : 'Agendada'}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#11314E]">
                  <p className="flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-[#1A446C]" />
                    {new Date(int.scheduled_at).toLocaleString('es-AR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                  <p className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#1A446C]" />
                    {int.location_or_link}
                  </p>
                  <p className="text-slate-500">Entrevistador: {int.interviewer}</p>
                </div>

                {int.feedback && (
                  <div className="mt-3 p-3 bg-[#FAF4EC] rounded-lg border border-[#EFE3D3] text-xs text-[#11314E]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">Feedback:</span>
                      {int.rating && (
                        <span className="inline-flex items-center gap-1 text-[#EC623E] font-bold">
                          <Star className="w-3.5 h-3.5 fill-[#EC623E] text-[#EC623E]" />
                          {int.rating}/5
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700">{int.feedback}</p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#EFE3D3]/60 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenGoogleCalendar(int, candidate, job)}
                    title="Añadir a Google Calendar"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#11314E] bg-[#FAF4EC] hover:bg-[#EFE3D3] border border-[#EFE3D3] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-2xs"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#1A446C]" />
                    <span>Google Cal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadIcs(int, candidate, job)}
                    title="Descargar archivo universal .ics (Outlook/Apple Calendar)"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#11314E] bg-[#FAF4EC] hover:bg-[#EFE3D3] border border-[#EFE3D3] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1A446C]" />
                    <span>.ICS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEmailModal(int, candidate, job)}
                    title="Enviar citación / recordatorio por correo"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EC623E] bg-[#FDEEE9] hover:bg-[#FCD5CA] border border-[#FCD5CA] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-2xs"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </button>
                </div>

                {int.status === 'scheduled' ? (
                  <button
                    onClick={() => setCompletingInterview(int)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg cursor-pointer transition-colors shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Calificar
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    ✓ Finalizada
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </ScrollReveal>

      {/* Modal Comunicación por Email */}
      {emailModalData && (
        <EmailModal
          isOpen={emailModalData.isOpen}
          onClose={() => setEmailModalData(null)}
          initialTemplate={emailModalData.template}
          context={emailModalData.context}
        />
      )}

      {/* Modal Calificar Entrevista */}
      <CompleteInterviewModal
        isOpen={completingInterview !== null}
        onClose={() => setCompletingInterview(null)}
        candidateName={completingCandidate?.full_name || 'Candidato'}
        jobTitle={completingJob?.title || 'Vacante'}
        interviewType={completingInterview ? TYPE_LABELS[completingInterview.type] : ''}
        onConfirm={handleConfirmComplete}
      />

      {/* Modal Agendar Entrevista */}
      {shouldRenderScheduleModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
          className={`fixed inset-0 bg-[#11314E]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 ${scheduleBackdrop}`}
        >
          <div className={`bg-white rounded-xl border border-[#EFE3D3] max-w-lg w-full p-6 shadow-2xl relative ${scheduleContent}`}>
            <div className="flex items-center justify-between mb-4 border-b border-[#EFE3D3]/70 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#11314E]">Agendar Citación / Entrevista</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Coordiná la fecha, hora y modalidad de evaluación para el candidato.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-[#11314E] cursor-pointer p-1 rounded-lg hover:bg-[#FAF4EC] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Postulación (Candidato - Vacante) <span className="text-red-500 font-bold">*</span>
                </label>
                <InterviewApplicationDropdown
                  applications={applications}
                  candidates={candidates}
                  jobs={jobs}
                  value={applicationId}
                  onChange={setApplicationId}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">
                    Tipo <span className="text-red-500 font-bold">*</span>
                  </label>
                  <InterviewTypeDropdown value={type} onChange={setType} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">
                    Fecha y Hora <span className="text-red-500 font-bold">*</span>
                  </label>
                  <InterviewDateTimePicker
                    value={scheduledAt}
                    onChange={setScheduledAt}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Entrevistador <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  required
                  value={interviewer}
                  onChange={(e) => setInterviewer(e.target.value)}
                  placeholder="Ingresá el nombre del entrevistador (ej. Sofía Seal)"
                  className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/40 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-xs outline-none text-[#11314E] transition-all h-[38px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Link de videollamada o lugar físico <span className="text-slate-400 font-normal">(opcional)</span>
                </label>
                <input
                  value={locationOrLink}
                  onChange={(e) => setLocationOrLink(e.target.value)}
                  placeholder="Ingresá el enlace o sala (ej. https://meet.google.com/... o Sala 1)"
                  className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/40 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-xs outline-none text-[#11314E] transition-all h-[38px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFE3D3]/70">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#EC623E] hover:bg-[#D95330] text-white rounded-lg cursor-pointer shadow-xs transition-colors"
                >
                  Guardar Citación
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#11314E] hover:bg-[#FAF4EC] border border-[#EFE3D3] rounded-lg cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
