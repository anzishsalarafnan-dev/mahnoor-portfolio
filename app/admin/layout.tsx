const pages = [
  ["/admin/dashboard", "Dashboard"], ["/admin", "Certificates"], ["/admin/projects", "Projects"], ["/admin/gallery", "Gallery"],
  ["/admin/labs", "Labs"], ["/admin/bot", "Bot info"], ["/admin/resume", "Resume"], ["/", "View website"],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="admin-menu">
        {pages.map(([href, name]) => <a key={href} href={href}>{name}</a>)}
      </div>
      {children}
    </>
  );
}
