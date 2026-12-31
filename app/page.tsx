"use client";
import { motion, MotionConfig } from "framer-motion";
import { FaEnvelope, FaLinkedinIn, FaGithub, FaWhatsapp } from "react-icons/fa6";
import PortalZoom from "../components/PortalZoom";
import ToolShots from "../components/ToolShots";
import Weather from "../components/Weather";
import Shatter from "../components/Shatter";
import Magic from "../components/Magic";
import Showcase from "../components/Showcase";
import Effects from "../components/Effects";
import Labs from "../components/Labs";
import ResumeButton from "../components/ResumeButton";
import Chatbot from "../components/Chatbot";
import Gallery from "../components/Gallery";
import Projects from "../components/Projects";
import Certificates from "../components/Certificates";

const skills = [
  ["Cyber Security", "Kali Linux, Nmap, Wireshark, Burp Suite, Metasploit"],
  ["Agentic AI", "Python, LLMs, AI agents (learning)"],
  ["Machine Learning", "Pandas, NumPy, Scikit-learn"],
  ["Soft Skills", "Communication, teaching, teamwork, problem-solving"],
];
const projects = [
  ["BREACHX", "Cybersecurity intelligence platform"],
  ["AI Agency", "AI-focused web development project"],
  ["ML Projects", "Python-based experiments"],
];
const tools = ["Python", "Kali Linux", "Scikit-learn", "Wireshark", "TypeScript", "Nmap"];

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.8 },
};

function Cards({ id, title, items }: { id: string; title: string; items: string[][] }) {
  return (
    <motion.section id={id} {...reveal}>
      <h2>{title}</h2>
      <div className="grid">
        {items.map(([name, text]) => (
          <article key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </motion.section>
  );
}

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <Chatbot />
      <Effects />
      <Shatter />
      <nav>
        <b>Mahnoor</b>
        <div>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#certificates">Certificates</a><a href="#gallery">Gallery</a><a href="#labs">Labs</a><a href="#contact">Contact</a>
        </div>
        <Weather />
      </nav>
      <header>
        <div>
          <h1>Mahnoor Asif</h1>
          <p>Cyber Security Enthusiast, Agentic AI Explorer and Machine Learning Learner</p>
          <a className="btn" href="#projects">View projects</a> <ResumeButton />
        </div>
        <div className="orb"><span>M</span></div>
      </header>
      <Showcase />
      <Magic />
      <div className="marquee">
        <div>{[...tools, ...tools, ...tools, ...tools].map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>
      <main>
        <Cards id="skills" title="Skills" items={skills} />
        <ToolShots />
        <PortalZoom />
        <Projects />
        <Certificates />
        <Gallery />
        <Labs />
        <motion.section id="contact" {...reveal}>
          <h2>Contact</h2>
          <p><a className="btn" href="mailto:nooraqalb11@gmail.com"><FaEnvelope /> Email me</a> <a className="btn" href="https://www.linkedin.com/in/mahnoor-asif-ai"><FaLinkedinIn /> LinkedIn</a> <a className="btn" href="https://github.com/anzishsalarafnan-dev"><FaGithub /> GitHub</a> <a className="btn" href="https://wa.me/923141979663"><FaWhatsapp /> WhatsApp</a></p>
        </motion.section>
      </main>
    </MotionConfig>
  );
}
