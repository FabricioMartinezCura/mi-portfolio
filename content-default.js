// Contenido inicial del portfolio. Sirve de ejemplo y de copia de seguridad.
// Una vez que entres al panel (admin.html), editás todo desde ahí.
window.DEFAULT_CONTENT = {
  site: {
    pageTitle: "Valentina Ríos · Portfolio",
    logoText: "V. RÍOS",
    logoImage: "",
    name: "Valentina Ríos",
    role: "Desarrolladora full stack",
    city: "Buenos Aires, Argentina",
    timezone: "America/Argentina/Buenos_Aires",
    born: "Buenos Aires, AR",
    year: "2026",
    heroImage: "",
    about: "Desde Buenos Aires, la desarrolladora Valentina Ríos crea productos web que parecen simples al principio y duran años. Con ojo para el detalle y gusto por el código legible, ayuda a estudios, consultorios y organizaciones a tener software rápido, accesible y fácil de mantener, en el navegador y en el celular.",
    projectsTitle: "Proyectos",
    contactTitle: "Hablemos",
    email: "hola@tunombre.dev",
    phone: "+54 11 0000 0000",
    social: [
      { label: "GitHub", url: "https://github.com/" },
      { label: "LinkedIn", url: "https://www.linkedin.com/" },
      { label: "X", url: "https://x.com/" }
    ],
    skills: [
      { title: "Frontend", text: "React, TypeScript y CSS semántico, con la accesibilidad pensada desde el primer boceto." },
      { title: "Backend", text: "APIs REST en Node.js y Python, bases PostgreSQL y autenticación segura." },
      { title: "Infraestructura", text: "Docker, integración continua y despliegues en la nube que no sorprenden a nadie." },
      { title: "Servicios", text: "Sitios y aplicaciones a medida, mejoras de rendimiento y revisión de código." }
    ],
    colors: { bg: "#050505", fg: "#f2f0ea", muted: "#8b8a85" }
  },
  projects: [
    {
      id: "p1", slug: "turnero", title: "Turnero", year: "2026", role: "Diseño y desarrollo", kind: "Salud · Aplicación web",
      stack: ["TypeScript", "Next.js", "PostgreSQL"], site: "https://example.com/", code: "https://github.com/",
      summary: "Un sistema de reserva de turnos pensado para consultorios chicos. Los pacientes eligen horario desde el celular, reciben un recordatorio por WhatsApp y los profesionales comparten una sola agenda sin pisarse.",
      cover: "", hues: [18, 45, 345],
      images: [
        { url: "", caption: "Agenda semanal de profesionales", size: "full" },
        { url: "", caption: "Recordatorio por WhatsApp", size: "half" },
        { url: "", caption: "Ficha del paciente", size: "half" },
        { url: "", caption: "Panel de turnos del día", size: "center" },
        { url: "", caption: "Versión para celular", size: "full" }
      ]
    },
    {
      id: "p2", slug: "gastos-en-comun", title: "Gastos en Común", year: "2025", role: "Desarrollo full stack", kind: "Finanzas · Aplicación móvil",
      stack: ["React", "Node.js", "SQLite"], site: "https://example.com/", code: "https://github.com/",
      summary: "Una app para dividir los gastos de la casa entre convivientes. Lleva los saldos en pesos y dólares, avisa quién debe a quién y exporta el mes completo a una planilla.",
      cover: "", hues: [165, 215, 75],
      images: [
        { url: "", caption: "Resumen de saldos del mes", size: "full" },
        { url: "", caption: "Carga rápida de un gasto", size: "half" },
        { url: "", caption: "Detalle por persona", size: "half" },
        { url: "", caption: "Exportación a planilla", size: "full" }
      ]
    },
    {
      id: "p3", slug: "mapa-de-ferias", title: "Mapa de Ferias", year: "2024", role: "Desarrollo y comunidad", kind: "Comunidad · Código abierto",
      stack: ["Python", "FastAPI", "Leaflet"], site: "https://example.com/", code: "https://github.com/",
      summary: "Un mapa abierto de ferias barriales con días, horarios y rubros. Lo mantiene una comunidad de 40 colaboradores que corrige y suma datos desde el navegador.",
      cover: "", hues: [330, 265, 30],
      images: [
        { url: "", caption: "Mapa con todas las ferias", size: "full" },
        { url: "", caption: "Filtros por día y rubro", size: "half" },
        { url: "", caption: "Ficha de una feria", size: "half" },
        { url: "", caption: "Panel de colaboradores", size: "center" },
        { url: "", caption: "Versión para celular", size: "full" }
      ]
    }
  ]
};
