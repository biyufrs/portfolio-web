import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion, useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

type Project = {
  id: 'meowmory' | 'brewly';
  title: string;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
  frameLabel: string;
  stack: string[];
  features: string[];
};

const projects: Project[] = [
  {
    id: 'meowmory',
    title: 'MEOWMORY',
    category: 'SOCIAL PLATFORM / MAPPING APPLICATION',
    description: 'MeowMory is a location-based social platform that allows users to document stray cats by uploading photographs and sharing their discoveries on an interactive map. Each submission preserves information about the cat, including its photograph, location, and description, creating a community-driven archive of stray cats.',
    image: '/assets/meowmory.png',
    imageAlt: 'MeowMory interactive cat mapping mobile application screenshot',
    frameLabel: 'MOBILE MAP',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Prisma ORM'],
    features: ['Real-time location-based cat mapping', 'Photo documentation', 'Community contributions', 'Interactive map exploration', "Cat discovery around the user's location"],
  },
  {
    id: 'brewly',
    title: 'BREWLY POS',
    category: 'POINT OF SALE / BUSINESS MANAGEMENT',
    description: 'Brewly POS is a point-of-sale application designed to simplify café operations and transaction management. It provides an organized interface for managing products, processing transactions, monitoring sales performance, and handling daily business activities.',
    image: '/assets/brewly.png',
    imageAlt: 'Brewly POS café administration dashboard screenshot',
    frameLabel: 'ADMIN DASHBOARD',
    stack: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'Tailwind CSS'],
    features: ['Admin dashboard', 'Product and category management', 'Cashier transaction workflow', 'Multiple payment methods', 'Sales reports and transaction history', 'Role-based access for administrators and cashiers'],
  },
];

const skillGroups = [
  { id: 'frontend', title: 'Frontend', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'] },
  { id: 'backend', title: 'Backend', items: ['Node.js', 'Express.js', 'PHP', 'Laravel', 'Golang'] },
  { id: 'database', title: 'Database', items: ['PostgreSQL', 'MySQL', 'Prisma ORM'] },
  { id: 'tools', title: 'Tools', items: ['Git', 'GitHub', 'VS Code', 'Postman', 'DBeaver'] },
];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} variants={reveal} initial={reduced ? false : 'hidden'} whileInView="visible" viewport={{ once: true, amount: 0.12 }}>{children}</motion.div>;
}

type SculptureDrag = { active: boolean; x: number; y: number; rx: number; ry: number };

function SculptureScene({ contact, drag }: { contact: boolean; drag: React.MutableRefObject<SculptureDrag> }) {
  const group = useRef<THREE.Group>(null);
  const knot = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const outer = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (contact) {
      if (group.current) { group.current.rotation.y = t * 0.42; group.current.rotation.x = t * 0.17; }
      return;
    }
    if (knot.current) { knot.current.rotation.y += 0.0045; knot.current.rotation.x += 0.002; }
    if (inner.current) inner.current.rotation.z += 0.0035;
    if (outer.current) outer.current.rotation.y -= 0.003;
    if (halo.current) halo.current.rotation.y -= 0.002;
    if (group.current) {
      const d = drag.current;
      const tx = d.active ? d.rx : state.pointer.y * 0.35;
      const ty = d.active ? d.ry : state.pointer.x * 0.45;
      group.current.rotation.x += (tx - group.current.rotation.x) * 0.05;
      group.current.rotation.y += (ty - group.current.rotation.y) * 0.05;
    }
  });

  return <group ref={group}>
    {contact ? (
      <mesh><icosahedronGeometry args={[1.25, 0]} /><meshStandardMaterial color="#bfc0c0" metalness={0.9} roughness={0.22} wireframe /></mesh>
    ) : (
      <>
        <mesh ref={knot}><torusKnotGeometry args={[0.92, 0.22, 180, 24, 3, 5]} /><meshStandardMaterial color="#e8e8e8" emissive="#1b1b1b" metalness={0.78} roughness={0.16} /></mesh>
        <mesh ref={inner} rotation={[Math.PI / 3, Math.PI / 6, 0]}><torusGeometry args={[1.52, 0.024, 16, 96]} /><meshStandardMaterial color="#bfc0c0" emissive="#101010" metalness={0.85} roughness={0.22} /></mesh>
        <mesh ref={outer} rotation={[-Math.PI / 4, 0, Math.PI / 5]}><torusGeometry args={[1.82, 0.018, 16, 96]} /><meshStandardMaterial color="#bfc0c0" emissive="#101010" metalness={0.85} roughness={0.22} /></mesh>
        <mesh ref={halo}><icosahedronGeometry args={[2.05, 0]} /><meshBasicMaterial color="#e8e8e8" wireframe transparent opacity={0.2} /></mesh>
      </>
    )}
  </group>;
}

function FloatingSculpture({ contact = false }: { contact?: boolean }) {
  const drag = useRef<SculptureDrag>({ active: false, x: 0, y: 0, rx: 0, ry: 0 });

  const handleDown = (event: any) => {
    if (contact) return;
    event.stopPropagation();
    drag.current.active = true;
    drag.current.x = event.clientX;
    drag.current.y = event.clientY;
    event.target.setPointerCapture?.(event.pointerId);
  };
  const handleMove = (event: any) => {
    if (!drag.current.active || contact) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current.ry += dx * 0.008;
    drag.current.rx += dy * 0.008;
    drag.current.x = event.clientX;
    drag.current.y = event.clientY;
  };

  return (
    <Canvas camera={{ position: [0, 0, contact ? 4.2 : 5.2], fov: contact ? 45 : 42 }} dpr={[1, 2]} onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={() => { drag.current.active = false; }} onPointerLeave={() => { drag.current.active = false; }}>
      <color attach="background" args={['#101010']} />
      <ambientLight color="#777777" intensity={contact ? 0.8 : 0.65} />
      <directionalLight color="#ffffff" intensity={contact ? 2 : 2.6} position={[4, 5, 5]} />
      {!contact && <><directionalLight color="#bfc0c0" intensity={1.8} position={[-5, -3, -2]} /><pointLight color="#e8e8e8" intensity={1.4} position={[0, 4, 2]} /></>}
      <SculptureScene contact={contact} drag={drag} />
    </Canvas>
  );
}

function MagneticLink({ href, children, className = '', onClick }: { href?: string; children: React.ReactNode; className?: string; onClick?: () => void }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  return <a ref={ref} href={href} onClick={onClick} onMouseMove={move} onMouseLeave={() => { if (ref.current) ref.current.style.transform = 'translate(0, 0)'; }} className={className}>{children}</a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const nav = [['Home', '#home'], ['About', '#about'], ['Skills', '#skills'], ['Projects', '#projects'], ['Contact', '#contact']];
  return <header className="site-header"><nav className="nav-shell" aria-label="Primary Navigation">
    <div className="nav-branding"><a href="#home" className="brand-link" aria-label="Abiyu Firas Madani Home"><img src="/assets/logo.png" alt="Abiyu Firas Madani Monogram Logo" /><span>AFM // 26</span></a><div className="availability"><i />Available for Work</div></div>
    <ul className="desktop-nav">{nav.map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}</ul>
    <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="mobile-nav-drawer" onClick={() => setOpen(!open)}><span className="material-symbols-outlined">{open ? 'close' : 'menu'}</span></button>
  </nav>
    {open && <div id="mobile-nav-drawer" className="mobile-nav"><div className="availability"><i />Available for Work</div><ul>{nav.map(([name, href]) => <li key={name}><a href={href} onClick={() => setOpen(false)}>{name}</a></li>)}</ul></div>}
  </header>;
}

function Hero() {
  return <section id="home" className="hero section-wrap">
    <div className="identity-bar"><p>ABIYU FIRAS MADANI</p><p>JUNIOR FULL STACK DEVELOPER</p></div>
    <div className="hero-stage"><div className="hero-copy"><h1>Building Digital Experiences Through Code &amp; Creativity.</h1><p>Exploring the intersection of technology, functionality, and creative digital experiences.</p><div className="hero-actions"><MagneticLink href="#projects" className="button button-primary">Explore My Work <span className="material-symbols-outlined">south</span></MagneticLink><a className="text-link" href="#about">Read Dossier</a></div></div>
      <div className="sculpture-frame hero-sculpture"><span className="frame-label frame-top">ASTRAL KNOT</span><span className="frame-label frame-bottom">DRAG / HOVER</span><FloatingSculpture /></div>
    </div>
    <div className="hero-footer"><span>VIRTUAL GALLERY // 2026</span><a href="#about">Scroll to Explore <span className="material-symbols-outlined">arrow_downward</span></a></div>
  </section>;
}

function About() {
  return <section id="about" className="section-wrap content-section section-rule"><div className="about-grid">
    <Reveal className="about-heading"><span className="eyebrow">IDENTITY</span><h2>Beyond The Code.</h2><div className="monogram-plate"><img src="/assets/logo.png" alt="Abiyu Firas Madani Geometric Monogram" /><div><span className="eyebrow">DISCIPLINE</span><strong>Full-Stack Craft</strong></div></div></Reveal>
    <Reveal className="about-copy"><p className="lead">I am a Junior Full Stack Developer passionate about building modern web applications, solving problems through code, and exploring creative approaches to technology.</p><p>I enjoy working across both frontend and backend development, transforming ideas into functional digital experiences. I am continuously learning, experimenting, and improving my skills through real-world projects.</p><div className="monolith-rule" /><p>I am a Junior Full Stack Developer with an interest in building functional, intuitive, and visually engaging web applications. My journey involves exploring both frontend and backend technologies, understanding how systems work, and turning ideas into practical digital solutions. I believe that development is not just about writing code, but also about creativity, experimentation, and continuous growth.</p></Reveal>
  </div></section>;
}

function Skills() {
  const [filter, setFilter] = useState('all');
  const filters = ['all', 'frontend', 'backend', 'database', 'tools'];
  return <section id="skills" className="section-wrap content-section section-rule"><Reveal className="skills-header"><div><span className="eyebrow">TECHNICAL INDEX</span><h2>My Technical Arsenal.</h2></div><div className="skill-filters" role="group" aria-label="Skill category filter">{filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></Reveal>
    <Reveal className="skill-list">{skillGroups.filter((group) => filter === 'all' || group.id === filter).map((group) => <div className="skill-row" key={group.id}><h3>{group.title}</h3><div className="skill-chips">{group.items.map((skill) => <span key={skill}>{skill}</span>)}</div></div>)}</Reveal>
  </section>;
}

function ProjectCard({ project, reverse = false, onOpen }: { project: Project; reverse?: boolean; onOpen: (project: Project) => void }) {
  return <Reveal className={`project-row ${reverse ? 'project-reverse' : ''}`}><div className="project-details"><span className="eyebrow">{project.category}</span><h3>{project.title}</h3><p>{project.description}</p><div className="feature-box"><h4>Key Capabilities</h4><ul>{project.features.map((feature, i) => <li key={feature}><span className="material-symbols-outlined">{project.id === 'meowmory' ? ['location_on', 'photo_camera', 'group', 'explore', 'pets'][i] : ['dashboard', 'inventory_2', 'point_of_sale', 'payments', 'analytics', 'admin_panel_settings'][i]}</span>{feature}</li>)}</ul></div><div className="stack-list">{project.stack.map((item) => <span key={item}>{item}</span>)}</div><button type="button" className="button button-outline magnetic-button" onMouseMove={(event) => { const b = event.currentTarget; const r = b.getBoundingClientRect(); b.style.transform = `translate(${(event.clientX-r.left-r.width/2)*.18}px, ${(event.clientY-r.top-r.height/2)*.18}px)`; }} onMouseLeave={(event) => { event.currentTarget.style.transform = 'translate(0, 0)'; }} onClick={() => onOpen(project)}>View Project <span className="material-symbols-outlined">arrow_outward</span></button></div>
    <div className="project-visual"><div className="project-frame"><div className="project-frame-head"><span>{project.frameLabel}</span><span>{project.title}</span></div><div className="project-image"><img src={project.image} alt={project.imageAlt} /></div></div></div>
  </Reveal>;
}

function Projects({ onOpen }: { onOpen: (project: Project) => void }) {
  return <section id="projects" className="section-wrap content-section section-rule"><Reveal className="projects-header"><span className="eyebrow">EXHIBITION</span><h2>Selected Works.</h2></Reveal><ProjectCard project={projects[0]} onOpen={onOpen} /><ProjectCard project={projects[1]} reverse onOpen={onOpen} /></section>;
}

function Contact() {
  return <section id="contact" className="section-wrap content-section section-rule"><Reveal className="contact-grid"><div className="contact-copy"><span className="eyebrow">TRANSMISSION</span><h2>Let's Create Something.</h2><p>Have an idea, a project, or an opportunity? Let's connect and build something meaningful.</p><div className="contact-channels"><div><span className="eyebrow">Email</span><a href="mailto:abiyras6@gmail.com">abiyras6@gmail.com</a></div><div><span className="eyebrow">GitHub</span><a href="https://github.com/biyufrs" target="_blank" rel="noopener noreferrer">github.com/biyufrs</a></div><div><span className="eyebrow">LinkedIn</span><a href="https://www.linkedin.com/in/abiyufirasmadani" target="_blank" rel="noopener noreferrer">linkedin.com/in/abiyufirasmadani</a></div></div><MagneticLink href="mailto:abiyras6@gmail.com" className="button button-primary send-button">Send Message <span className="material-symbols-outlined">mail</span></MagneticLink></div><div className="sculpture-frame contact-sculpture"><span className="frame-label frame-top">ICOSAHEDRON</span><FloatingSculpture contact /></div></Reveal></section>;
}

function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  useEffect(() => {
    if (!project) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', closeOnEscape); document.body.style.overflow = ''; };
  }, [project, onClose]);
  if (!project) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="modal-project-title"><div className="modal-header"><span className="eyebrow">{project.category}</span><button type="button" aria-label="Close project details" onClick={onClose}><span className="material-symbols-outlined">close</span></button></div><h2 id="modal-project-title">{project.title}</h2><p>{project.id === 'meowmory' ? 'A community-driven archive of stray cats built with interactive location mapping, real-time discovery, and photographic documentation.' : 'A full-featured café point-of-sale and analytics system supporting role-based admin/cashier workflows, product management, and sales reporting.'}</p><div className="modal-repository"><span className="eyebrow">REPOSITORY &amp; LIVE DEPLOYMENT</span><p>Source code and live deployment link placeholder — contact Abiyu Firas Madani for a guided walkthrough.</p></div></section></div>;
}

function Footer() {
  const top = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  return <footer className="site-footer section-wrap"><div><p>© 2026 ABIYU FIRAS MADANI</p><span>Designed &amp; Developed with Curiosity.</span></div><button type="button" onClick={top}>Back to Top <span className="material-symbols-outlined">north</span></button></footer>;
}

function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    let x = -100, y = -100, rx = x, ry = y, frame = 0;
    const move = (e: MouseEvent) => { x = e.clientX; y = e.clientY; if (dotRef.current) { dotRef.current.style.left = `${x}px`; dotRef.current.style.top = `${y}px`; } };
    const animate = () => { rx += (x-rx)*.18; ry += (y-ry)*.18; if (ringRef.current) { ringRef.current.style.left = `${rx}px`; ringRef.current.style.top = `${ry}px`; } frame = requestAnimationFrame(animate); };
    const hover = (e: Event) => ringRef.current?.classList.toggle('is-hovering', e.type === 'mouseenter');
    const targets = Array.from(document.querySelectorAll('a, button'));
    targets.forEach((el) => { el.addEventListener('mouseenter', hover); el.addEventListener('mouseleave', hover); });
    document.addEventListener('mousemove', move); animate();
    return () => { document.removeEventListener('mousemove', move); cancelAnimationFrame(frame); targets.forEach((el) => { el.removeEventListener('mouseenter', hover); el.removeEventListener('mouseleave', hover); }); };
  }, []);
  return <><div ref={ringRef} className="custom-cursor-ring" aria-hidden="true" /><div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" /></>;
}

export default function App() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  return <div className="portfolio-shell gothic-grid-bg min-h-screen bg-obsidian-black text-chrome-white"><CustomCursor /><Header /><main><Hero /><About /><Skills /><Projects onOpen={setActiveProject} /><Contact /></main><Footer /><ProjectModal project={activeProject} onClose={() => setActiveProject(null)} /></div>;
}
