import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import SimuladorAberturas from "@/components/SimuladorAberturas";
import Reveal from "@/components/Reveal";
import { useScrollReveal, useScrollProgress } from "@/hooks/useScrollReveal";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PHOTOS = [
  { src: "/photos/casa1.png", caption: "Casa residencial · La Plata" },
  { src: "/photos/casa4.png", caption: "Vivienda con galería" },
  { src: "/photos/casa2.png", caption: "Detalle ventanal madera" },
  { src: "/photos/casa3.png", caption: "Acceso principal" },
];

export default function Landing() {
  const navigate = useNavigate();
  const [heroIdx, setHeroIdx] = useState(0);
  const [modo, setModo] = useState(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const scrollP = useScrollProgress();
  const [navSolid, setNavSolid] = useState(false);
  const presupRef = useRef(null);
  const simuladorRef = useRef(null);

  const [fPresupuesto, setFPresupuesto] = useState({ nombre: "", telefono: "", email: "", tipo_documento: "DNI", dni: "", tipo: "", descripcion: "", mensaje: "", simulador_config: "" });
  const [fVisita, setFVisita] = useState({ nombre: "", telefono: "", email: "", tipo_documento: "DNI", dni: "", direccion: "", localidad: "", fecha: "", turno: "", mensaje: "" });

  // Hero auto-rotate
  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % PHOTOS.length), 5200);
    return () => clearInterval(t);
  }, []);

  // Nav solid on scroll
  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const SIM_TIPO_TO_FORM = {
    "ventana-corrediza": "ventanas-pvc",
    "ventana-oscilo": "ventanas-pvc",
    "ventana-banderola": "ventanas-aluminio",
    "puerta-balcon": "ventanas-aluminio",
    "puerta": "puertas-aluminio",
  };

  const goPresupuestoConSim = (config) => {
    const tipoForm = SIM_TIPO_TO_FORM[config.tipo] || "otro";
    const txt = `Configuración del simulador:\n- Tipo: ${config.tipo}\n- Perfil: ${config.color_perfil}\n- Vidrio: ${config.vidrio}`;
    setModo("presupuesto");
    setFPresupuesto(f => ({ ...f, tipo: tipoForm, descripcion: txt, simulador_config: JSON.stringify(config) }));
    setTimeout(() => presupRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const enviarSolicitud = async (payload) => {
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => fd.append(k, v ?? ""));
    return axios.post(`${API}/solicitudes`, fd);
  };

  const submitPresupuesto = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await enviarSolicitud({
        nombre: fPresupuesto.nombre,
        telefono: fPresupuesto.telefono,
        email: fPresupuesto.email,
        tipo_documento: fPresupuesto.tipo_documento,
        dni: fPresupuesto.dni,
        tipo_trabajo: fPresupuesto.tipo,
        descripcion: [fPresupuesto.descripcion, fPresupuesto.mensaje].filter(Boolean).join("\n"),
        simulador_config: fPresupuesto.simulador_config,
      });
      setEnviado(true);
    } catch (err) {
      console.error(err);
      alert("Hubo un error al enviar la solicitud. Intentá nuevamente.");
    } finally { setEnviando(false); }
  };

  const submitVisita = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await enviarSolicitud({
        nombre: fVisita.nombre,
        telefono: fVisita.telefono,
        email: fVisita.email,
        tipo_documento: fVisita.tipo_documento,
        dni: fVisita.dni,
        tipo_trabajo: "visita técnica",
        direccion: fVisita.direccion,
        localidad: fVisita.localidad,
        descripcion: [
          fVisita.fecha ? `Fecha preferida: ${fVisita.fecha}` : "",
          fVisita.turno ? `Turno preferido: ${fVisita.turno}` : "",
          fVisita.mensaje,
        ].filter(Boolean).join("\n"),
      });
      setEnviado(true);
    } catch (err) {
      console.error(err);
      alert("Hubo un error al enviar la solicitud. Intentá nuevamente.");
    } finally { setEnviando(false); }
  };

  return (
    <div data-testid="landing-page" style={{ background: "var(--aluva-cream)", color: "var(--aluva-ink)" }}>
      {/* Progress bar top */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: "rgba(11,26,19,0.06)", zIndex: 100 }}>
        <div style={{ height: "100%", width: `${scrollP * 100}%`, background: "linear-gradient(90deg,#5ac80f,#3d8a08)", transition: "width .15s" }} />
      </div>

      {/* NAV */}
      <nav data-testid="main-nav" style={{
        position: "fixed", top: 14, left: 0, right: 0, zIndex: 50,
        display: "flex", justifyContent: "center", pointerEvents: "none",
      }}>
        <div style={{
          pointerEvents: "auto",
          display: "flex", alignItems: "center", gap: 28,
          padding: "10px 14px 10px 22px",
          background: navSolid ? "rgba(11,26,19,0.85)" : "rgba(11,26,19,0.35)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.12)",
          transition: "background .35s",
          boxShadow: "0 10px 40px rgba(0,0,0,0.18)",
        }}>
          <img src="/brand/logo.svg" alt="Aluva" style={{ height: 30, width: "auto" }} />
          <div className="font-display" style={{ display: "flex", gap: 22, fontSize: 13, color: "rgba(255,255,255,0.78)", letterSpacing: 0.4, fontWeight: 500 }}>
            <a data-testid="nav-link-servicios" href="#servicios" style={{ color: "inherit", textDecoration: "none" }}>Servicios</a>
            <a data-testid="nav-link-simulador" href="#simulador" style={{ color: "inherit", textDecoration: "none" }}>Simulador</a>
            <a data-testid="nav-link-trabajos" href="#trabajos" style={{ color: "inherit", textDecoration: "none" }}>Trabajos</a>
            <a data-testid="nav-link-contacto" href="#contacto" style={{ color: "inherit", textDecoration: "none" }}>Contacto</a>
          </div>
          <button
            data-testid="nav-staff-btn"
            onClick={() => navigate("/login")}
            style={{
              padding: "8px 16px", borderRadius: 999, background: "#5ac80f", color: "white",
              fontFamily: "'Sora',sans-serif", fontWeight: 700, fontSize: 12, letterSpacing: 0.6,
              border: "none", cursor: "pointer",
            }}
          >Staff</button>
        </div>
      </nav>

      {/* HERO */}
      <section data-testid="hero" style={{ position: "relative", minHeight: "100vh", overflow: "hidden", color: "white" }}>
        {/* Photo slideshow */}
        {PHOTOS.map((p, i) => (
          <div key={p.src} style={{
            position: "absolute", inset: 0, opacity: i === heroIdx ? 1 : 0,
            transition: "opacity 1.4s ease",
          }}>
            <div className="kb" style={{
              position: "absolute", inset: 0,
              backgroundImage: `url(${p.src})`,
              backgroundSize: "cover", backgroundPosition: "center",
            }} />
          </div>
        ))}
        {/* Dark overlay */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(11,26,19,0.55) 0%, rgba(11,26,19,0.35) 40%, rgba(11,26,19,0.85) 100%)" }} />
        {/* Grain */}
        <div className="grain" style={{ position: "absolute", inset: 0 }} />

        {/* Content */}
        <div style={{ position: "relative", zIndex: 2, maxWidth: 1280, margin: "0 auto", padding: "0 32px", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "flex-end", paddingBottom: 100, paddingTop: 140 }}>
          <Reveal>
            <p className="eyebrow" style={{ color: "#c1f08b" }}>Aluva · Tecnología en aberturas</p>
          </Reveal>

          <Reveal delay={2}>
            <h1 className="font-display" style={{
              fontSize: "clamp(48px, 9vw, 140px)",
              fontWeight: 800, lineHeight: 0.92, letterSpacing: "-0.04em",
              margin: "20px 0 0", maxWidth: 1100,
            }}>
              Aberturas<br />
              <span style={{ color: "#5ac80f", fontStyle: "italic", fontWeight: 600 }}>que respiran</span> tu casa.
            </h1>
          </Reveal>

          <Reveal delay={3}>
            <p style={{ maxWidth: 540, marginTop: 28, fontSize: 18, lineHeight: 1.6, color: "rgba(255,255,255,0.78)" }}>
              Diseño, fabricación e instalación de aberturas en PVC y aluminio, vidriería y revestimientos.
              <strong style={{ color: "white" }}> Probá cómo quedan en tu casa antes de comprar.</strong>
            </p>
          </Reveal>

          <Reveal delay={4}>
            <div style={{ marginTop: 36, display: "flex", gap: 16, flexWrap: "wrap" }}>
              <button data-testid="hero-cta-simulador" onClick={() => simuladorRef.current?.scrollIntoView({ behavior: "smooth" })} className="btn-primary">
                Probar el simulador
                <span className="arrow">→</span>
              </button>
              <button data-testid="hero-cta-presupuesto" onClick={() => { setModo("presupuesto"); presupRef.current?.scrollIntoView({ behavior: "smooth" }); }} style={{
                padding: "18px 30px", borderRadius: 999, background: "rgba(255,255,255,0.08)", color: "white",
                border: "1px solid rgba(255,255,255,0.25)", backdropFilter: "blur(10px)",
                fontFamily: "'Sora',sans-serif", fontWeight: 600, fontSize: 14, cursor: "pointer", letterSpacing: 0.4,
              }}>
                Pedir presupuesto
              </button>
            </div>
          </Reveal>

          {/* Slide indicators */}
          <div style={{ position: "absolute", right: 32, bottom: 100, display: "flex", flexDirection: "column", gap: 14, zIndex: 3 }}>
            {PHOTOS.map((_, i) => (
              <button
                key={i}
                data-testid={`hero-slide-${i}`}
                onClick={() => setHeroIdx(i)}
                aria-label={`Imagen ${i + 1}`}
                style={{
                  width: i === heroIdx ? 38 : 16, height: 3,
                  background: i === heroIdx ? "#5ac80f" : "rgba(255,255,255,0.4)",
                  border: "none", cursor: "pointer", borderRadius: 4,
                  transition: "all .4s",
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom marquee */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "18px 0", borderTop: "1px solid rgba(255,255,255,0.08)", overflow: "hidden", background: "rgba(11,26,19,0.65)", backdropFilter: "blur(8px)" }}>
          <div className="marquee-track">
            {[..."PVC · ALUMINIO · DVH · VIDRIERÍA · REVESTIMIENTOS · A MEDIDA · LA PLATA · CABA · ZONA SUR".split(" · "), ..."PVC · ALUMINIO · DVH · VIDRIERÍA · REVESTIMIENTOS · A MEDIDA · LA PLATA · CABA · ZONA SUR".split(" · ")].map((t, i) => (
              <span key={i} className="pill">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* STATS / INTRO */}
      <section style={{ padding: "120px 32px", background: "var(--aluva-cream)", position: "relative" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 80, alignItems: "end" }}>
          <Reveal>
            <p className="eyebrow">Lo que hacemos</p>
            <h2 className="font-display" style={{
              fontSize: "clamp(36px, 5.5vw, 78px)",
              fontWeight: 800, lineHeight: 0.98, letterSpacing: "-0.03em",
              margin: "16px 0 0",
            }}>
              Cada abertura es un<br /><span style={{ color: "var(--aluva-green)" }}>nuevo punto de vista</span> de tu hogar.
            </h2>
          </Reveal>
          <Reveal delay={2}>
            <p style={{ fontSize: 17, lineHeight: 1.7, color: "var(--aluva-mute)", maxWidth: 460, marginBottom: 8 }}>
              En Aluva combinamos perfilería de primera, vidriado de alto rendimiento e instalación profesional.
              Trabajamos sobre obra y reposición, con un equipo que te acompaña desde la medición hasta el último ajuste.
            </p>
          </Reveal>
        </div>

        <div style={{ maxWidth: 1280, margin: "80px auto 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 24 }}>
          {[
            { n: "+15", l: "Años en aberturas" },
            { n: "+800", l: "Obras realizadas" },
            { n: "100%", l: "A medida" },
            { n: "24h", l: "Respuesta a presupuesto" },
          ].map((s, i) => (
            <Reveal key={s.l} delay={i + 1} style={{ padding: "32px 0", borderTop: "1px solid rgba(11,26,19,0.12)" }}>
              <p className="font-display" style={{ fontSize: 56, fontWeight: 800, margin: 0, color: "var(--aluva-ink)", lineHeight: 1, letterSpacing: "-0.04em" }}>{s.n}</p>
              <p style={{ marginTop: 8, color: "var(--aluva-mute)", fontSize: 13, fontFamily: "'Sora',sans-serif", letterSpacing: 1, textTransform: "uppercase" }}>{s.l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SERVICIOS con fotos */}
      <section id="servicios" style={{ padding: "120px 32px", background: "white" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <Reveal style={{ marginBottom: 60, maxWidth: 720 }}>
            <p className="eyebrow">Servicios</p>
            <h2 className="font-display" style={{ fontSize: "clamp(34px, 5vw, 64px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, margin: "14px 0 0" }}>
              Soluciones a medida<br />para cada espacio.
            </h2>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 22 }}>
            {[
              { title: "Aberturas de PVC", desc: "Aislación térmica y acústica superior. Doble vidriado hermético, alta durabilidad y mantenimiento mínimo.", photo: "/photos/casa2.png" },
              { title: "Aberturas de aluminio", desc: "Líneas finas, máxima resistencia y diseño contemporáneo. Perfilería reforzada y acabados premium a pedido.", photo: "/photos/casa1.png" },
              { title: "Vidriería profesional", desc: "Vidrios templados, laminados, espejos y mamparas. Soluciones residenciales y comerciales con instalación garantizada.", photo: "/photos/casa4.png" },
              { title: "Revestimientos", desc: "Piedra, cerámica y porcelanato para fachadas e interiores. Acabados que potencian cada espacio.", photo: "/photos/casa3.png" },
            ].map((s, i) => (
              <Reveal key={s.title} delay={(i % 3) + 1}>
                <ServiceCard {...s} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SIMULADOR */}
      <section id="simulador" ref={simuladorRef} data-testid="simulador-section" style={{ padding: "120px 32px", background: "var(--aluva-ink)", color: "white", position: "relative", overflow: "hidden" }}>
        {/* Decorative bg */}
        <div style={{ position: "absolute", top: "-20%", right: "-10%", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(90,200,15,0.18), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative" }}>
          <Reveal style={{ marginBottom: 50, maxWidth: 820 }}>
            <p className="eyebrow" style={{ color: "#c1f08b" }}>Simulador interactivo</p>
            <h2 className="font-display" style={{ fontSize: "clamp(34px, 5.5vw, 72px)", fontWeight: 800, lineHeight: 0.98, letterSpacing: "-0.03em", margin: "14px 0 18px" }}>
              Probá la abertura<br /><span style={{ color: "#5ac80f", fontStyle: "italic", fontWeight: 600 }}>antes de instalarla.</span>
            </h2>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 17, lineHeight: 1.7, maxWidth: 600 }}>
              Subí una foto de tu casa, arrastrá la ventana o puerta sobre el lugar exacto y elegí color de perfil, vidrio y tipo de apertura. Tu visualización en segundos.
            </p>
          </Reveal>

          <Reveal delay={2}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 28, padding: 28, backdropFilter: "blur(6px)" }}>
              <SimuladorAberturas onPedirPresupuesto={goPresupuestoConSim} />
            </div>
          </Reveal>

          <Reveal delay={3} style={{ marginTop: 28, color: "rgba(255,255,255,0.5)", fontSize: 13, textAlign: "center" }}>
            La simulación es <strong style={{ color: "white" }}>orientativa</strong>. Las medidas finales y características técnicas se confirman en la visita de medición.
          </Reveal>
        </div>
      </section>

      {/* TRABAJOS / GALERÍA */}
      <section id="trabajos" style={{ padding: "120px 32px", background: "var(--aluva-cream)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <Reveal style={{ display: "flex", justifyContent: "space-between", alignItems: "end", flexWrap: "wrap", gap: 24, marginBottom: 60 }}>
            <div>
              <p className="eyebrow">Trabajos</p>
              <h2 className="font-display" style={{ fontSize: "clamp(34px, 5vw, 64px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, margin: "14px 0 0" }}>
                Obras recientes.
              </h2>
            </div>
            <p style={{ maxWidth: 360, color: "var(--aluva-mute)", fontSize: 15, lineHeight: 1.6 }}>
              Una selección de trabajos donde la abertura termina de definir el carácter del espacio.
            </p>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gridAutoRows: "minmax(280px, auto)", gap: 16 }}>
            <Reveal delay={1} style={{ gridRow: "span 2" }}>
              <GalleryItem src="/photos/casa1.png" caption="Vivienda en La Plata · Aluminio + DVH" tall />
            </Reveal>
            <Reveal delay={2}>
              <GalleryItem src="/photos/casa2.png" caption="Ventanal símil madera · PVC" />
            </Reveal>
            <Reveal delay={3}>
              <GalleryItem src="/photos/casa3.png" caption="Puerta de entrada · Madera + cristal" />
            </Reveal>
            <Reveal delay={1} style={{ gridColumn: "span 2" }}>
              <GalleryItem src="/photos/casa4.png" caption="Cerramiento de galería · Aluminio + DVH" wide />
            </Reveal>
          </div>
        </div>
      </section>

      {/* CONTACTO */}
      <section id="contacto" ref={presupRef} style={{ padding: "120px 32px", background: "white" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal style={{ textAlign: "center", marginBottom: 60 }}>
            <p className="eyebrow" style={{ justifyContent: "center", display: "inline-flex" }}>Contacto</p>
            <h2 className="font-display" style={{ fontSize: "clamp(34px, 5vw, 60px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, margin: "14px 0 12px" }}>
              ¿En qué te podemos ayudar?
            </h2>
            <p style={{ color: "var(--aluva-mute)", fontSize: 16 }}>Elegí la opción que mejor se adapte a tu necesidad.</p>
          </Reveal>

          <Reveal delay={1} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16, marginBottom: 40 }}>
            <ModoCard
              testId="modo-presupuesto"
              selected={modo === "presupuesto"}
              onClick={() => { setModo("presupuesto"); setEnviado(false); }}
              title="Solicitar presupuesto"
              desc="Contanos tu proyecto y lo cotizamos con tarifas exclusivas."
              icon="◧"
            />
            <ModoCard
              testId="modo-visita"
              selected={modo === "visita"}
              onClick={() => { setModo("visita"); setEnviado(false); }}
              title="Solicitar visita técnica"
              desc="Un especialista va a tu domicilio, toma medidas y te asesora. Sin cargo."
              icon="◨"
            />
          </Reveal>

          {modo === "presupuesto" && !enviado && (
            <FormCard onSubmit={submitPresupuesto} enviando={enviando} title="Solicitud de presupuesto" subtitle="Te respondemos en menos de 24hs hábiles" testId="form-presupuesto">
              <Row>
                <Field label="Nombre">
                  <input data-testid="pres-nombre" className="al-input" required value={fPresupuesto.nombre} onChange={e => setFPresupuesto({ ...fPresupuesto, nombre: e.target.value })} placeholder="Tu nombre completo" />
                </Field>
                <Field label="Teléfono">
                  <input data-testid="pres-tel" className="al-input" type="tel" required value={fPresupuesto.telefono} onChange={e => setFPresupuesto({ ...fPresupuesto, telefono: e.target.value })} placeholder="(221) 123-4567" />
                </Field>
              </Row>
              <Field label="Email">
                <input data-testid="pres-email" className="al-input" type="email" required value={fPresupuesto.email} onChange={e => setFPresupuesto({ ...fPresupuesto, email: e.target.value })} placeholder="tu@email.com" />
              </Field>
              <Row cols="120px 1fr">
                <Field label="Doc.">
                  <select className="al-input" value={fPresupuesto.tipo_documento} onChange={e => setFPresupuesto({ ...fPresupuesto, tipo_documento: e.target.value })}>
                    <option>DNI</option><option>CUIL</option><option>CUIT</option>
                  </select>
                </Field>
                <Field label="Número">
                  <input data-testid="pres-dni" className="al-input" value={fPresupuesto.dni} onChange={e => setFPresupuesto({ ...fPresupuesto, dni: e.target.value })} placeholder="12345678" />
                </Field>
              </Row>
              <Field label="Tipo de trabajo">
                <select data-testid="pres-tipo" className="al-input" required value={fPresupuesto.tipo} onChange={e => setFPresupuesto({ ...fPresupuesto, tipo: e.target.value })}>
                  <option value="">Seleccioná una opción</option>
                  <option value="ventanas-pvc">Ventanas de PVC</option>
                  <option value="puertas-aluminio">Puertas de aluminio</option>
                  <option value="ventanas-aluminio">Ventanas de aluminio</option>
                  <option value="cerramiento">Cerramiento</option>
                  <option value="vidrieria">Vidriería</option>
                  <option value="revestimientos">Revestimientos</option>
                  <option value="otro">Otro</option>
                </select>
              </Field>
              <Field label="Descripción y medidas">
                <textarea data-testid="pres-desc" className="al-input" rows={3} value={fPresupuesto.descripcion} onChange={e => setFPresupuesto({ ...fPresupuesto, descripcion: e.target.value })} placeholder="Ej: 2 ventanas corredizas de 1.20m x 1m..." style={{ resize: "vertical" }} />
              </Field>
              <Field label="Mensaje adicional">
                <textarea className="al-input" rows={2} value={fPresupuesto.mensaje} onChange={e => setFPresupuesto({ ...fPresupuesto, mensaje: e.target.value })} placeholder="¿Algo más que quieras contarnos?" style={{ resize: "vertical" }} />
              </Field>
              {fPresupuesto.simulador_config && (
                <div style={{ background: "#f6fef0", border: "1px solid rgba(90,200,15,0.3)", padding: 14, borderRadius: 12, fontSize: 13 }}>
                  ✓ Configuración del simulador adjuntada a tu pedido.
                </div>
              )}
              <button data-testid="pres-submit" type="submit" disabled={enviando} className="btn-primary" style={{ marginTop: 8, justifyContent: "center" }}>
                {enviando ? "Enviando..." : "Solicitar presupuesto"}
                <span className="arrow">→</span>
              </button>
              <p style={{ textAlign: "center", color: "var(--aluva-mute)", fontSize: 12, marginTop: -4 }}>Te avisaremos cuando tengamos tu presupuesto exclusivo.</p>
            </FormCard>
          )}

          {modo === "visita" && !enviado && (
            <FormCard onSubmit={submitVisita} enviando={enviando} title="Solicitud de visita" subtitle="Un experto irá a tu domicilio a evaluar y asesorarte" testId="form-visita">
              <Row>
                <Field label="Nombre">
                  <input data-testid="vis-nombre" className="al-input" required value={fVisita.nombre} onChange={e => setFVisita({ ...fVisita, nombre: e.target.value })} placeholder="Tu nombre completo" />
                </Field>
                <Field label="Teléfono">
                  <input data-testid="vis-tel" className="al-input" type="tel" required value={fVisita.telefono} onChange={e => setFVisita({ ...fVisita, telefono: e.target.value })} placeholder="(221) 123-4567" />
                </Field>
              </Row>
              <Field label="Email">
                <input data-testid="vis-email" className="al-input" type="email" required value={fVisita.email} onChange={e => setFVisita({ ...fVisita, email: e.target.value })} placeholder="tu@email.com" />
              </Field>
              <Row cols="120px 1fr">
                <Field label="Doc.">
                  <select className="al-input" value={fVisita.tipo_documento} onChange={e => setFVisita({ ...fVisita, tipo_documento: e.target.value })}>
                    <option>DNI</option><option>CUIL</option><option>CUIT</option>
                  </select>
                </Field>
                <Field label="Número">
                  <input data-testid="vis-dni" className="al-input" value={fVisita.dni} onChange={e => setFVisita({ ...fVisita, dni: e.target.value })} placeholder="12345678" />
                </Field>
              </Row>
              <Row>
                <Field label="Dirección">
                  <input data-testid="vis-dir" className="al-input" required value={fVisita.direccion} onChange={e => setFVisita({ ...fVisita, direccion: e.target.value })} placeholder="Calle y número" />
                </Field>
                <Field label="Localidad">
                  <input data-testid="vis-loc" className="al-input" required value={fVisita.localidad} onChange={e => setFVisita({ ...fVisita, localidad: e.target.value })} placeholder="Ej: La Plata" />
                </Field>
              </Row>
              <Row>
                <Field label="Fecha preferida">
                  <input className="al-input" type="date" min={new Date().toISOString().split("T")[0]} value={fVisita.fecha} onChange={e => setFVisita({ ...fVisita, fecha: e.target.value })} />
                </Field>
                <Field label="Turno preferido">
                  <select data-testid="vis-turno" className="al-input" required value={fVisita.turno} onChange={e => setFVisita({ ...fVisita, turno: e.target.value })}>
                    <option value="">Elegí turno</option>
                    <option value="Mañana (9 a 11hs)">Mañana (9 a 11hs)</option>
                    <option value="Tarde (14 a 17hs)">Tarde (14 a 17hs)</option>
                  </select>
                </Field>
              </Row>
              <Field label="Detalle / mensaje">
                <textarea className="al-input" rows={3} value={fVisita.mensaje} onChange={e => setFVisita({ ...fVisita, mensaje: e.target.value })} placeholder="Describí lo que necesitás evaluar..." style={{ resize: "vertical" }} />
              </Field>
              <button data-testid="vis-submit" type="submit" disabled={enviando} className="btn-primary" style={{ justifyContent: "center" }}>
                {enviando ? "Enviando..." : "Solicitar visita"}
                <span className="arrow">→</span>
              </button>
              <p style={{ textAlign: "center", color: "var(--aluva-mute)", fontSize: 12, marginTop: -4 }}>Visita sin cargo. Te confirmamos turno en 24hs.</p>
            </FormCard>
          )}

          {enviado && (
            <div data-testid="form-success" style={{ background: "white", border: "1px solid rgba(90,200,15,0.3)", borderRadius: 24, padding: "56px 32px", textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.05)" }}>
              <div style={{ width: 80, height: 80, margin: "0 auto 24px", borderRadius: "50%", background: "linear-gradient(135deg,#eaffd2,#c1f08b)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#3d8a08" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h3 className="font-display" style={{ fontSize: 30, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                {modo === "visita" ? "¡Visita solicitada!" : "¡Solicitud recibida!"}
              </h3>
              <p style={{ color: "var(--aluva-mute)", maxWidth: 460, margin: "14px auto 28px", fontSize: 16, lineHeight: 1.6 }}>
                Te avisaremos cuando tengamos tu presupuesto exclusivo y adecuado a tus necesidades.
              </p>
              <button onClick={() => { setEnviado(false); setModo(null); }} className="btn-ghost">Hacer otra consulta</button>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: "var(--aluva-ink)", color: "white", padding: "80px 32px 32px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 48, marginBottom: 48 }}>
            <div>
              <img src="/brand/logo.svg" alt="Aluva" style={{ height: 36, marginBottom: 18 }} />
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, lineHeight: 1.7, maxWidth: 260 }}>
                Tecnología en aberturas. Calidad y precisión en cada instalación.
              </p>
            </div>
            <div>
              <p className="eyebrow" style={{ color: "#c1f08b", marginBottom: 18 }}>Servicios</p>
              {["Aberturas de PVC", "Aberturas de aluminio", "Vidriería profesional", "Revestimientos"].map(s => (
                <p key={s} style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, margin: "0 0 10px" }}>{s}</p>
              ))}
            </div>
            <div>
              <p className="eyebrow" style={{ color: "#c1f08b", marginBottom: 18 }}>Contacto</p>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, margin: "0 0 10px" }}>(221) 483-0222</p>
              <a href="https://wa.me/5492216755077" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, display: "block", textDecoration: "none", marginBottom: 10 }}>WhatsApp +54 9 221 675-5077</a>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, margin: "0 0 10px" }}>info@aluva.com.ar</p>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, margin: 0 }}>7 N° 1714, La Plata, Buenos Aires</p>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>© {new Date().getFullYear()} Aluva · Todos los derechos reservados.</p>
            <button onClick={() => navigate("/login")} style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, background: "none", border: "none", cursor: "pointer", letterSpacing: 1, textTransform: "uppercase", fontFamily: "'Sora',sans-serif" }}>Acceso staff</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ───────── Subcomponents ───────── */

function ServiceCard({ title, desc, photo }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      data-testid={`servicio-${title.toLowerCase().replace(/\s+/g, "-")}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "relative", borderRadius: 20, overflow: "hidden",
        aspectRatio: "4/5", cursor: "pointer",
        boxShadow: hover ? "0 30px 60px rgba(11,26,19,0.25)" : "0 6px 20px rgba(11,26,19,0.08)",
        transition: "box-shadow .4s",
      }}
    >
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${photo})`, backgroundSize: "cover", backgroundPosition: "center",
        transform: hover ? "scale(1.08)" : "scale(1.02)",
        transition: "transform 1.1s cubic-bezier(.2,.7,.1,1)",
      }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 35%, rgba(11,26,19,0.85) 100%)" }} />
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, color: "white" }}>
        <h3 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>{title}</h3>
        <p style={{ marginTop: 8, color: "rgba(255,255,255,0.82)", fontSize: 13.5, lineHeight: 1.55, maxHeight: hover ? 200 : 0, overflow: "hidden", transition: "max-height .5s" }}>
          {desc}
        </p>
        <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 8, color: "#c1f08b", fontFamily: "'Sora',sans-serif", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", fontWeight: 600 }}>
          Conocer más <span style={{ transition: "transform .3s", transform: hover ? "translateX(4px)" : "none" }}>→</span>
        </div>
      </div>
    </div>
  );
}

function GalleryItem({ src, caption, tall, wide }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      data-testid="gallery-item"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "relative", borderRadius: 18, overflow: "hidden",
        height: "100%", minHeight: tall ? 580 : wide ? 380 : 280,
        cursor: "zoom-in",
      }}
    >
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center",
        transform: hover ? "scale(1.06)" : "scale(1)",
        transition: "transform 1.4s cubic-bezier(.2,.7,.1,1)",
      }} />
      <div style={{ position: "absolute", inset: 0, background: hover ? "linear-gradient(180deg, transparent 50%, rgba(11,26,19,0.7) 100%)" : "linear-gradient(180deg, transparent 60%, rgba(11,26,19,0.45) 100%)", transition: "background .4s" }} />
      <div style={{
        position: "absolute", left: 22, bottom: 18, color: "white", fontFamily: "'Sora',sans-serif",
        fontSize: 13, letterSpacing: 1, textTransform: "uppercase", fontWeight: 600,
        transform: hover ? "translateY(0)" : "translateY(6px)", opacity: hover ? 1 : 0.85,
        transition: "all .35s",
      }}>{caption}</div>
    </div>
  );
}

function ModoCard({ selected, onClick, title, desc, icon, testId }) {
  return (
    <button
      data-testid={testId}
      onClick={onClick}
      style={{
        textAlign: "left", padding: 26, borderRadius: 20, cursor: "pointer",
        background: selected ? "var(--aluva-ink)" : "white",
        color: selected ? "white" : "var(--aluva-ink)",
        border: selected ? "1px solid var(--aluva-ink)" : "1px solid rgba(11,26,19,0.1)",
        boxShadow: selected ? "0 22px 50px rgba(11,26,19,0.18)" : "0 4px 14px rgba(11,26,19,0.05)",
        transition: "all .3s cubic-bezier(.2,.7,.1,1)",
        transform: selected ? "translateY(-3px)" : "none",
        display: "block", width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: selected ? "var(--aluva-green)" : "var(--aluva-stone)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: selected ? "white" : "var(--aluva-ink)",
          fontSize: 22, fontWeight: 700,
        }}>{icon}</div>
        <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: 0, letterSpacing: "-0.01em" }}>{title}</h3>
      </div>
      <p style={{ color: selected ? "rgba(255,255,255,0.7)" : "var(--aluva-mute)", margin: 0, fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
      <div style={{ marginTop: 18, fontFamily: "'Sora',sans-serif", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", fontWeight: 600, color: selected ? "#c1f08b" : "var(--aluva-green-dark)" }}>
        {selected ? "✓ Seleccionado" : "Elegir →"}
      </div>
    </button>
  );
}

function FormCard({ children, onSubmit, title, subtitle, testId }) {
  return (
    <form data-testid={testId} onSubmit={onSubmit} style={{ background: "white", borderRadius: 24, padding: 36, display: "flex", flexDirection: "column", gap: 18, boxShadow: "0 12px 40px rgba(11,26,19,0.06)", border: "1px solid rgba(11,26,19,0.06)" }}>
      <div style={{ marginBottom: 4 }}>
        <h3 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>{title}</h3>
        <p style={{ color: "var(--aluva-mute)", fontSize: 14, margin: "6px 0 0" }}>{subtitle}</p>
      </div>
      <hr style={{ border: "none", borderTop: "1px solid rgba(11,26,19,0.08)", margin: 0 }} />
      {children}
    </form>
  );
}

function Row({ children, cols = "1fr 1fr" }) {
  return <div style={{ display: "grid", gridTemplateColumns: cols, gap: 14 }}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <div>
      <label className="al-label">{label}</label>
      {children}
    </div>
  );
}
