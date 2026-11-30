import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Loader2,
  Mail,
  Search,
  Sparkles,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { Job } from '../types';
import {
  calculateATSScore,
  detectEmailFromText,
  detectPhoneFromText,
  detectYearsExpFromText,
  extractSkillsFromText,
} from '../lib/ats';
import { extractTextFromPdf } from '../lib/pdfParser';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ScrollReveal } from '../components/ScrollReveal';
import { useToast } from '../context/ToastContext';
import { usePermissions } from '../lib/permissions';
import { EmailModal } from '../components/EmailModal';
import { EmailTemplateContext, EmailTemplateKey } from '../lib/emailTemplates';
import { exportCandidatesToCsv } from '../lib/exportCsv';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { useDropdownAnimation } from '../hooks/useDropdownAnimation';

interface CandidateApplyDropdownProps {
  candidateId: string;
  candidateName: string;
  availableJobs: Job[];
  onApply: (candidateId: string, jobId: string) => void;
  openUpwards?: boolean;
}

const CandidateApplyDropdown: React.FC<CandidateApplyDropdownProps> = ({
  candidateId,
  candidateName,
  availableJobs,
  onApply,
  openUpwards = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { shouldRender, dropdownClass, dropdownUpClass } = useDropdownAnimation(isOpen);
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

  if (availableJobs.length === 0) {
    return (
      <span className="text-xs text-slate-400 italic inline-block w-44 text-center">
        Sin vacantes disponibles
      </span>
    );
  }

  return (
    <div className={`relative inline-block ${isOpen ? 'z-40' : 'z-10'}`} ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-44 text-xs border rounded-md px-2.5 py-1.5 flex items-center justify-between font-semibold transition-all cursor-pointer shadow-2xs ${
          isOpen
            ? 'border-[#EC623E] ring-1 ring-[#EC623E] bg-white text-[#EC623E]'
            : 'border-[#EFE3D3] bg-[#FAF4EC] hover:bg-[#F5EDE1] text-[#11314E]'
        }`}
      >
        <span className="truncate">+ Postular a...</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#EC623E]' : ''
          }`}
        />
      </button>

      {shouldRender && (
        <div
          className={`absolute right-0 ${
            openUpwards ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } w-64 max-h-56 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden bg-white border border-[#EFE3D3] rounded-xl shadow-2xl py-1 z-50 ${
            openUpwards ? dropdownUpClass : dropdownClass
          }`}
        >
          <div className="px-3 py-1.5 border-b border-[#EFE3D3]/60 bg-[#FAF4EC]/60 flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#11314E]/70 uppercase tracking-wider">
              Vacantes Disponibles
            </span>
            <span className="text-[10px] font-bold text-[#EC623E] bg-white px-1.5 py-0.5 rounded border border-[#EFE3D3]">
              {availableJobs.length}
            </span>
          </div>
          {availableJobs.map((job) => (
            <button
              key={job.id}
              type="button"
              onClick={() => {
                onApply(candidateId, job.id);
                setIsOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs hover:bg-[#FAF4EC] hover:text-[#EC623E] transition-colors cursor-pointer flex flex-col gap-0.5 border-b last:border-b-0 border-[#EFE3D3]/40 group"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-[#11314E] group-hover:text-[#EC623E] transition-colors truncate">
                  {job.title}
                </span>
                {job.modality && (
                  <span className="text-[9px] font-medium text-slate-500 bg-[#FAF4EC] px-1.5 py-0.5 rounded border border-[#EFE3D3] shrink-0">
                    {job.modality}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <span>{job.department}</span>
                {job.location && (
                  <>
                    <span>·</span>
                    <span className="truncate">{job.location}</span>
                  </>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const SOURCE_OPTIONS = ['Portal Propio', 'LinkedIn', 'Base Histórica', 'Referido'];

export const Candidates: React.FC = () => {
  const { candidates, jobs, applications, addCandidate, applyCandidateToJob } = useHireFlow();
  const toast = useToast();
  const permissions = usePermissions();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const {
    shouldRender: shouldRenderCvModal,
    backdropClass: cvModalBackdrop,
    contentClass: cvModalContent,
  } = useModalAnimation(showModal);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [source, setSource] = useState('Portal Propio');
  const [yearsExp, setYearsExp] = useState<number | ''>(2);
  const [cvText, setCvText] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [applyJobId, setApplyJobId] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);

  // Estados de desplegables estilizados en modal
  const [isSourceOpen, setIsSourceOpen] = useState(false);
  const { shouldRender: showSource, dropdownClass: sourceAnim } = useDropdownAnimation(isSourceOpen);
  const sourceRef = useRef<HTMLDivElement>(null);
  const [isJobSelectOpen, setIsJobSelectOpen] = useState(false);
  const { shouldRender: showJobSelect, dropdownUpClass: jobSelectAnim } =
    useDropdownAnimation(isJobSelectOpen);
  const jobSelectRef = useRef<HTMLDivElement>(null);
  const cvTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sourceRef.current && !sourceRef.current.contains(e.target as Node)) {
        setIsSourceOpen(false);
      }
      if (jobSelectRef.current && !jobSelectRef.current.contains(e.target as Node)) {
        setIsJobSelectOpen(false);
      }
    };
    if (isSourceOpen || isJobSelectOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSourceOpen, isJobSelectOpen]);

  // Auto-ajustar altura del textarea cuando cambia cvText (por tipeo o PDF)
  useEffect(() => {
    if (cvTextareaRef.current) {
      cvTextareaRef.current.style.height = 'auto';
      cvTextareaRef.current.style.height = `${Math.min(
        Math.max(cvTextareaRef.current.scrollHeight, 88),
        280
      )}px`;
    }
  }, [cvText]);

  // Estados del extractor inteligente de PDF
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [parseStatus, setParseStatus] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Estado para el modal de envío de email
  const [emailModalData, setEmailModalData] = useState<{
    isOpen: boolean;
    template: EmailTemplateKey;
    context: EmailTemplateContext;
  } | null>(null);

  const handleOpenEmailCandidate = (c: { id: string; full_name: string; email: string }) => {
    const relatedApp = applications.find((a) => a.candidate_id === c.id);
    const relatedJob = relatedApp ? jobs.find((j) => j.id === relatedApp.job_id) : jobs[0];

    setEmailModalData({
      isOpen: true,
      template: 'interview_invitation',
      context: {
        candidateName: c.full_name,
        candidateEmail: c.email,
        jobTitle: relatedJob ? relatedJob.title : 'Posición en HireFlow',
      },
    });
  };

  const handleCvTextChange = (text: string) => {
    setCvText(text);
    const detected = extractSkillsFromText(text);
    if (detected.length > 0 && !skillsInput.trim()) {
      setSkillsInput(detected.join(', '));
    }
  };

  const processFile = async (file: File) => {
    setCvFile(file);
    setIsParsingPdf(true);
    setParseStatus('Extrayendo texto del documento y analizando perfil...');

    try {
      let extracted = '';
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      if (isPdf) {
        extracted = await extractTextFromPdf(file);
      } else {
        extracted = await file.text();
      }

      if (extracted.trim().length > 0) {
        setCvText(extracted);

        // 1. Extraer skills detectadas
        const detectedSkills = extractSkillsFromText(extracted);
        if (detectedSkills.length > 0) {
          setSkillsInput(detectedSkills.join(', '));
        }

        // 2. Autodetectar email si no está cargado
        const detectedEmail = detectEmailFromText(extracted);
        if (detectedEmail && !email.trim()) {
          setEmail(detectedEmail);
        }

        // 3. Autodetectar teléfono si no está cargado
        const detectedPhone = detectPhoneFromText(extracted);
        if (detectedPhone && !phone.trim()) {
          setPhone(detectedPhone);
        }

        // 4. Autodetectar años de experiencia
        const detectedYears = detectYearsExpFromText(extracted);
        if (detectedYears !== null) {
          setYearsExp(detectedYears);
        }

        // 5. Autodetectar nombre si está vacío a partir del nombre del archivo o primera línea
        if (!fullName.trim()) {
          const cleanFileName = file.name
            .replace(/\.[^/.]+$/, '')
            .replace(/^(cv|curriculum|resume|hoja\s*de\s*vida)[-_ ]*/i, '')
            .replace(/[-_]/g, ' ')
            .trim();
          if (cleanFileName.length >= 3) {
            setFullName(
              cleanFileName
                .split(' ')
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
                .join(' ')
            );
          }
        }

        setParseStatus(
          `✓ Documento procesado: ${detectedSkills.length} skills detectadas automáticamente`
        );
      } else {
        setParseStatus('⚠️ El archivo no contiene capas de texto legibles.');
      }
    } catch (err) {
      console.error('Error procesando archivo:', err);
      setParseStatus('⚠️ Error al leer el PDF. Podés pegar el texto manualmente.');
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !source.trim() || !skillsInput.trim()) {
      toast.error(
        'Campos obligatorios incompletos',
        'Por favor, completá los campos marcados con asterisco rojo (*).'
      );
      return;
    }

    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await addCandidate(
      {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        location: location.trim() || undefined,
        source,
        years_experience: yearsExp === '' ? 0 : Number(yearsExp),
        skills: skills.length > 0 ? skills : extractSkillsFromText(cvText),
        cv_text: cvText.trim(),
        cv_filename: cvFile?.name,
      },
      applyJobId || undefined,
      cvFile
    );

    toast.success(
      'Candidato registrado con éxito',
      `${fullName.trim()} fue incorporado a la base y evaluado en ATS.`
    );

    setFullName('');
    setEmail('');
    setPhone('');
    setLocation('');
    setCvText('');
    setSkillsInput('');
    setApplyJobId('');
    setCvFile(null);
    setParseStatus(null);
    setIsSourceOpen(false);
    setIsJobSelectOpen(false);
    setShowModal(false);
  };

  // Cálculo preliminar de ATS si hay una vacante seleccionada
  const selectedJob = jobs.find((j) => j.id === applyJobId);
  const previewAts = selectedJob
    ? calculateATSScore(
        {
          id: 'preview',
          full_name: fullName,
          email,
          years_experience: Number(yearsExp) || 0,
          skills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
          cv_text: cvText,
          source,
          created_at: new Date().toISOString(),
        },
        selectedJob
      )
    : null;

  const filtered = candidates.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.full_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.skills.some((s) => s.toLowerCase().includes(q)) ||
      c.cv_text.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="down" duration={0.6}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#11314E]">Base Histórica de Candidatos</h2>
            <p className="text-sm text-slate-600 mt-1">
              Recepción de CVs con extracción automática de texto en PDF, detección de skills y búsqueda sobre el talento histórico.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {permissions.canExportData && (
              <button
                type="button"
                onClick={() => {
                  exportCandidatesToCsv(candidates, applications, jobs);
                  toast.success(
                    'Base exportada a CSV',
                    'Se generó el archivo descargable listo para Microsoft Excel y Google Sheets.'
                  );
                }}
                className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF4EC] text-[#11314E] border border-[#EFE3D3] text-sm font-semibold px-3.5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-2xs hover:shadow-xs"
              >
                <Download className="w-4 h-4 text-[#1A446C]" />
                Exportar CSV
              </button>
            )}

            {permissions.canCreateCandidate ? (
              <button
                onClick={() => {
                  setParseStatus(null);
                  setShowModal(true);
                }}
                className="inline-flex items-center gap-2 bg-[#EC623E] hover:bg-[#D95330] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm hover:shadow-md"
              >
                <UserPlus className="w-4 h-4" />
                Cargar CV / Candidato
              </button>
            ) : (
              <span
                className="text-xs bg-[#FAF4EC] text-[#11314E] border border-[#EFE3D3] px-3 py-2 rounded-lg font-medium"
                title="Carga de CVs reservada a Recursos Humanos y Administradores"
              >
                Modo Consulta (Hiring Manager)
              </span>
            )}
          </div>
        </div>
      </ScrollReveal>

      {/* Search bar */}
      <ScrollReveal delay={0.1}>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, skill (ej. React, Excel, Liquidación) o texto del CV..."
            className="w-full bg-white border border-[#EFE3D3] rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none text-[#11314E] focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] shadow-xs"
          />
        </div>
      </ScrollReveal>

      {/* Candidates Table */}
      <ScrollReveal delay={0.15}>
        <div className="bg-white rounded-xl border border-[#EFE3D3] overflow-x-auto shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFE3D3] text-xs uppercase text-[#11314E] bg-[#FCF2E4]/50 font-semibold">
                <th className="py-3 px-4">Candidato</th>
                <th className="py-3 px-4">Skills Detectadas</th>
                <th className="py-3 px-4">Exp.</th>
                <th className="py-3 px-4">Fuente</th>
                <th className="py-3 px-4">CV</th>
                <th className="py-3 px-4 w-52 min-w-[190px]">Asignar a Vacante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE3D3]/60 text-sm">
              {filtered.map((c, index) => {
                const appliedJobIds = applications
                  .filter((a) => a.candidate_id === c.id)
                  .map((a) => a.job_id);
                const availableJobs = jobs.filter(
                  (j) => j.status === 'open' && !appliedJobIds.includes(j.id)
                );
                const isNearBottom = index >= Math.max(1, filtered.length - 2);

                return (
                  <tr key={c.id} className="hover:bg-[#FCF2E4]/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#11314E]">{c.full_name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-slate-500">{c.email}</span>
                        <button
                          type="button"
                          onClick={() => handleOpenEmailCandidate(c)}
                          title="Redactar correo a este candidato"
                          className="p-0.5 rounded text-slate-400 hover:text-[#EC623E] hover:bg-[#FAF4EC] transition-colors cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {c.skills.map((s) => (
                          <span
                            key={s}
                            className="text-xs bg-[#FAF4EC] text-[#11314E] border border-[#EFE3D3]/80 px-2 py-0.5 rounded font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#11314E] font-medium">
                      <AnimatedNumber value={c.years_experience} /> años
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{c.source}</td>
                    <td className="py-3.5 px-4">
                      {c.cv_filename ? (
                        <span className="inline-flex items-center gap-1 text-xs text-[#EC623E] font-semibold">
                          <FileText className="w-3.5 h-3.5" />
                          {c.cv_filename}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Sin archivo</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 w-52 min-w-[190px]">
                      {permissions.canCreateCandidate ? (
                        <CandidateApplyDropdown
                          candidateId={c.id}
                          candidateName={c.full_name}
                          availableJobs={availableJobs}
                          onApply={(candidateId, jobId) => {
                            const targetJob = availableJobs.find((j) => j.id === jobId);
                            applyCandidateToJob(candidateId, jobId);
                            toast.success(
                              'Candidato postulado a vacante',
                              `${c.full_name} fue postulado a ${targetJob?.title || 'la búsqueda'}.`
                            );
                          }}
                          openUpwards={isNearBottom}
                        />
                      ) : (
                        <span className="text-xs text-slate-400 italic">Gestión por RRHH</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ScrollReveal>

      {/* Modal Carga de CV con Lector Automático de PDF */}
      {shouldRenderCvModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
          className={`fixed inset-0 bg-[#11314E]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 ${cvModalBackdrop}`}
        >
          <div className={`bg-white rounded-xl border border-[#EFE3D3] max-w-xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto ${cvModalContent}`}>
            <div className="flex items-center justify-between mb-3 border-b border-[#EFE3D3]/70 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#11314E]">Cargar CV y Analizar ATS</h3>
                <p className="text-xs text-slate-500">Arrastrá un PDF para extraer datos y skills de forma automática</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-[#11314E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Dropzone de subida de PDF */}
              <div>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Archivo de CV (PDF o TXT)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) await processFile(file);
                  }}
                  className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer ${
                    isDragging
                      ? 'border-[#EC623E] bg-[#FDEEE9]/60 scale-[1.01]'
                      : 'border-[#EFE3D3] hover:border-[#EC623E] bg-[#FAF4EC]/40'
                  }`}
                >
                  <input
                    type="file"
                    accept=".pdf,.txt"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {isParsingPdf ? (
                    <div className="flex flex-col items-center gap-2 text-[#EC623E]">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <p className="text-xs font-semibold">Extrayendo texto del PDF...</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-[#FAF4EC] flex items-center justify-center border border-[#EFE3D3]">
                        <Upload className="w-5 h-5 text-[#EC623E]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#11314E]">
                          {cvFile ? cvFile.name : 'Hacé clic o arrastrá el PDF aquí'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Extracción inteligente de skills, email, teléfono y experiencia
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {parseStatus && (
                  <div
                    className={`mt-2 p-2.5 rounded-lg text-xs flex items-center gap-2 font-medium ${
                      parseStatus.startsWith('✓')
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {parseStatus.startsWith('✓') ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span>{parseStatus}</span>
                  </div>
                )}
              </div>

              {/* Datos personales autocompletables */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">
                    Nombre completo <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. Martina Benítez"
                    className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/30 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-sm outline-none text-[#11314E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">
                    Email <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@ejemplo.com"
                    className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/30 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-sm outline-none text-[#11314E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">Teléfono</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+54 9 11 ..."
                    className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/30 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-sm outline-none text-[#11314E] h-[38px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">
                    Años de exp.
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={yearsExp}
                    onChange={(e) => setYearsExp(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/30 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-sm outline-none text-[#11314E] h-[38px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                {/* Desplegable Estilizado para Fuente */}
                <div className="relative" ref={sourceRef}>
                  <label className="block text-xs font-semibold text-[#11314E] mb-1">
                    Fuente <span className="text-red-500 font-bold">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsSourceOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between border rounded-lg px-3 py-2 text-xs font-medium outline-none transition-all cursor-pointer h-[38px] ${
                      isSourceOpen
                        ? 'border-[#EC623E] ring-1 ring-[#EC623E] bg-white'
                        : 'border-[#EFE3D3] bg-[#FAF4EC]/30 hover:bg-white focus:border-[#EC623E]'
                    }`}
                  >
                    <span className="text-[#11314E] font-medium text-xs truncate">
                      {source || 'Seleccioná fuente'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isSourceOpen ? 'rotate-180 text-[#EC623E]' : ''
                      }`}
                    />
                  </button>

                  {showSource && (
                    <div className={`absolute left-0 right-0 top-full mt-1 bg-white border border-[#EFE3D3] rounded-xl shadow-xl py-1 z-30 overflow-hidden ${sourceAnim}`}>
                      {SOURCE_OPTIONS.map((opt) => {
                        const isSelected = source === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setSource(opt);
                              setIsSourceOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#FAF4EC] text-[#EC623E] font-bold'
                                : 'text-[#11314E] hover:bg-[#FAF4EC]/70 hover:text-[#EC623E]'
                            }`}
                          >
                            <span>{opt}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#EC623E] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Skills detectadas (separadas por coma) <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  required
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="React, TypeScript, SQL, Excel..."
                  className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/30 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-sm outline-none text-[#11314E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Texto del CV extraído (motor de análisis ATS)
                </label>
                <textarea
                  ref={cvTextareaRef}
                  rows={3}
                  value={cvText}
                  onChange={(e) => {
                    handleCvTextChange(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(Math.max(e.target.scrollHeight, 88), 280)}px`;
                  }}
                  placeholder="El texto de tu PDF aparecerá aquí automáticamente para indexación..."
                  className="w-full border border-[#EFE3D3] bg-[#FAF4EC]/30 focus:bg-white focus:border-[#EC623E] focus:ring-1 focus:ring-[#EC623E] rounded-lg px-3 py-2 text-xs outline-none text-[#11314E] font-mono min-h-[88px] max-h-[280px] overflow-y-auto resize-none transition-all leading-relaxed"
                />
              </div>

              {/* Desplegable Estilizado para Postular a Vacante */}
              <div className="relative" ref={jobSelectRef}>
                <label className="block text-xs font-semibold text-[#11314E] mb-1">
                  Postular directamente a una vacante (opcional)
                </label>
                <button
                  type="button"
                  onClick={() => setIsJobSelectOpen((prev) => !prev)}
                  className={`w-full flex items-center justify-between border rounded-lg px-3 py-2 text-xs font-medium outline-none transition-all cursor-pointer h-[38px] ${
                    isJobSelectOpen
                      ? 'border-[#EC623E] ring-1 ring-[#EC623E] bg-white'
                      : 'border-[#EFE3D3] bg-[#FAF4EC]/30 hover:bg-white focus:border-[#EC623E]'
                  }`}
                >
                  <span className={`text-xs truncate ${applyJobId ? 'text-[#11314E] font-semibold' : 'text-slate-500'}`}>
                    {selectedJob ? `${selectedJob.title} (${selectedJob.department})` : 'Solo guardar en Base Histórica'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isJobSelectOpen ? 'rotate-180 text-[#EC623E]' : ''
                    }`}
                  />
                </button>

                {showJobSelect && (
                  <div className={`absolute left-0 right-0 bottom-full mb-1.5 bg-white border border-[#EFE3D3] rounded-xl shadow-2xl py-1 z-50 max-h-56 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${jobSelectAnim}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setApplyJobId('');
                        setIsJobSelectOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer border-b border-[#EFE3D3]/40 ${
                        !applyJobId
                          ? 'bg-[#FAF4EC] text-[#EC623E] font-bold'
                          : 'text-[#11314E] hover:bg-[#FAF4EC]/70 hover:text-[#EC623E]'
                      }`}
                    >
                      <span>Solo guardar en Base Histórica</span>
                      {!applyJobId && <Check className="w-3.5 h-3.5 text-[#EC623E] shrink-0" />}
                    </button>

                    {jobs
                      .filter((j) => j.status === 'open')
                      .map((j) => {
                        const isSelected = applyJobId === j.id;
                        return (
                          <button
                            key={j.id}
                            type="button"
                            onClick={() => {
                              setApplyJobId(j.id);
                              setIsJobSelectOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer border-b last:border-b-0 border-[#EFE3D3]/40 ${
                              isSelected
                                ? 'bg-[#FAF4EC] text-[#EC623E] font-bold'
                                : 'text-[#11314E] hover:bg-[#FAF4EC]/70 hover:text-[#EC623E]'
                            }`}
                          >
                            <div>
                              <p className="font-semibold">{j.title}</p>
                              <p className="text-[10px] text-slate-400 font-normal">
                                {j.department} {j.modality ? `· ${j.modality}` : ''}
                              </p>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#EC623E] shrink-0" />}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Vista previa del Match ATS en vivo */}
              {previewAts && selectedJob && (
                <div className="p-3 bg-[#FAF4EC] rounded-xl border border-[#EFE3D3] text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#11314E] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#EC623E]" />
                      Match ATS Preliminar con {selectedJob.title}:
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        previewAts.score >= 80
                          ? 'text-[#EC623E]'
                          : previewAts.score >= 60
                          ? 'text-[#1A446C]'
                          : 'text-rose-600'
                      }`}
                    >
                      {previewAts.score}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 text-[11px]">
                    <span className="text-slate-500">Skills cumplidas:</span>
                    {previewAts.matchedSkills.length > 0 ? (
                      previewAts.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded font-medium"
                        >
                          ✓ {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">Ninguna coincidencia</span>
                    )}
                  </div>
                </div>
              )}

              {/* Acciones del formulario: Guardar antes que Cancelar */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EFE3D3]/70">
                <button
                  type="submit"
                  disabled={isParsingPdf}
                  className="px-5 py-2.5 text-xs font-bold bg-[#EC623E] hover:bg-[#D95330] disabled:opacity-50 text-white rounded-xl cursor-pointer shadow-sm hover:shadow transition-all"
                >
                  Guardar y Procesar ATS
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-[#11314E] hover:bg-[#FAF4EC] border border-[#EFE3D3] rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Comunicación por Email */}
      {emailModalData && (
        <EmailModal
          isOpen={emailModalData.isOpen}
          onClose={() => setEmailModalData(null)}
          initialTemplate={emailModalData.template}
          context={emailModalData.context}
        />
      )}
    </div>
  );
};
