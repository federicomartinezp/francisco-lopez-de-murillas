/* ============================================================
   CONTENIDO DEL SITIO
   Todo lo que se muestra en la web sale de este archivo.
   Para cargar una nueva fecha en la Agenda, agregá un objeto
   al array `agenda` (ver plantilla al final).
   ============================================================ */

window.SITE = {
  persona: {
    nombre: "Francisco López de Murillas",
    titulo: "Odontólogo · Especialista en Prótesis Dentobucomaxilar",
    foto: "img/francisco.jpg",
    bio: "Más de 10 años formando profesionales en Odontología Restauradora Aditiva y Biomimética, Implantología y Flujo Digital, buscando el equilibrio entre ciencia, tecnología y criterio clínico.",
    formacion: [
      { titulo: "Odontólogo", lugar: "Universidad Nacional de La Plata" },
      { titulo: "Especialista en Prótesis Dentobucomaxilar", lugar: "Universidad de Buenos Aires" },
      { titulo: "Docente de grado", lugar: "Facultad de Odontología UNRN · 2016–2023" },
      { titulo: "Conferencista", lugar: "Nacional e internacional" }
    ],
    areas: ["Restauradora aditiva y biomimética", "Implantología", "Flujo digital"]
  },

  contacto: {
    whatsapp: "5492995809175",           // sin + ni espacios
    whatsappLabel: "+54 9 299 580-9175",
    mail: "od.flmurillas@gmail.com",
    instagram: { user: "@od.flmurillas", url: "https://www.instagram.com/od.flmurillas/" },
    youtube: { user: "@odflmurillas", url: "https://www.youtube.com/@odflmurillas" }
  },

  cenit: {
    nombre: "Cenit Odontología",
    direccion: "Av. Argentina 480, piso 12",
    ciudad: "Neuquén Capital",
    telefono: "299 453-0789",
    telefonoLink: "+542994530789",
    mapsQuery: "Av. Argentina 480, Neuquén Capital, Argentina"
  },

  /* Modalidades: bloque común a todos los cursos */
  modalidades: [
    {
      id: "grupal",
      titulo: "Grupal",
      texto: "Ediciones abiertas con fecha y sede confirmadas. Teoría, workshop y, según el curso, práctica clínica.",
      detalle: "Ver fechas en la agenda"
    },
    {
      id: "personalizado",
      titulo: "Personalizado / mentoría",
      texto: "Cualquier curso en formato a medida, en el consultorio, para grupos de 1 a 4 profesionales. Vos elegís el ritmo y el foco.",
      detalle: "1 a 4 profesionales"
    }
  ],

  /* Formatos que se usan para etiquetar las ediciones de la agenda */
  formatos: {
    presencial: { label: "Presencial", corto: "Presencial" },
    virtual: { label: "Virtual en vivo", corto: "Virtual" },
    ondemand: { label: "On demand", corto: "On demand" }
  },

  /* Oferta académica fija: sin fechas ni sede (eso va en la agenda) */
  cursos: [
    {
      slug: "posteriores",
      categoria: "Posteriores",
      titulo: "Directas, fibras y restauraciones indirectas",
      resumen: "Herramientas de diagnóstico y una secuencia clara para restaurar piezas posteriores vitales y post-endodoncia, desde la BioBase hasta la fijación adhesiva, en técnica directa o indirecta.",
      temas: ["Restauraciones directas con fibras", "Onlays, overlays y vonlays", "Elevación de margen e impresión analógica y digital"],
      formato: ["Teórico", "Workshop", "Clínico con pacientes"],
      ilustracion: "molar",
      estado: "activo"
    },
    {
      slug: "anteriores",
      categoria: "Anteriores",
      titulo: "Protocolos restauradores directos e indirectos",
      resumen: "Protocolos simples y eficaces para el sector anterior: dominar la resina directa, simplificar las preparaciones cerámicas y combinar ambos materiales para lograr función y naturalidad.",
      temas: ["Estratificación simple en resina", "Carillas y coronas cerámicas", "Mockup y diagnóstico digital"],
      formato: ["Teórico", "Hands-on", "Workshop"],
      ilustracion: "incisivo",
      estado: "activo"
    },
    {
      slug: "workflow-digital",
      categoria: "Workflow digital",
      titulo: "Integración digital en la práctica clínica",
      resumen: "Integrar la tecnología digital a la práctica diaria con un flujo unificado, desde el ingreso del paciente hasta los controles.",
      destacado: "No es un curso para aprender a diseñar: es para ordenar tu flujo digital.",
      temas: ["Estrategias de escaneo intraoral y facial", "Impresión 3D y criterio CAD-CAM", "Workshop: placa orgánica, guías y jig"],
      formato: ["2 días", "Teórico", "Workshop"],
      incluye: "Manuales y grupo de soporte.",
      para: "Odontólogos con o sin experiencia en flujo digital.",
      ilustracion: "escaneo",
      estado: "activo"
    },
    {
      slug: "cirugia-guiada",
      categoria: "Cirugía guiada",
      titulo: "Introducción al flujo digital en implantes",
      resumen: "Un protocolo simple y predecible para iniciarse en la cirugía guiada: del archivo STL y la tomografía al diseño 3D, la impresión de la guía y la cirugía en vivo.",
      temas: ["Planificación STL + DICOM", "Diseño de guías en Exocad, Blue Sky Bio y coDiagnostiX", "Impresión 3D y cirugía en vivo"],
      formato: ["2 días", "Teórico", "Workshop", "Cirugía en vivo"],
      para: "Quienes todavía no se iniciaron en cirugía guiada.",
      docentes: "Grupal junto a Leonardo Colombino · también en formato personalizado.",
      ilustracion: "implante",
      estado: "activo"
    },
    {
      slug: "aislamiento-absoluto",
      categoria: "Aislamiento absoluto",
      titulo: "Aislamiento absoluto",
      resumen: "Curso on demand en preparación. Escribime para recibir el aviso cuando esté disponible.",
      temas: [],
      formato: ["On demand"],
      ilustracion: "aislamiento",
      estado: "proximamente"
    }
  ],

  /* ==========================================================
     AGENDA — ediciones con fecha
     Campos:
       id        texto único
       curso     slug del curso (ver arriba) o "" si es otro evento
       titulo    título que se muestra
       formato   "presencial" | "virtual" | "ondemand"
       sede      ciudad / lugar
       fechas    ["AAAA-MM-DD", ...]  (vacío = a confirmar)
       flyer     ruta a la imagen (ej. "img/flyers/workflow-mar27.jpg") o "" para flyer automático
       estado    "Inscripción abierta" | "Últimos lugares" | "Completo" | "Consultar"
       cierre    texto opcional, ej. "Cierre de inscripción: 1 de marzo"
       ejemplo   true = dato de muestra (borrar al cargar fechas reales)
     ========================================================== */
  agenda: [
    {
      id: "wf-2027-03",
      curso: "workflow-digital",
      titulo: "Workflow digital · Integración digital en la práctica clínica",
      formato: "presencial",
      sede: "Neuquén",
      fechas: ["2027-03-12", "2027-03-13"],
      flyer: "",
      estado: "Inscripción abierta",
      cierre: "Cupos limitados",
      ejemplo: true
    },
    {
      id: "cg-2027-04",
      curso: "cirugia-guiada",
      titulo: "Cirugía guiada · Introducción al flujo digital en implantes",
      formato: "presencial",
      sede: "Neuquén · junto a Leonardo Colombino",
      fechas: ["2027-04-23", "2027-04-24"],
      flyer: "",
      estado: "Inscripción abierta",
      cierre: "",
      ejemplo: true
    },
    {
      id: "ant-2027-05",
      curso: "anteriores",
      titulo: "Anteriores · Protocolos restauradores directos e indirectos",
      formato: "presencial",
      sede: "A confirmar",
      fechas: ["2027-05-21", "2027-05-22"],
      flyer: "",
      estado: "Consultar",
      cierre: "",
      ejemplo: true
    }
  ]
};
