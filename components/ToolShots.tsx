const items = [
  ["/hack1.png", "Cyber Security Tools", "Kali Linux, Nmap, Wireshark, Burp Suite, Metasploit"],
  ["/robo.png", "AI and Machine Learning", "Python, Pandas, NumPy, Scikit-learn, LLMs"],
];

export default function ToolShots() {
  return (
    <div className="shots">
      {items.map(([src, title, text]) => (
        <div className="tool-shot" key={src}>
          <img src={src} alt={title} />
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}
