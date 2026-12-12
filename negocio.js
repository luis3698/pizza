/* Datos del negocio. Edita este archivo (no hace falta compilar nada) para cambiar
   teléfono, dirección, horarios, zonas de domicilio, tamaños y adicionales.
   Los valores marcados "EJEMPLO" son de muestra: reemplázalos por los reales. */
window.NEGOCIO = {
  nombre: "Pizzería",
  zonaHoraria: "America/Bogota",

  whatsapp: "573205574749",            // solo dígitos, con indicativo de país
  telefono: "+57 320 557 4749",
  correo: "info@pizzeria.com",         // EJEMPLO

  direccion: ["Av. Principal 123", "Ciudad"],   // EJEMPLO
  /* Mapa: escribe la dirección completa tal como la buscarías en Google Maps,
     por ejemplo "Carrera 27 #36-10, Bucaramanga". Vacío = se muestra una foto
     y se oculta el botón "Cómo llegar", para no apuntar a un lugar equivocado. */
  mapa: "",

  /* Redes: deja "" para ocultar la red en el pie de página. */
  redes: { facebook: "", instagram: "", tiktok: "", x: "" },

  /* Día (0 = domingo) -> [abre, cierra] en horas de 24 h. */
  horario: {
    0: [12, 21], 1: [11, 22], 2: [11, 22], 3: [11, 22], 4: [11, 22], 5: [11, 22], 6: [12, 21]
  },

  /* Zonas de domicilio. costo: null = se confirma por WhatsApp. EJEMPLO */
  zonas: [
    { id: "centro", nombre: "Centro", costo: 0 },
    { id: "norte", nombre: "Norte", costo: 3000 },
    { id: "sur", nombre: "Sur", costo: 4000 },
    { id: "otra", nombre: "Otra zona (se confirma por WhatsApp)", costo: null }
  ],
  domicilioGratisDesde: 70000,         // 0 = sin domicilio gratis por monto

  /* El precio de cada pizza en la carta es el de la mediana. */
  tamanos: [
    { id: "personal", nombre: "Personal", porciones: 4, factor: 0.62 },
    { id: "mediana", nombre: "Mediana", porciones: 8, factor: 1 },
    { id: "familiar", nombre: "Familiar", porciones: 12, factor: 1.45 }
  ],
  extras: [
    { id: "queso", nombre: "Queso extra", precio: 4000 },
    { id: "borde", nombre: "Borde relleno de queso", precio: 5000 },
    { id: "tocineta", nombre: "Tocineta", precio: 3500 },
    { id: "champi", nombre: "Champiñones", precio: 3000 },
    { id: "pepperoni", nombre: "Pepperoni", precio: 4000 }
  ],
  pagos: ["Efectivo", "Transferencia"],

  reservas: { maxPersonas: 12, anticipacionMinutos: 60, diasMaximo: 45 }
};
